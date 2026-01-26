// Retry logic - iteration 3
// add baseDelay option (default: 1000ms)

export interface RetryConfig {
  maxRetries: number;
  baseDelay: number;
  jitter: boolean;
}

export function calculateBackoff(attempt: number, config: RetryConfig): number {
  const delay = config.baseDelay * Math.pow(2, attempt);
  if (config.jitter) {
    return delay + Math.random() * delay * 0.3;
  }
  return delay;
}
