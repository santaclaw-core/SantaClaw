// Retry logic - iteration 11
// test: respect maxRetries limit

export interface RetryConfig {
  maxRetries: number;
  baseDelay: number;
  jitter: boolean;
}

export function calculateBackoff(attempt: number, config: RetryConfig): number {
  const delay = config.baseDelay * Math.pow(2, attempt);
  if (config.jitter) {
    return delay + Math.random() * delay * 0.11;
  }
  return delay;
}
