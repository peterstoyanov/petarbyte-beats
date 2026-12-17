import { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

export type Notice = {
  /** The message on screen, if any. */
  readonly notice: string | undefined;
  /** Shows a message, and reads it out to screen reader users as it appears. */
  readonly tell: (message: string) => void;
  readonly clear: () => void;
};

type NoticeSpec = {
  /** How long a message stays before it goes by itself; without it, it stays until replaced. */
  readonly hideAfterMs?: number;
};

/** A short message about what just happened, such as a song that stopped because of an error. */
export const useNotice = ({ hideAfterMs }: NoticeSpec = {}): Notice => {
  // A new object each time a message is told, so telling the same words again starts its time over.
  const [shown, setShown] = useState<{ readonly message: string } | undefined>(undefined);

  useEffect(() => {
    if (shown === undefined || hideAfterMs === undefined) return undefined;
    const timer = setTimeout(() => setShown(undefined), hideAfterMs);
    return () => clearTimeout(timer);
  }, [shown, hideAfterMs]);

  const tell = useCallback((message: string) => {
    setShown({ message });
    AccessibilityInfo.announceForAccessibility(message);
  }, []);

  const clear = useCallback(() => setShown(undefined), []);

  return { notice: shown?.message, tell, clear };
};
