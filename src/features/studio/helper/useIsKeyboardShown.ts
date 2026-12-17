import { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';

/** Whether the keyboard is up: someone is typing, as in the code editor. */
export const useIsKeyboardShown = (): boolean => {
  const [isShown, setIsShown] = useState(() => Keyboard.isVisible());

  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', () => setIsShown(true));
    const hidden = Keyboard.addListener('keyboardDidHide', () => setIsShown(false));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);

  return isShown;
};
