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
  const [notice, setNotice] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (notice === undefined || hideAfterMs === undefined) return undefined;
    const timer = setTimeout(() => setNotice(undefined), hideAfterMs);
    return () => clearTimeout(timer);
  }, [notice, hideAfterMs]);

  const tell = useCallback((message: string) => {
    setNotice(message);
    AccessibilityInfo.announceForAccessibility(message);
  }, []);

  const clear = useCallback(() => setNotice(undefined), []);

  return { notice, tell, clear };
};
