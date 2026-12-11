<?php

namespace App\Service;

/**
 * Contract for storing and querying embedded portfolio chunks.
 */
interface VectorStoreInterface
{
    public function ensureSchema(): void;

    /**
     * @return array<string, string> Map of chunk id => content_hash
     */
    public function getExistingHashes(): array;

    /**
     * @param array{
     *     id: string,
     *     source_url: string,
     *     topic: string,
     *     title: string,
     *     content: string,
     *     thumbs: array<int, array{src: string, title: string}>,
     *     content_hash: string
     * } $chunk
     * @param float[] $embedding
     */
    public function upsertChunk(array $chunk, array $embedding): void;

    /**
     * @param string[] $activeIds
     */
    public function deleteMissingIds(array $activeIds): void;

    /**
     * @param float[] $queryEmbedding
     * @return array<int, array{
     *     id: string,
     *     source_url: string,
     *     topic: string,
     *     title: string,
     *     content: string,
     *     thumbs: array<int, array{src: string, title: string}>,
     *     score: float
     * }>
     */
    public function search(array $queryEmbedding, int $limit = 4, string $queryText = ''): array;

    public function getEngineName(): string;

    /**
     * @return array<int, array{source_url: string, topic: string, title: string}>
     */
    public function getUniverseNodes(): array;

    public function incrementStat(string $key): int;

    /**
     * @return array{visits: int, interactions: int}
     */
    public function getStats(): array;
}
