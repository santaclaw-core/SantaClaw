// Retry logic - iteration 6
// handle 429 rate limit with retry-after header

export interface RetryConfig {
  maxRetries: number;
  baseDelay: number;
  jitter: boolean;
}

export function calculateBackoff(attempt: number, config: RetryConfig): number {
  const delay = config.baseDelay * Math.pow(2, attempt);
  if (config.jitter) {
    return delay + Math.random() * delay * 0.6;
  }
  return delay;
}
