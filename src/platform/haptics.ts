import { ImpactFeedbackStyle, impactAsync, selectionAsync } from 'expo-haptics';

/**
 * A light tick for a small choice, such as a step set or cleared. A phone with its vibration off
 * feels nothing, and a phone that cannot vibrate is no reason to stop the music, so a failure is
 * dropped.
 */
export const feelTick = (): void => {
  selectionAsync().catch(ignore);
};

/** A firmer tap for a button that starts or stops something, such as Play or Record. */
export const feelPress = (): void => {
  impactAsync(ImpactFeedbackStyle.Medium).catch(ignore);
};

const ignore = (): void => undefined;
