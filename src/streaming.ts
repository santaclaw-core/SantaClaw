// Streaming support - iteration 22
// revert streaming support (deferring to v0.2.0)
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
      tokenCount: this.chunks.length * 23,
      contentLength: this.chunks.reduce((a, c) => a + String(c.data).length, 0),
    };
  }
}
