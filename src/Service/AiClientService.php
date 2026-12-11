<?php

namespace App\Service;

use Symfony\Contracts\HttpClient\HttpClientInterface;

/**
 * OpenAI-compatible HTTP client for embeddings and chat completions.
 */
class AiClientService
{
    public function __construct(
        private readonly HttpClientInterface $httpClient,
        private readonly string $apiBaseUrl,
        private readonly string $apiKey,
        private readonly string $chatModel,
        private readonly string $embeddingModel,
    ) {
    }

    /**
     * @return float[]
     */
    public function embed(string $text): array
    {
        $url = rtrim($this->apiBaseUrl, '/') . '/embeddings';
        $response = $this->httpClient->request('POST', $url, [
            'headers' => [
                'Authorization' => 'Bearer ' . $this->apiKey,
                'Content-Type' => 'application/json',
            ],
            'json' => [
                'model' => $this->embeddingModel,
                'input' => $text,
            ],
            'timeout' => 20,
        ]);

        $data = $response->toArray();
        return array_map('floatval', $data['data'][0]['embedding'] ?? []);
    }

    /**
     * @param array<int, array{role: string, content: string}> $messages
     */
    public function chat(string $systemPrompt, array $messages, int $maxTokens = 700): string
    {
        $url = rtrim($this->apiBaseUrl, '/') . '/chat/completions';
        $payloadMessages = array_merge(
            [['role' => 'system', 'content' => $systemPrompt]],
            $messages
        );

        $response = $this->httpClient->request('POST', $url, [
            'headers' => [
                'Authorization' => 'Bearer ' . $this->apiKey,
                'Content-Type' => 'application/json',
            ],
            'json' => [
                'model' => $this->chatModel,
                'messages' => $payloadMessages,
                'max_tokens' => $maxTokens,
                'temperature' => 0.3,
                'chat_template_kwargs' => ['enable_thinking' => false],
            ],
            'timeout' => 30,
        ]);

        $data = $response->toArray();
        return trim((string) ($data['choices'][0]['message']['content'] ?? ''));
    }

    /**
     * Streams chat completion token deltas from an OpenAI-compatible SSE endpoint.
     *
     * @param array<int, array{role: string, content: string}> $messages
     * @return \Generator<int, string>
     */
    public function chatStream(string $systemPrompt, array $messages, int $maxTokens = 1000): \Generator
    {
        $url = rtrim($this->apiBaseUrl, '/') . '/chat/completions';
        $payloadMessages = array_merge(
            [['role' => 'system', 'content' => $systemPrompt]],
            $messages
        );

        $response = $this->httpClient->request('POST', $url, [
            'headers' => [
                'Authorization' => 'Bearer ' . $this->apiKey,
                'Content-Type' => 'application/json',
                'Accept' => 'text/event-stream',
            ],
            'json' => [
                'model' => $this->chatModel,
                'messages' => $payloadMessages,
                'max_tokens' => $maxTokens,
                'temperature' => 0.3,
                'stream' => true,
                'chat_template_kwargs' => ['enable_thinking' => false],
            ],
            'timeout' => 45,
        ]);

        $buffer = '';
        foreach ($this->httpClient->stream($response) as $chunk) {
            if ($chunk->isTimeout()) {
                continue;
            }
            $buffer .= $chunk->getContent();
            while (($nl = strpos($buffer, "\n")) !== false) {
                $line = trim(substr($buffer, 0, $nl));
                $buffer = substr($buffer, $nl + 1);
                if (!str_starts_with($line, 'data:')) {
                    continue;
                }
                $jsonStr = trim(substr($line, 5));
                if ($jsonStr === '' || $jsonStr === '[DONE]') {
                    continue;
                }
                $decoded = json_decode($jsonStr, true);
                $delta = $decoded['choices'][0]['delta']['content'] ?? null;
                if (is_string($delta) && $delta !== '') {
                    yield $delta;
                }
            }
        }
    }

    /**
     * Generates a concise Catalan description of a portfolio image using the Vision model.
     */
    public function describeImage(string $imagePath, string $topicHint, string $titleHint): string
    {
        $dataUri = $this->encodeImageAsDataUri($imagePath);
        $url = rtrim($this->apiBaseUrl, '/') . '/chat/completions';

        $prompt = sprintf(
            'Descriu en català, en 2 frases curtes i objectives, què es veu en aquesta fotografia del meu portafoli (secció "%s", títol orientatiu "%s"). No inventis dades que no es vegin ni contradiguis el títol.',
            $topicHint,
            $titleHint
        );

        $response = $this->httpClient->request('POST', $url, [
            'headers' => [
                'Authorization' => 'Bearer ' . $this->apiKey,
                'Content-Type' => 'application/json',
            ],
            'json' => [
                'model' => $this->chatModel,
                'messages' => [
                    [
                        'role' => 'user',
                        'content' => [
                            ['type' => 'text', 'text' => $prompt],
                            ['type' => 'image_url', 'image_url' => ['url' => $dataUri]],
                        ],
                    ],
                ],
                'max_tokens' => 180,
                'temperature' => 0.2,
                'chat_template_kwargs' => ['enable_thinking' => false],
            ],
            'timeout' => 45,
        ]);

        $data = $response->toArray();
        return trim((string) ($data['choices'][0]['message']['content'] ?? ''));
    }

    private function encodeImageAsDataUri(string $imagePath): string
    {
        $raw = file_get_contents($imagePath);
        if ($raw === false) {
            throw new \RuntimeException('No s\'ha pogut llegir la imatge: ' . $imagePath);
        }

        if (extension_loaded('gd')) {
            $img = @imagecreatefromstring($raw);
            if ($img !== false) {
                $w = imagesx($img);
                $h = imagesy($img);
                $maxDim = 1024;
                if ($w > $maxDim || $h > $maxDim) {
                    $scale = min($maxDim / $w, $maxDim / $h);
                    $nw = max(1, (int) round($w * $scale));
                    $nh = max(1, (int) round($h * $scale));
                    $resized = imagecreatetruecolor($nw, $nh);
                    if ($resized !== false) {
                        imagecopyresampled($resized, $img, 0, 0, 0, 0, $nw, $nh, $w, $h);
                        ob_start();
                        imagejpeg($resized, null, 82);
                        $jpeg = ob_get_clean();
                        imagedestroy($resized);
                        imagedestroy($img);
                        if (is_string($jpeg) && $jpeg !== '') {
                            return 'data:image/jpeg;base64,' . base64_encode($jpeg);
                        }
                    }
                }
                imagedestroy($img);
            }
        }

        $ext = strtolower(pathinfo($imagePath, PATHINFO_EXTENSION));
        $mime = match ($ext) {
            'png' => 'image/png',
            'webp' => 'image/webp',
            default => 'image/jpeg',
        };

        return 'data:' . $mime . ';base64,' . base64_encode($raw);
    }
}
