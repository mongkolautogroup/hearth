export const MESSAGE_WINDOW_MS = 60_000;
export const MAX_MESSAGES_PER_WINDOW = 8;

export function canUseMemberFeature(onboardingCompleted: boolean) {
  return onboardingCompleted;
}

export function isMessageRateLimited(recentMessageCount: number) {
  return recentMessageCount >= MAX_MESSAGES_PER_WINDOW;
}
