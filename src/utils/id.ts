export function generateSessionId(): string {
  return 'ses_' + Math.random().toString(36).slice(2, 14);
}
