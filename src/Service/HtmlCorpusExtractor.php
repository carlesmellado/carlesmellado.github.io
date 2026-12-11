<?php

namespace App\Service;

use Symfony\Component\DomCrawler\Crawler;
use Symfony\Contracts\HttpClient\HttpClientInterface;

/**
 * Extracts clean text chunks and Polaroid thumbnail metadata from local HTML
 * files and external portfolio URLs (Single Source of Truth).
 */
class HtmlCorpusExtractor
{
    public function __construct(
        private readonly string $publicDir,
        private readonly HttpClientInterface $httpClient,
        private readonly ?string $captionsPath = null,
    ) {
    }

    /**
     * @param string[] $externalUrls
     * @return array<int, array{
     *     id: string,
     *     source_url: string,
     *     topic: string,
     *     title: string,
     *     content: string,
     *     thumbs: array<int, array{src: string, title: string}>,
     *     content_hash: string
     * }>
     */
    public function extractAll(array $externalUrls = []): array
    {
        $chunks = [];

        $classicPath = $this->publicDir . '/classic.html';
        if (is_file($classicPath)) {
            $chunks = array_merge($chunks, $this->extractClassicPage($classicPath));
        }

        $hobbyFiles = glob($this->publicDir . '/aficions/*/index.html') ?: [];
        sort($hobbyFiles);
        foreach ($hobbyFiles as $file) {
            $chunks = array_merge($chunks, $this->extractHobbyPage($file));
        }

        foreach ($externalUrls as $url) {
            $chunks = array_merge($chunks, $this->extractExternalUrl($url));
        }

        if ($this->captionsPath !== null && is_file($this->captionsPath)) {
            $chunks = array_merge($chunks, $this->extractImageCaptions($this->captionsPath));
        }

        return $chunks;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function extractImageCaptions(string $captionsPath): array
    {
        $data = json_decode((string) file_get_contents($captionsPath), true);
        if (!is_array($data)) {
            return [];
        }

        $chunks = [];
        foreach ($data as $relPath => $meta) {
            if (!is_array($meta) || empty($meta['caption'])) {
                continue;
            }
            $title = (string) ($meta['title'] ?? basename((string) $relPath));
            $topic = (string) ($meta['topic'] ?? '');
            $sourceUrl = (string) ($meta['source_url'] ?? 'classic.html#hobbies');
            $caption = (string) $meta['caption'];

            $chunks[] = $this->makeChunk(
                'img-' . substr(sha1((string) $relPath), 0, 12),
                $sourceUrl,
                trim($topic . ' ' . $title),
                'Foto: ' . $title,
                sprintf('Fotografia (%s - %s): %s', $topic, $title, $caption),
                [['src' => (string) $relPath, 'title' => $title]]
            );
        }

        return $chunks;
    }

    private function extractClassicPage(string $filePath): array
    {
        $html = file_get_contents($filePath);
        if ($html === false) {
            return [];
        }

        $crawler = new Crawler($html);
        $this->stripNoise($crawler);

        $sections = [
            ['selector' => '#about', 'id' => 'classic-about', 'topic' => 'perfil', 'title' => 'Sobre en Carles', 'url' => 'classic.html#about'],
            ['selector' => '#voradata', 'id' => 'classic-voradata', 'topic' => 'voradata', 'title' => '<VoraData/>', 'url' => 'classic.html#voradata'],
            ['selector' => '#hobbies', 'id' => 'classic-hobbies', 'topic' => 'aficions', 'title' => 'Aficions', 'url' => 'classic.html#hobbies'],
            ['selector' => '#contact', 'id' => 'classic-contact', 'topic' => 'contacte', 'title' => 'Contacte i Xarxes', 'url' => 'classic.html#contact'],
        ];

        $chunks = [];
        foreach ($sections as $sec) {
            $node = $crawler->filter($sec['selector']);
            if ($node->count() === 0) {
                continue;
            }
            $text = $this->normalizeText($node->text('', true));
            if ($text === '') {
                continue;
            }
            $chunks[] = $this->makeChunk($sec['id'], $sec['url'], $sec['topic'], $sec['title'], $text, []);
        }

        return $chunks;
    }

    private function extractHobbyPage(string $filePath): array
    {
        $html = file_get_contents($filePath);
        if ($html === false) {
            return [];
        }

        $slug = basename(dirname($filePath));
        $sourceUrl = 'aficions/' . $slug . '/';
        $crawler = new Crawler($html);

        $thumbs = [];
        $crawler->filter('.floating-photo')->each(function (Crawler $photo) use (&$thumbs): void {
            if (count($thumbs) >= 5) {
                return;
            }
            $img = $photo->filter('img');
            if ($img->count() === 0) {
                return;
            }
            $src = (string) $img->attr('src');
            $src = preg_replace('#^(\.\./)+#', '', $src) ?? $src;
            $captionNode = $photo->filter('.photo-caption');
            $title = $captionNode->count() > 0
                ? $this->normalizeText($captionNode->text('', true))
                : (string) ($img->attr('alt') ?? '');
            if ($src !== '') {
                $thumbs[] = ['src' => $src, 'title' => $title !== '' ? $title : $src];
            }
        });

        // Only attach generic folder thumbs to hobby text chunks if image captions aren't indexed individually
        $hasCaptions = $this->captionsPath !== null && is_file($this->captionsPath);
        if (!$hasCaptions && $thumbs === [] && preg_match('/renderGallery\s*\(\s*\w+\s*,\s*["\'](?:\.\.\/)+(assets\/img\/[^"\']+)["\']/', $html, $m)) {
            $relDir = rtrim($m[1], '/') . '/';
            $absDir = $this->publicDir . '/' . $relDir;
            if (is_dir($absDir)) {
                $files = glob($absDir . '*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', GLOB_BRACE) ?: [];
                sort($files);
                foreach (array_slice($files, 0, 5) as $imgFile) {
                    $base = basename($imgFile);
                    $name = pathinfo($base, PATHINFO_FILENAME);
                    $caption = trim((string) preg_replace('/(?<!^)([A-Z])/', ' $1', str_replace(['_', '-'], ' ', $name)));
                    $thumbs[] = [
                        'src' => $relDir . $base,
                        'title' => $caption !== '' ? $caption : $base,
                    ];
                }
            }
        }

        $this->stripNoise($crawler);
        $titleNode = $crawler->filter('h1')->first();
        $title = $titleNode->count() > 0 ? $this->normalizeText($titleNode->text('', true)) : ucfirst($slug);
        $bodyNode = $crawler->filter('main')->count() > 0 ? $crawler->filter('main') : $crawler->filter('body');
        $text = $this->normalizeText($bodyNode->text('', true));

        if ($text === '') {
            return [];
        }

        return [$this->makeChunk('hobby-' . $slug, $sourceUrl, $slug, $title, $text, $thumbs)];
    }

    private function extractExternalUrl(string $url): array
    {
        try {
            $response = $this->httpClient->request('GET', $url, ['timeout' => 10]);
            if ($response->getStatusCode() >= 400) {
                return [];
            }
            $html = $response->getContent();
        } catch (\Throwable) {
            return [];
        }

        $crawler = new Crawler($html);
        $this->stripNoise($crawler);

        $titleNode = $crawler->filter('title')->first();
        $pageTitle = $titleNode->count() > 0 ? $this->normalizeText($titleNode->text('', true)) : $url;
        $body = $crawler->filter('main')->count() > 0 ? $crawler->filter('main') : $crawler->filter('body');
        $fullText = $this->normalizeText($body->text('', true));
        if ($fullText === '') {
            return [];
        }

        $parts = $this->splitText($fullText, 1200, 150);
        $chunks = [];
        $baseId = 'ext-' . substr(sha1($url), 0, 10);
        $topic = str_contains($url, 'voradata')
            ? 'voradata agencia ia sobirana projectes'
            : 'professor docent ensenyament';
        foreach ($parts as $i => $part) {
            $chunks[] = $this->makeChunk(
                $baseId . '-' . $i,
                $url,
                $topic,
                $pageTitle,
                $part,
                []
            );
        }

        return $chunks;
    }

    private function stripNoise(Crawler $crawler): void
    {
        $crawler->filter('script, style, nav, header, footer, svg, .lightbox')->each(function (Crawler $node): void {
            foreach ($node as $domNode) {
                $domNode->parentNode?->removeChild($domNode);
            }
        });
    }

    private function normalizeText(string $text): string
    {
        return trim((string) preg_replace('/\s+/u', ' ', $text));
    }

    /**
     * @return string[]
     */
    private function splitText(string $text, int $chunkSize, int $overlap): array
    {
        $length = mb_strlen($text);
        if ($length <= $chunkSize) {
            return [$text];
        }

        $chunks = [];
        $offset = 0;
        while ($offset < $length) {
            $slice = mb_substr($text, $offset, $chunkSize);
            if ($offset + $chunkSize < $length) {
                $lastSpace = mb_strrpos($slice, ' ');
                if ($lastSpace !== false && $lastSpace > (int) ($chunkSize * 0.6)) {
                    $slice = mb_substr($slice, 0, $lastSpace);
                }
            }

            $trimmed = trim($slice);
            if ($trimmed !== '') {
                $chunks[] = $trimmed;
            }

            $step = max(1, mb_strlen($slice) - $overlap);
            if ($offset + $chunkSize >= $length) {
                break;
            }

            $nextOffset = $offset + $step;
            $nextSpace = mb_strpos($text, ' ', $nextOffset);
            $offset = ($nextSpace !== false && ($nextSpace - $nextOffset) < 40) ? $nextSpace + 1 : $nextOffset;
        }

        return $chunks;
    }

    /**
     * @param array<int, array{src: string, title: string}> $thumbs
     */
    private function makeChunk(
        string $id,
        string $sourceUrl,
        string $topic,
        string $title,
        string $content,
        array $thumbs,
    ): array {
        $payloadForHash = $sourceUrl . '|' . $title . '|' . $content . '|' . json_encode($thumbs);
        return [
            'id' => $id,
            'source_url' => $sourceUrl,
            'topic' => $topic,
            'title' => $title,
            'content' => $content,
            'thumbs' => $thumbs,
            'content_hash' => hash('sha256', $payloadForHash),
        ];
    }
}
