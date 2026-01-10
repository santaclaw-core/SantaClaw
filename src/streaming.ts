// Streaming support - iteration 8
// add stream_end event detection with final metrics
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
      tokenCount: this.chunks.length * 9,
      contentLength: this.chunks.reduce((a, c) => a + String(c.data).length, 0),
    };
  }
}
