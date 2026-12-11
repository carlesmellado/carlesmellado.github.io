<?php

namespace App\Service;

/**
 * SQLite-backed vector store with optional sqlite-vec extension support
 * and automatic fallback to packed float32 BLOB + PHP cosine similarity.
 */
class SqliteVectorStore implements VectorStoreInterface
{
    private ?\PDO $pdo = null;
    private ?\SQLite3 $sqlite3 = null;
    private bool $vecEnabled = false;

    public function __construct(
        private readonly string $dbPath,
        private readonly ?string $vecExtensionPath = null,
    ) {
    }

    public function getEngineName(): string
    {
        $this->initConnection();
        return $this->vecEnabled ? 'sqlite-vec' : 'sqlite-php-cosine';
    }

    public function getUniverseNodes(): array
    {
        $this->ensureSchema();
        $rows = $this->fetchAll('SELECT source_url, topic, title FROM chunks ORDER BY rowid ASC');
        $seen = [];
        $nodes = [];

        foreach ($rows as $row) {
            $url = (string) $row['source_url'];
            if (isset($seen[$url])) {
                continue;
            }
            $seen[$url] = true;
            $nodes[] = [
                'source_url' => $url,
                'topic' => (string) $row['topic'],
                'title' => (string) $row['title'],
            ];
        }

        return $nodes;
    }

    public function incrementStat(string $key): int
    {
        $this->ensureStatsSchema();
        $sql = 'INSERT INTO stats (key, value) VALUES (:key, 1)
                ON CONFLICT(key) DO UPDATE SET value = value + 1';

        if ($this->vecEnabled && $this->sqlite3 !== null) {
            $stmt = $this->sqlite3->prepare($sql);
            $stmt->bindValue(':key', $key, \SQLITE3_TEXT);
            $stmt->execute();
            $res = $this->sqlite3->querySingle(
                sprintf("SELECT value FROM stats WHERE key = '%s'", \SQLite3::escapeString($key))
            );
            return (int) ($res ?: 0);
        }

        $stmt = $this->pdo?->prepare($sql);
        $stmt?->execute([':key' => $key]);
        $sel = $this->pdo?->prepare('SELECT value FROM stats WHERE key = :key');
        $sel?->execute([':key' => $key]);
        return (int) ($sel?->fetchColumn() ?: 0);
    }

    public function getStats(): array
    {
        $this->ensureStatsSchema();
        $rows = $this->fetchAll('SELECT key, value FROM stats');
        $stats = ['visits' => 0, 'interactions' => 0];
        foreach ($rows as $row) {
            $k = (string) $row['key'];
            if (array_key_exists($k, $stats)) {
                $stats[$k] = (int) $row['value'];
            }
        }
        return $stats;
    }

    private function ensureStatsSchema(): void
    {
        $this->initConnection();
        $this->exec('CREATE TABLE IF NOT EXISTS stats (key TEXT PRIMARY KEY, value INTEGER NOT NULL DEFAULT 0)');
    }

    public function ensureSchema(): void
    {
        $this->initConnection();

        $sql = <<<'SQL'
            CREATE TABLE IF NOT EXISTS chunks (
                id TEXT PRIMARY KEY,
                source_url TEXT NOT NULL,
                topic TEXT NOT NULL,
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                thumbs_json TEXT NOT NULL,
                content_hash TEXT NOT NULL,
                embedding BLOB NOT NULL,
                updated_at TEXT NOT NULL
            )
        SQL;

        if ($this->vecEnabled && $this->sqlite3 !== null) {
            $this->sqlite3->exec($sql);
            return;
        }

        $this->pdo?->exec($sql);
    }

    public function getExistingHashes(): array
    {
        $this->ensureSchema();
        $rows = $this->fetchAll('SELECT id, content_hash FROM chunks');
        $map = [];
        foreach ($rows as $row) {
            $map[(string) $row['id']] = (string) $row['content_hash'];
        }
        return $map;
    }

    public function upsertChunk(array $chunk, array $embedding): void
    {
        $this->ensureSchema();
        $packed = $this->packEmbedding($embedding);
        $thumbsJson = json_encode($chunk['thumbs'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?: '[]';
        $now = (new \DateTimeImmutable())->format(\DateTimeInterface::ATOM);

        if ($this->vecEnabled && $this->sqlite3 !== null) {
            $stmt = $this->sqlite3->prepare(
                'INSERT INTO chunks (id, source_url, topic, title, content, thumbs_json, content_hash, embedding, updated_at)
                 VALUES (:id, :source_url, :topic, :title, :content, :thumbs_json, :content_hash, :embedding, :updated_at)
                 ON CONFLICT(id) DO UPDATE SET
                    source_url = excluded.source_url,
                    topic = excluded.topic,
                    title = excluded.title,
                    content = excluded.content,
                    thumbs_json = excluded.thumbs_json,
                    content_hash = excluded.content_hash,
                    embedding = excluded.embedding,
                    updated_at = excluded.updated_at'
            );
            $stmt->bindValue(':id', $chunk['id'], \SQLITE3_TEXT);
            $stmt->bindValue(':source_url', $chunk['source_url'], \SQLITE3_TEXT);
            $stmt->bindValue(':topic', $chunk['topic'], \SQLITE3_TEXT);
            $stmt->bindValue(':title', $chunk['title'], \SQLITE3_TEXT);
            $stmt->bindValue(':content', $chunk['content'], \SQLITE3_TEXT);
            $stmt->bindValue(':thumbs_json', $thumbsJson, \SQLITE3_TEXT);
            $stmt->bindValue(':content_hash', $chunk['content_hash'], \SQLITE3_TEXT);
            $stmt->bindValue(':embedding', $packed, \SQLITE3_BLOB);
            $stmt->bindValue(':updated_at', $now, \SQLITE3_TEXT);
            $stmt->execute();
            $this->syncVecRow($chunk['id'], $embedding);
            return;
        }

        $stmt = $this->pdo?->prepare(
            'INSERT INTO chunks (id, source_url, topic, title, content, thumbs_json, content_hash, embedding, updated_at)
             VALUES (:id, :source_url, :topic, :title, :content, :thumbs_json, :content_hash, :embedding, :updated_at)
             ON CONFLICT(id) DO UPDATE SET
                source_url = excluded.source_url,
                topic = excluded.topic,
                title = excluded.title,
                content = excluded.content,
                thumbs_json = excluded.thumbs_json,
                content_hash = excluded.content_hash,
                embedding = excluded.embedding,
                updated_at = excluded.updated_at'
        );
        $stmt?->bindValue(':id', $chunk['id']);
        $stmt?->bindValue(':source_url', $chunk['source_url']);
        $stmt?->bindValue(':topic', $chunk['topic']);
        $stmt?->bindValue(':title', $chunk['title']);
        $stmt?->bindValue(':content', $chunk['content']);
        $stmt?->bindValue(':thumbs_json', $thumbsJson);
        $stmt?->bindValue(':content_hash', $chunk['content_hash']);
        $stmt?->bindValue(':embedding', $packed, \PDO::PARAM_LOB);
        $stmt?->bindValue(':updated_at', $now);
        $stmt?->execute();
    }

    public function deleteMissingIds(array $activeIds): void
    {
        $this->ensureSchema();
        if ($activeIds === []) {
            $this->exec('DELETE FROM chunks');
            if ($this->vecEnabled && $this->sqlite3 !== null) {
                @$this->sqlite3->exec('DELETE FROM vec_chunks');
            }
            return;
        }

        $existing = array_keys($this->getExistingHashes());
        $toDelete = array_diff($existing, $activeIds);
        foreach ($toDelete as $id) {
            if ($this->vecEnabled && $this->sqlite3 !== null) {
                $stmt = $this->sqlite3->prepare('DELETE FROM chunks WHERE id = :id');
                $stmt->bindValue(':id', $id, \SQLITE3_TEXT);
                $stmt->execute();
                $vStmt = @$this->sqlite3->prepare('DELETE FROM vec_chunks WHERE chunk_id = :id');
                if ($vStmt !== false) {
                    $vStmt->bindValue(':id', $id, \SQLITE3_TEXT);
                    $vStmt->execute();
                }
            } else {
                $stmt = $this->pdo?->prepare('DELETE FROM chunks WHERE id = :id');
                $stmt?->execute([':id' => $id]);
            }
        }
    }

    public function search(array $queryEmbedding, int $limit = 4, string $queryText = ''): array
    {
        $this->ensureSchema();

        if ($this->vecEnabled && $this->sqlite3 !== null && $this->hasVecTable()) {
            $results = $this->searchWithVec($queryEmbedding, max($limit * 2, 8));
            return array_slice($this->applyLexicalBoost($results, $queryText), 0, $limit);
        }

        $rows = $this->fetchAll('SELECT id, source_url, topic, title, content, thumbs_json, embedding FROM chunks');
        $scored = [];
        foreach ($rows as $row) {
            $vec = $this->unpackEmbedding((string) $row['embedding']);
            $score = $this->cosineSimilarity($queryEmbedding, $vec);
            $scored[] = [
                'id' => (string) $row['id'],
                'source_url' => (string) $row['source_url'],
                'topic' => (string) $row['topic'],
                'title' => (string) $row['title'],
                'content' => (string) $row['content'],
                'thumbs' => json_decode((string) $row['thumbs_json'], true) ?: [],
                'score' => round($score, 4),
            ];
        }

        $scored = $this->applyLexicalBoost($scored, $queryText);

        return array_slice($scored, 0, $limit);
    }

    /**
     * Hybrid search boost: rewards chunks whose topic, title, or content
     * explicitly match meaningful query keywords.
     *
     * @param array<int, array<string, mixed>> $results
     * @return array<int, array<string, mixed>>
     */
    private function applyLexicalBoost(array $results, string $queryText): array
    {
        $tokens = preg_split('/[^\p{L}\p{N}]+/u', mb_strtolower(trim($queryText)), -1, PREG_SPLIT_NO_EMPTY) ?: [];
        $tokens = array_values(array_filter($tokens, static fn (string $t): bool => mb_strlen($t) >= 4));

        if ($tokens !== []) {
            foreach ($results as &$item) {
                $topic = mb_strtolower((string) $item['topic']);
                $title = mb_strtolower((string) $item['title']);
                $content = mb_strtolower((string) $item['content']);
                $boost = 0.0;

                foreach ($tokens as $tok) {
                    if (str_contains($topic, $tok)) {
                        $boost += 0.22;
                    } elseif (str_contains($title, $tok)) {
                        $boost += 0.16;
                    } elseif (str_contains($content, $tok)) {
                        $boost += mb_strlen($tok) >= 6 ? 0.14 : 0.08;
                    }
                }

                $item['score'] = round((float) $item['score'] + min(0.40, $boost), 4);
            }
            unset($item);
        }

        usort($results, static fn (array $a, array $b): int => $b['score'] <=> $a['score']);
        return $results;
    }

    private function initConnection(): void
    {
        if ($this->pdo !== null || $this->sqlite3 !== null) {
            return;
        }

        $dir = dirname($this->dbPath);
        if (!is_dir($dir)) {
            mkdir($dir, 0775, true);
        }

        if (
            $this->vecExtensionPath !== null
            && $this->vecExtensionPath !== ''
            && class_exists(\SQLite3::class)
            && is_file($this->vecExtensionPath)
            && method_exists(\SQLite3::class, 'loadExtension')
        ) {
            $db = new \SQLite3($this->dbPath);
            $db->enableExceptions(true);
            try {
                if (@$db->loadExtension(basename($this->vecExtensionPath))) {
                    $this->sqlite3 = $db;
                    $this->vecEnabled = true;
                    return;
                }
            } catch (\Throwable) {
                $db->close();
            }
        }

        $this->pdo = new \PDO('sqlite:' . $this->dbPath);
        $this->pdo->setAttribute(\PDO::ATTR_ERRMODE, \PDO::ERRMODE_EXCEPTION);
        $this->pdo->setAttribute(\PDO::ATTR_DEFAULT_FETCH_MODE, \PDO::FETCH_ASSOC);
    }

    private function syncVecRow(string $chunkId, array $embedding): void
    {
        if ($this->sqlite3 === null) {
            return;
        }
        $dim = count($embedding);
        $this->sqlite3->exec(sprintf(
            'CREATE VIRTUAL TABLE IF NOT EXISTS vec_chunks USING vec0(chunk_id TEXT PRIMARY KEY, embedding float[%d])',
            $dim
        ));
        $del = $this->sqlite3->prepare('DELETE FROM vec_chunks WHERE chunk_id = :id');
        $del->bindValue(':id', $chunkId, \SQLITE3_TEXT);
        $del->execute();

        $ins = $this->sqlite3->prepare('INSERT INTO vec_chunks (chunk_id, embedding) VALUES (:id, :emb)');
        $ins->bindValue(':id', $chunkId, \SQLITE3_TEXT);
        $ins->bindValue(':emb', json_encode($embedding), \SQLITE3_TEXT);
        $ins->execute();
    }

    private function hasVecTable(): bool
    {
        if ($this->sqlite3 === null) {
            return false;
        }
        $res = $this->sqlite3->querySingle("SELECT name FROM sqlite_master WHERE type='table' AND name='vec_chunks'");
        return $res !== null && $res !== false;
    }

    /**
     * @param float[] $queryEmbedding
     * @return array<int, array<string, mixed>>
     */
    private function searchWithVec(array $queryEmbedding, int $limit): array
    {
        if ($this->sqlite3 === null) {
            return [];
        }
        $stmt = $this->sqlite3->prepare(
            'SELECT c.id, c.source_url, c.topic, c.title, c.content, c.thumbs_json, v.distance
             FROM vec_chunks v
             JOIN chunks c ON c.id = v.chunk_id
             WHERE v.embedding MATCH :query AND k = :k
             ORDER BY v.distance ASC'
        );
        $stmt->bindValue(':query', json_encode($queryEmbedding), \SQLITE3_TEXT);
        $stmt->bindValue(':k', $limit, \SQLITE3_INTEGER);
        $result = $stmt->execute();

        $out = [];
        while ($row = $result->fetchArray(\SQLITE3_ASSOC)) {
            $distance = (float) $row['distance'];
            $out[] = [
                'id' => (string) $row['id'],
                'source_url' => (string) $row['source_url'],
                'topic' => (string) $row['topic'],
                'title' => (string) $row['title'],
                'content' => (string) $row['content'],
                'thumbs' => json_decode((string) $row['thumbs_json'], true) ?: [],
                'score' => round(max(0.0, 1.0 - ($distance * $distance) / 2.0), 4),
            ];
        }
        return $out;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function fetchAll(string $sql): array
    {
        if ($this->vecEnabled && $this->sqlite3 !== null) {
            $res = $this->sqlite3->query($sql);
            $rows = [];
            while ($row = $res->fetchArray(\SQLITE3_ASSOC)) {
                $rows[] = $row;
            }
            return $rows;
        }

        return $this->pdo?->query($sql)->fetchAll() ?: [];
    }

    private function exec(string $sql): void
    {
        if ($this->vecEnabled && $this->sqlite3 !== null) {
            $this->sqlite3->exec($sql);
            return;
        }
        $this->pdo?->exec($sql);
    }

    /**
     * @param float[] $embedding
     */
    private function packEmbedding(array $embedding): string
    {
        return pack('f*', ...$embedding);
    }

    /**
     * @return float[]
     */
    private function unpackEmbedding(string $blob): array
    {
        if ($blob === '') {
            return [];
        }
        $unpacked = unpack('f*', $blob);
        return $unpacked === false ? [] : array_values($unpacked);
    }

    /**
     * @param float[] $a
     * @param float[] $b
     */
    private function cosineSimilarity(array $a, array $b): float
    {
        $len = min(count($a), count($b));
        if ($len === 0) {
            return 0.0;
        }

        $dot = 0.0;
        $normA = 0.0;
        $normB = 0.0;
        for ($i = 0; $i < $len; $i++) {
            $dot += $a[$i] * $b[$i];
            $normA += $a[$i] * $a[$i];
            $normB += $b[$i] * $b[$i];
        }

        $denom = sqrt($normA) * sqrt($normB);
        return $denom > 0.0 ? ($dot / $denom) : 0.0;
    }
}
