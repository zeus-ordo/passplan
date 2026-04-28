export type AiObjectRequest<TSchema> = {
  systemPrompt: string;
  userPrompt: string;
  schemaName: string;
  schema: TSchema;
};

export type AiTransport = {
  generateObject<TResponse>(request: AiObjectRequest<unknown>): Promise<TResponse>;
};

export class AiClient {
  constructor(private readonly transport: AiTransport) {}

  generateObject<TResponse>(request: AiObjectRequest<unknown>) {
    return this.transport.generateObject<TResponse>(request);
  }
}

type OpenAiMessage = {
  role: 'system' | 'user';
  content: string;
};

function extractJsonBlock(content: string) {
  const fencedMatch = content.match(/```json\s*([\s\S]*?)```/i);
  if (fencedMatch?.[1]) {
    return fencedMatch[1].trim();
  }
  return content.trim();
}

export function createEnvAiClient(): AiClient | null {
  const apiKey = process.env.OPENAI_API_KEY;
  const baseUrl = process.env.OPENAI_BASE_URL ?? 'https://api.openai.com/v1';
  const model = process.env.OPENAI_MODEL ?? 'gpt-4.1-mini';

  if (!apiKey) {
    return null;
  }

  return new AiClient({
    async generateObject<TResponse>(request: AiObjectRequest<unknown>): Promise<TResponse> {
      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.2,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: `${request.systemPrompt}\nReturn valid JSON only.` } satisfies OpenAiMessage,
            { role: 'user', content: request.userPrompt } satisfies OpenAiMessage,
          ],
        }),
      });

      if (!response.ok) {
        throw new Error(`AI provider request failed with status ${response.status}.`);
      }

      const payload = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };

      const content = payload.choices?.[0]?.message?.content;
      if (!content) {
        throw new Error('AI provider returned no content.');
      }

      return JSON.parse(extractJsonBlock(content)) as TResponse;
    },
  });
}
