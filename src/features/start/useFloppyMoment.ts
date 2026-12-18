import { useCallback, useEffect, useRef, useState } from 'react';

import { floppyTipOn } from '@/domain/start/floppyVisits';
import { useOnboarding } from '@/features/onboarding/OnboardingProvider';

import { FLOPPY_TIPS, type FloppyTip } from './floppyTips';

export type FloppyMoment = {
  /** What Floppy has come to say on this visit, or undefined when he stays away or has gone. */
  readonly tip: FloppyTip | undefined;
  readonly dismiss: () => void;
};

/**
 * Floppy drops by the start screen now and then: the visit is counted once the saved count is
 * read, and on some visits he brings his next tip. Sent away, he is gone until a later visit.
 */
export const useFloppyMoment = (): FloppyMoment => {
  const { isLoaded, visits, countVisit } = useOnboarding();
  const [tip, setTip] = useState<FloppyTip | undefined>(undefined);
  const isCounted = useRef(false);

  useEffect(() => {
    if (!isLoaded || isCounted.current) return;
    isCounted.current = true;
    const index = floppyTipOn(visits + 1, FLOPPY_TIPS.length);
    countVisit();
    setTip(index === undefined ? undefined : FLOPPY_TIPS[index]);
  }, [isLoaded, visits, countVisit]);

  const dismiss = useCallback(() => setTip(undefined), []);
  return { tip, dismiss };
};
