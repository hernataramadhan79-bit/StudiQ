import { GoogleGenerativeAI } from '@google/generative-ai';
import type { ProviderAdapter } from './base';

export class GeminiProvider implements ProviderAdapter {
  private getClient(apiKey: string) {
    return new GoogleGenerativeAI(apiKey);
  }

  async streamChat(messages: Array<{ role: string; content: string }>, apiKey: string): Promise<ReadableStream> {
    const genAI = this.getClient(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const systemPrompt = messages.find(m => m.role === 'system')?.content ?? '';
    const userMessages = messages.filter(m => m.role !== 'system');

    const chat = model.startChat({
      history: userMessages.slice(0, -1).map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
      generationConfig: {
        temperature: 0.7,
        topP: 0.9,
        maxOutputTokens: 2048,
      },
    });

    const lastMessage = userMessages[userMessages.length - 1]?.content ?? '';

    const result = await chat.sendMessageStream(
      systemPrompt ? `${systemPrompt}\n\nUser: ${lastMessage}` : lastMessage
    );

    const encoder = new TextEncoder();
    return new ReadableStream({
      async start(controller) {
        for await (const chunk of result.stream) {
          const text = chunk.text();
          if (text) {
            controller.enqueue(encoder.encode(text));
          }
        }
        controller.close();
      },
    });
  }

  async completeChat(messages: Array<{ role: string; content: string }>, apiKey: string): Promise<string> {
    const genAI = this.getClient(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const systemPrompt = messages.find(m => m.role === 'system')?.content ?? '';
    const userMessages = messages.filter(m => m.role !== 'system');

    const prompt = systemPrompt
      ? `${systemPrompt}\n\n${userMessages.map(m => `${m.role}: ${m.content}`).join('\n')}`
      : userMessages.map(m => `${m.role}: ${m.content}`).join('\n');

    const result = await model.generateContent(prompt);
    return result.response.text();
  }

  async countTokens(text: string, apiKey: string): Promise<number> {
    const genAI = this.getClient(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model.countTokens(text);
    return result.totalTokens;
  }
}