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
}
