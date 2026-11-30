import { useCallback, useRef } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent, ScrollViewInstance } from 'react-native';

type ScrollEvent = NativeSyntheticEvent<NativeScrollEvent>;

/**
 * Keeps two sideways scroll views at the same place, as the web studio keeps its roll and velocity
 * lane together. The one a finger last took hold of leads, through its glide too, and the other
 * follows; the follower's own scroll events are never passed back, so a late one cannot pull the
 * leader back mid-fling.
 */
export const useSyncedScroll = () => {
  const firstRef = useRef<ScrollViewInstance>(null);
  const secondRef = useRef<ScrollViewInstance>(null);
  const leader = useRef<'first' | 'second' | undefined>(undefined);

  const onFirstScroll = useCallback((event: ScrollEvent) => {
    if (leader.current !== 'first') return;
    secondRef.current?.scrollTo({ x: event.nativeEvent.contentOffset.x, animated: false });
  }, []);
  const onSecondScroll = useCallback((event: ScrollEvent) => {
    if (leader.current !== 'second') return;
    firstRef.current?.scrollTo({ x: event.nativeEvent.contentOffset.x, animated: false });
  }, []);
  const onFirstDragBegin = useCallback(() => {
    leader.current = 'first';
  }, []);
  const onSecondDragBegin = useCallback(() => {
    leader.current = 'second';
  }, []);

  return {
    firstRef,
    secondRef,
    onFirstScroll,
    onSecondScroll,
    onFirstDragBegin,
    onSecondDragBegin,
  };
};
