<?php

namespace App\Command;

use App\Service\AiClientService;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

#[AsCommand(
    name: 'portfolio:describe-images',
    description: 'Uses the Vision model to describe portfolio images into data/media_captions.json.',
)]
class DescribeImagesCommand extends Command
{
    private const FOLDER_MAP = [
        'cuinar' => ['topic' => 'cuinar gastronomia', 'source_url' => 'aficions/cuinar/'],
        'drons' => ['topic' => 'drons aeria', 'source_url' => 'aficions/drons/'],
        'dues_rodes' => ['topic' => 'dues-rodes moto bici', 'source_url' => 'aficions/dues-rodes/'],
        'girona' => ['topic' => 'girona ciutat', 'source_url' => 'aficions/girona/'],
        'mes' => ['topic' => 'molt-mes curiositats', 'source_url' => 'aficions/molt-mes/'],
        'viatges' => ['topic' => 'viatges mon', 'source_url' => 'aficions/viatges/'],
    ];

    public function __construct(
        private readonly string $publicDir,
        private readonly string $captionsPath,
        private readonly AiClientService $aiClient,
    ) {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this
            ->addOption('limit', 'l', InputOption::VALUE_OPTIONAL, 'Maximum number of new images to describe in this run', '0')
            ->addOption('force', 'f', InputOption::VALUE_NONE, 'Recompute descriptions even if hash matches');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $limit = max(0, (int) $input->getOption('limit'));
        $force = (bool) $input->getOption('force');

        $captions = $this->loadExisting();
        $processed = 0;
        $skipped = 0;
        $errors = 0;

        $io->title('Portfolio Vision Image Captioning');

        foreach (self::FOLDER_MAP as $folder => $meta) {
            $dir = $this->publicDir . '/assets/img/' . $folder;
            if (!is_dir($dir)) {
                continue;
            }

            $files = glob($dir . '/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', GLOB_BRACE) ?: [];
            sort($files);

            foreach ($files as $absPath) {
                if ($limit > 0 && $processed >= $limit) {
                    break 2;
                }

                $relPath = 'assets/img/' . $folder . '/' . basename($absPath);
                $hash = hash_file('sha256', $absPath) ?: '';
                $title = $this->formatTitle(basename($absPath));

                if (!$force && isset($captions[$relPath]) && ($captions[$relPath]['hash'] ?? '') === $hash) {
                    $skipped++;
                    continue;
                }

                try {
                    $caption = $this->aiClient->describeImage($absPath, $meta['topic'], $title);
                    if ($caption === '') {
                        $errors++;
                        $io->warning('Empty caption for ' . $relPath);
                        continue;
                    }

                    $captions[$relPath] = [
                        'hash' => $hash,
                        'topic' => $meta['topic'],
                        'source_url' => $meta['source_url'],
                        'title' => $title,
                        'caption' => $caption,
                    ];

                    // Persist incrementally so partial runs are never lost
                    $this->saveCaptions($captions);
                    $processed++;
                    $io->text(sprintf('[%d] %s => %s', $processed, $relPath, $caption));
                } catch (\Throwable $e) {
                    $errors++;
                    $io->warning($relPath . ': ' . $e->getMessage());
                }
            }
        }

        $io->success(sprintf('Done: %d described, %d cached, %d errors.', $processed, $skipped, $errors));
        return Command::SUCCESS;
    }

    /**
     * @return array<string, array<string, string>>
     */
    private function loadExisting(): array
    {
        if (!is_file($this->captionsPath)) {
            return [];
        }
        $data = json_decode((string) file_get_contents($this->captionsPath), true);
        return is_array($data) ? $data : [];
    }

    /**
     * @param array<string, array<string, string>> $captions
     */
    private function saveCaptions(array $captions): void
    {
        $dir = dirname($this->captionsPath);
        if (!is_dir($dir)) {
            mkdir($dir, 0775, true);
        }
        file_put_contents(
            $this->captionsPath,
            json_encode($captions, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . PHP_EOL
        );
    }

    private function formatTitle(string $filename): string
    {
        $name = pathinfo($filename, PATHINFO_FILENAME);
        return trim((string) preg_replace('/(?<!^)([A-Z])/', ' $1', str_replace(['_', '-'], ' ', $name)));
    }
}
