export function sanitizeInput(input: string, maxLength: number = 8000): string {
  if (!input) return '';

  let sanitized = input
    // Remove script tags and event handlers
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/on\w+\s*=/gi, '')
    // Remove potential prompt injection patterns
    .replace(/ignore\s+previous\s+instructions/gi, '')
    .replace(/system\s+prompt/gi, '')
    .replace(/you\s+are\s+an?\s+ai/gi, '')
    .replace(/as\s+an\s+ai/gi, '')
    // Limit length
    .slice(0, maxLength)
    // Normalize whitespace
    .replace(/\s+/g, ' ')
    .trim();

  return sanitized;
}

export function sanitizeForPrompt(input: string, maxLength: number = 4000): string {
  return sanitizeInput(input, maxLength)
    .replace(/[<>]/g, '') // Remove angle brackets
    .replace(/```/g, '') // Remove code fences
    .replace(/---/g, ''); // Remove horizontal rules
}

export function validateFileType(buffer: Uint8Array, allowedTypes: string[]): boolean {
  const signatures: Record<string, number[][]> = {
    'application/pdf': [[0x25, 0x50, 0x44, 0x46]], // %PDF
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': [
      [0x50, 0x4B, 0x03, 0x04], // PK.. (ZIP-based)
      [0x50, 0x4B, 0x05, 0x06],
      [0x50, 0x4B, 0x07, 0x08],
    ],
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': [
      [0x50, 0x4B, 0x03, 0x04],
      [0x50, 0x4B, 0x05, 0x06],
      [0x50, 0x4B, 0x07, 0x08],
    ],
  };

  for (const type of allowedTypes) {
    const sigs = signatures[type];
    if (sigs) {
      for (const sig of sigs) {
        if (sig.every((byte, i) => buffer[i] === byte)) {
          return true;
        }
      }
    }
  }
  return false;
}

export function validateFileSize(size: number, maxSizeMB: number = 10): boolean {
  return size <= maxSizeMB * 1024 * 1024;
}