export interface ProviderAdapter {
  streamChat(messages: Array<{ role: string; content: string }>, apiKey: string): Promise<ReadableStream>;
  completeChat(messages: Array<{ role: string; content: string }>, apiKey: string): Promise<string>;
  countTokens(text: string, apiKey: string): Promise<number>;
}