<?php

namespace App\Command;

use App\Service\AiClientService;
use App\Service\HtmlCorpusExtractor;
use App\Service\VectorStoreInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

#[AsCommand(
    name: 'portfolio:ingest',
    description: 'Extracts HTML portfolio content and external URLs into the SQLite RAG store.',
)]
class IngestPortfolioCommand extends Command
{
    private const EXTERNAL_URLS = [
        'https://cmelladobosch.github.io/',
        'https://www.voradata.cat/',
    ];

    public function __construct(
        private readonly HtmlCorpusExtractor $extractor,
        private readonly VectorStoreInterface $vectorStore,
        private readonly AiClientService $aiClient,
    ) {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this->addOption('force', 'f', InputOption::VALUE_NONE, 'Recompute embeddings for all chunks');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $force = (bool) $input->getOption('force');

        $io->title('Portfolio RAG Ingestion (' . $this->vectorStore->getEngineName() . ')');

        $chunks = $this->extractor->extractAll(self::EXTERNAL_URLS);
        $existingHashes = $this->vectorStore->getExistingHashes();

        $activeIds = [];
        $updated = 0;
        $skipped = 0;

        foreach ($chunks as $chunk) {
            $activeIds[] = $chunk['id'];
            if (!$force && ($existingHashes[$chunk['id']] ?? null) === $chunk['content_hash']) {
                $skipped++;
                continue;
            }

            $textToEmbed = $chunk['title'] . "\n\n" . $chunk['content'];
            $embedding = $this->aiClient->embed($textToEmbed);
            $this->vectorStore->upsertChunk($chunk, $embedding);
            $updated++;
            $io->text(sprintf('Indexed [%s] (%s)', $chunk['id'], $chunk['source_url']));
        }

        $this->vectorStore->deleteMissingIds($activeIds);
        $io->success(sprintf('Done: %d updated, %d unchanged, %d total active chunks.', $updated, $skipped, count($activeIds)));

        return Command::SUCCESS;
    }
}
