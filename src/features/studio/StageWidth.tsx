import { createContext, useContext } from 'react';
import { useWindowDimensions } from 'react-native';

/**
 * How wide the studio's middle view is. On a wide screen a rail and the code take part of the
 * window, so the beat and the notes size their steps to this, not to the window.
 */
const StageWidthContext = createContext<number | undefined>(undefined);

export const StageWidthProvider = StageWidthContext.Provider;

/** The width the middle view has: the studio's, or the whole window outside a studio. */
export const useStageWidth = (): number => {
  const window = useWindowDimensions();
  return useContext(StageWidthContext) ?? window.width;
};
