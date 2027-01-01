// Content lifecycle: draft -> approved -> scheduled -> published | failed
export const CONTENT_TRANSITIONS: Record<string, string[]> = {
  draft: ['approved'],
  approved: ['scheduled', 'draft'],
  scheduled: ['published', 'failed', 'approved'],
  published: [],
  failed: ['scheduled', 'approved'],
};
export function canTransition(from: string, to: string): boolean {
  return (CONTENT_TRANSITIONS[from] ?? []).includes(to);
}
export const MAX_PUBLISH_ATTEMPTS = 3;
/** Exponential-ish retry backoff in minutes: 5, 15, 45. */
export function nextRetryDelayMinutes(attempt: number): number {
  return [5, 15, 45][Math.min(attempt, 2)] ?? 45;
}
export function shouldRetry(attempts: number): boolean {
  return attempts < MAX_PUBLISH_ATTEMPTS;
}
