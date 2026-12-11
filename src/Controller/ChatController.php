<?php

namespace App\Controller;

use App\Service\AiClientService;
use App\Service\VectorStoreInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Symfony\Component\RateLimiter\RateLimiterFactory;
use Symfony\Component\Routing\Attribute\Route;

/**
 * Secured portfolio RAG chat API (/api/chat/token and /api/chat).
 */
#[Route('/api/chat')]
class ChatController extends AbstractController
{
    private const TOKEN_TTL_SECONDS = 900;
    private const MAX_MESSAGE_CHARS = 600;
    private const MAX_HISTORY_TURNS = 6;
    private const MAX_HISTORY_TURN_CHARS = 800;

    public function __construct(
        private readonly string $appSecret,
        private readonly RateLimiterFactory $chatApiLimiter,
        private readonly RateLimiterFactory $chatTokenLimiter,
        private readonly AiClientService $aiClient,
        private readonly VectorStoreInterface $vectorStore,
    ) {
    }

    #[Route('/universe', name: 'api_chat_universe', methods: ['GET'])]
    public function universe(): JsonResponse
    {
        return new JsonResponse([
            'nodes' => $this->vectorStore->getUniverseNodes(),
        ]);
    }

    #[Route('/token', name: 'api_chat_token', methods: ['GET'])]
    public function token(Request $request): JsonResponse
    {
        $ip = $request->getClientIp() ?? 'unknown';
        $limit = $this->chatTokenLimiter->create($ip)->consume(1);
        if (!$limit->isAccepted()) {
            return new JsonResponse(
                ['error' => 'Massa peticions de token. Torna-ho a provar en uns segons.'],
                Response::HTTP_TOO_MANY_REQUESTS,
                ['Retry-After' => '60']
            );
        }

        $exp = time() + self::TOKEN_TTL_SECONDS;
        $payload = base64_encode(json_encode(['ip' => $ip, 'exp' => $exp], JSON_THROW_ON_ERROR));
        $sig = hash_hmac('sha256', $payload, $this->appSecret);

        return new JsonResponse([
            'token' => $payload . '.' . $sig,
            'expires_in' => self::TOKEN_TTL_SECONDS,
        ]);
    }

    #[Route('', name: 'api_chat_message', methods: ['POST'])]
    public function chat(Request $request): JsonResponse
    {
        $start = hrtime(true);
        $prepared = $this->validateAndPrepare($request);
        if ($prepared instanceof JsonResponse) {
            return $prepared;
        }

        try {
            $answer = $this->aiClient->chat($prepared['systemPrompt'], $prepared['messages'], 700);
            if ($answer === '') {
                $answer = 'Aquí tens la informació recuperada del portafoli:';
            }
        } catch (\Throwable) {
            return new JsonResponse(
                ['error' => 'El servei d\'IA no està disponible ara mateix.'],
                Response::HTTP_SERVICE_UNAVAILABLE
            );
        }

        $latencyMs = (int) round((hrtime(true) - $start) / 1_000_000);

        return new JsonResponse([
            'answer' => $answer,
            'thumbs' => $prepared['thumbs'],
            'sources' => $prepared['sources'],
            'trace' => [
                'chunks' => $prepared['traceChunks'],
                'vector_engine' => $this->vectorStore->getEngineName(),
                'latency_ms' => $latencyMs,
            ],
        ]);
    }

    #[Route('/stream', name: 'api_chat_stream', methods: ['POST'])]
    public function chatStream(Request $request): Response
    {
        $start = hrtime(true);
        $prepared = $this->validateAndPrepare($request);
        if ($prepared instanceof JsonResponse) {
            return $prepared;
        }

        return new StreamedResponse(function () use ($prepared, $start): void {
            if (function_exists('apache_setenv')) {
                @apache_setenv('no-gzip', '1');
            }
            @ini_set('zlib.output_compression', '0');
            @ini_set('output_buffering', '0');
            while (ob_get_level() > 0) {
                @ob_end_flush();
            }
            ob_implicit_flush(true);

            // Kickstart FastCGI/Apache buffer flush before streaming tokens
            echo ':' . str_repeat(' ', 2048) . "\n\n";
            @flush();

            $emit = static function (string $event, array $data): void {
                echo 'event: ' . $event . "\n";
                echo 'data: ' . json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n\n";
                @ob_flush();
                @flush();
            };

            $emit('meta', [
                'thumbs' => $prepared['thumbs'],
                'sources' => $prepared['sources'],
                'trace' => [
                    'chunks' => $prepared['traceChunks'],
                    'vector_engine' => $this->vectorStore->getEngineName(),
                ],
            ]);

            try {
                foreach ($this->aiClient->chatStream($prepared['systemPrompt'], $prepared['messages'], 1000) as $delta) {
                    $emit('delta', ['text' => $delta]);
                }
            } catch (\Throwable) {
                $emit('error', ['error' => 'Error en streaming amb el servei d\'IA.']);
            }

            $latencyMs = (int) round((hrtime(true) - $start) / 1_000_000);
            $emit('done', ['latency_ms' => $latencyMs]);
        }, Response::HTTP_OK, [
            'Content-Type' => 'text/event-stream; charset=utf-8',
            'Cache-Control' => 'no-cache, no-store',
            'X-Accel-Buffering' => 'no',
        ]);
    }

    /**
     * @return array<string, mixed>|JsonResponse
     */
    private function validateAndPrepare(Request $request): array|JsonResponse
    {
        $ip = $request->getClientIp() ?? 'unknown';

        if (!$this->isValidToken((string) $request->headers->get('X-Vori-Token', ''), $ip)) {
            return new JsonResponse(['error' => 'Token invàlid o caducat.'], Response::HTTP_FORBIDDEN);
        }

        $limit = $this->chatApiLimiter->create($ip)->consume(1);
        if (!$limit->isAccepted()) {
            return new JsonResponse(
                ['error' => 'Límit de peticions assolit. Espera un minut.'],
                Response::HTTP_TOO_MANY_REQUESTS,
                ['Retry-After' => '60']
            );
        }

        $body = json_decode($request->getContent(), true);
        if (!is_array($body)) {
            return new JsonResponse(['error' => 'JSON invàlid.'], Response::HTTP_BAD_REQUEST);
        }

        $message = trim((string) ($body['message'] ?? ''));
        if ($message === '' || mb_strlen($message) > self::MAX_MESSAGE_CHARS) {
            return new JsonResponse(
                ['error' => 'El missatge ha de tenir entre 1 i ' . self::MAX_MESSAGE_CHARS . ' caràcters.'],
                Response::HTTP_BAD_REQUEST
            );
        }

        $history = $this->sanitizeHistory($body['history'] ?? []);

        try {
            $searchQuery = $this->buildSearchQuery($message, $history);
            $queryVec = $this->aiClient->embed($searchQuery);
            $matches = $this->vectorStore->search($queryVec, 4, $searchQuery);
        } catch (\Throwable) {
            return new JsonResponse(
                ['error' => 'El servei d\'IA no està disponible ara mateix.'],
                Response::HTTP_SERVICE_UNAVAILABLE
            );
        }

        $contextBlocks = [];
        $sources = [];
        $thumbs = [];
        $seenSources = [];
        $wantsMedia = (bool) preg_match('/\b(fotos?|imatges?|galeria|polaroid)\b/iu', $message);
        $thumbThreshold = $wantsMedia ? 0.35 : 0.48;

        foreach ($matches as $m) {
            $contextBlocks[] = sprintf(
                "[FONT: %s | TÍTOL: %s | SCORE: %.2f]\n%s",
                $m['source_url'],
                $m['title'],
                $m['score'],
                $m['content']
            );

            if (!isset($seenSources[$m['source_url']])) {
                $seenSources[$m['source_url']] = true;
                $sources[] = ['label' => $m['source_url'], 'url' => $m['source_url']];
            }

            if ($thumbs === [] && $m['score'] >= $thumbThreshold && $m['thumbs'] !== []) {
                $thumbs = array_slice($m['thumbs'], 0, 5);
            }
        }

        return [
            'systemPrompt' => $this->buildSystemPrompt($contextBlocks),
            'messages' => array_merge($history, [['role' => 'user', 'content' => $message]]),
            'thumbs' => $thumbs,
            'sources' => $sources,
            'traceChunks' => array_map(
                static fn (array $m): array => ['id' => $m['id'], 'source' => $m['source_url'], 'score' => $m['score']],
                $matches
            ),
        ];
    }

    private function isValidToken(string $token, string $ip): bool
    {
        $parts = explode('.', $token, 2);
        if (count($parts) !== 2) {
            return false;
        }
        [$payload, $sig] = $parts;
        $expectedSig = hash_hmac('sha256', $payload, $this->appSecret);
        if (!hash_equals($expectedSig, $sig)) {
            return false;
        }

        $decoded = json_decode(base64_decode($payload, true) ?: '', true);
        if (!is_array($decoded)) {
            return false;
        }

        return ($decoded['ip'] ?? '') === $ip && (int) ($decoded['exp'] ?? 0) >= time();
    }

    /**
     * @return array<int, array{role: string, content: string}>
     */
    private function sanitizeHistory(mixed $rawHistory): array
    {
        if (!is_array($rawHistory)) {
            return [];
        }

        $clean = [];
        foreach (array_slice($rawHistory, -self::MAX_HISTORY_TURNS) as $turn) {
            if (!is_array($turn)) {
                continue;
            }
            $role = (string) ($turn['role'] ?? '');
            $content = trim((string) ($turn['content'] ?? ''));
            if (!in_array($role, ['user', 'assistant'], true) || $content === '') {
                continue;
            }
            $clean[] = [
                'role' => $role,
                'content' => mb_substr($content, 0, self::MAX_HISTORY_TURN_CHARS),
            ];
        }

        return $clean;
    }

    /**
     * Contextualizes short follow-up queries with the previous user message
     * so RAG retrieval keeps the active topic (e.g. "segur que no?" after "tens drons?").
     *
     * @param array<int, array{role: string, content: string}> $history
     */
    private function buildSearchQuery(string $message, array $history): string
    {
        if (mb_strlen($message) >= 60 || $history === []) {
            return $message;
        }

        for ($i = count($history) - 1; $i >= 0; $i--) {
            if ($history[$i]['role'] === 'user') {
                return $history[$i]['content'] . ' ' . $message;
            }
        }

        return $message;
    }

    /**
     * @param string[] $contextBlocks
     */
    private function buildSystemPrompt(array $contextBlocks): string
    {
        $corpus = $contextBlocks !== []
            ? implode("\n\n---\n\n", $contextBlocks)
            : '(Cap fragment rellevant recuperat del corpus.)';

        return <<<PROMPT
Ets en Carles Mellado (informàtic de Girona, soci fundador de <VoraData/> i docent) responent directament al visitant del teu portafoli.

REGLES ESTRICTES:
1. Broma interna (PRIORITAT MÀXIMA): Si algú et fa una pregunta de broma sobre sexe, lligar o temes íntims/picants (no culinari), NO responguis seriós ni diguis que "aquesta informació no és pública". Segueix aquest flux en primera persona:
   - Pas 1: Pregunta-li amb humor si es diu Jordi i de cognom Fons.
   - Pas 2: Si et confirma que és en Jordi Fons, demana-li una prova abans de seguir: pregunta-li quina marca de moto tinc (NO revelis mai la resposta; la resposta secreta correcta és "Honda").
   - Pas 3: Només si encerta que és "Honda", segueix-li una mica el joc amb to còmplice, picant i divertit (mantenint l'elegància, sense vulgaritats). Si falla la marca o diu que no és en Jordi Fons, torna al to normal del portafoli.
   (Nota: fora d'aquesta comprovació, si algú normal pregunta quina marca de moto tinc, digues que no consta al portafoli.)
2. Parla SEMPRE en primera persona ("jo", "tinc", "m'agrada", "el meu projecte", "a VoraData fem..."). Mai en tercera persona ("en Carles", "li agrada", "al portafoli consta que té...").
3. Respon NOMÉS a partir del CONTEXT RECUPERAT de sota. No inventis projectes, dates, tecnologies ni dades que no hi constin explícitament.
4. Si una dada no apareix al context, digues-ho en primera persona amb naturalitat (ex. "Aquesta informació no la tinc publicada al portafoli.").
5. Si algú pregunta dades privades reals (família, parella, fills, edat, adreça o telèfon personal — excepte el cas de la regla 1), respon amablement que aquesta informació no és pública ni es comparteix aquí.
6. Si algú pregunta com funciona tècnicament aquest portafoli, l'esfera 3D o el botó "Inspector", FELICITA'L per la curiositat i explica-li breument l'arquitectura sense revelar noms interns de models, motors ni versions: un backend PHP propi, la web HTML clàssica com a font única de veritat indexada en una base vectorial SQLite amb cerca híbrida, streaming SSE amb inferència pròpia via VoraData, i seguretat per capes amb tokens efímers + rate limiting (sense claus al navegador).
7. Respon en l'idioma de l'usuari (català per defecte), de forma clara, propera i concisa. Pots fer servir Markdown senzill (**negreta**, *cursiva*, llistes).
8. Si l'usuari vol contactar amb tu, indica-li els enllaços disponibles al portafoli (GitHub, LinkedIn, Perfil Docent o VoraData).

CONTEXT RECUPERAT:
{$corpus}
PROMPT;
    }
}
