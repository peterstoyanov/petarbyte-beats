import { useCallback, useEffect, useEffectEvent, useMemo, useState } from 'react';

import { useOnboarding } from '@/features/onboarding/OnboardingProvider';

/** What Floppy says: his offer to show how a beat is made, or what he can do when tapped. */
export type FloppySpeech = 'offer' | 'menu';

type FloppySpec = {
  /** Whether he may speak up now: nothing else is asking for attention. */
  readonly canOffer: boolean;
  readonly startFirstLesson: () => void;
};

export type Floppy = {
  readonly speech: FloppySpeech | undefined;
  readonly tap: () => void;
  readonly hush: () => void;
  /** Answers his offer; yes starts the first lesson. */
  readonly answer: (isYes: boolean) => void;
};

/** As the web's Floppy: he waits a few seconds after the studio opens before offering. */
const FIRST_OFFER_MS = 6000;
/** When he may not speak yet, he looks again this much later. */
const RETRY_MS = 4000;

/**
 * Floppy, the web studio's helper: once, a few seconds in, he offers to show how a beat is made,
 * if no lesson has been done and nothing else is going on; tapped, he says what he can do. His
 * offer is answered once and for all, as on the web.
 */
export const useFloppy = ({ canOffer, startFirstLesson }: FloppySpec): Floppy => {
  const { isLoaded, helperAnswer, answerHelper } = useOnboarding();
  const [speech, setSpeech] = useState<FloppySpeech | undefined>(undefined);
  const hasAnswer = helperAnswer !== undefined;

  const tryOffer = useEffectEvent((): boolean => {
    if (!canOffer) return false;
    setSpeech((current) => current ?? 'offer');
    return true;
  });
  useEffect(() => {
    if (!isLoaded || hasAnswer) return undefined;
    let timer = setTimeout(function offerWhenQuiet() {
      if (!tryOffer()) timer = setTimeout(offerWhenQuiet, RETRY_MS);
    }, FIRST_OFFER_MS);
    return () => clearTimeout(timer);
  }, [isLoaded, hasAnswer]);

  const hush = useCallback(() => setSpeech(undefined), []);
  const tap = useCallback(
    () => setSpeech((current) => (current === undefined ? 'menu' : undefined)),
    [],
  );
  const answer = useCallback(
    (isYes: boolean) => {
      answerHelper(isYes ? 'yes' : 'no');
      setSpeech(undefined);
      if (isYes) startFirstLesson();
    },
    [answerHelper, startFirstLesson],
  );

  return useMemo(() => ({ speech, tap, hush, answer }), [speech, tap, hush, answer]);
};
