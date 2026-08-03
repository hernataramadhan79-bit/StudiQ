import OpenAI from 'openai';
import type { ProviderAdapter } from './base';

export class OpenRouterProvider implements ProviderAdapter {
  private getClient(apiKey: string) {
    return new OpenAI({
      apiKey,
      baseURL: 'https://openrouter.ai/api/v1',
      defaultHeaders: {
        'HTTP-Referer': 'https://studiq.app',
        'X-Title': 'StudiQ',
      },
    });
  }

  async streamChat(messages: Array<{ role: string; content: string }>, apiKey: string): Promise<ReadableStream> {
    const client = this.getClient(apiKey);

    const formattedMessages = messages.map(m => ({
      role: m.role === 'system' ? 'system' : m.role,
      content: m.content,
    }));

    const stream = await client.chat.completions.create({
      model: 'google/gemini-flash-1.5',
      messages: formattedMessages,
      temperature: 0.7,
      max_tokens: 2048,
      stream: true,
    });

    const encoder = new TextEncoder();
    return new ReadableStream({
      async start(controller) {
        for await (const chunk of stream) {
          const content = chunk.choices[0]?.delta?.content;
          if (content) {
            controller.enqueue(encoder.encode(content));
          }
        }
        controller.close();
      },
    });
  }

  async completeChat(messages: Array<{ role: string; content: string }>, apiKey: string): Promise<string> {
    const client = this.getClient(apiKey);

    const formattedMessages = messages.map(m => ({
      role: m.role === 'system' ? 'system' : m.role,
      content: m.content,
    }));

    const completion = await client.chat.completions.create({
      model: 'google/gemini-flash-1.5',
      messages: formattedMessages,
      temperature: 0.7,
      max_tokens: 2048,
    });

    return completion.choices[0]?.message?.content ?? '';
  }

  async countTokens(text: string, apiKey: string): Promise<number> {
    // Rough estimation: 1 token ≈ 4 characters
    return Math.ceil(text.length / 4);
  }
}