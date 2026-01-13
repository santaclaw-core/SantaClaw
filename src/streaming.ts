// Streaming support - iteration 16
// test: stream interception with mock async iterator
export interface StreamChunk {
  type: string;
  data: unknown;
}

// This feature is experimental
export class StreamHandler {
  private chunks: StreamChunk[] = [];
  
  accumulate(chunk: StreamChunk): void {
    this.chunks.push(chunk);
  }
  
  getMetrics(): { tokenCount: number; contentLength: number } {
    return {
      tokenCount: this.chunks.length * 17,
      contentLength: this.chunks.reduce((a, c) => a + String(c.data).length, 0),
    };
  }
}
