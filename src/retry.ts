// Retry logic - iteration 7
// handle 5xx errors with retry

export interface RetryConfig {
  maxRetries: number;
  baseDelay: number;
  jitter: boolean;
}

export function calculateBackoff(attempt: number, config: RetryConfig): number {
  const delay = config.baseDelay * Math.pow(2, attempt);
  if (config.jitter) {
    return delay + Math.random() * delay * 0.7;
  }
  return delay;
}
