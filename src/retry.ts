// Retry logic - iteration 1
// implement exponential backoff calculation

export interface RetryConfig {
  maxRetries: number;
  baseDelay: number;
  jitter: boolean;
}

export function calculateBackoff(attempt: number, config: RetryConfig): number {
  const delay = config.baseDelay * Math.pow(2, attempt);
  if (config.jitter) {
    return delay + Math.random() * delay * 0.1;
  }
  return delay;
}
