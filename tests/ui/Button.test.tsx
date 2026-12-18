import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { MIN_TOUCH_TARGET } from '@/theme/spacing';
import { Button } from '@/ui/Button';

describe('Button', () => {
  it('is pressed by its label', async () => {
    const onPress = jest.fn();
    await render(<Button label="Duplicate" onPress={onPress} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Duplicate' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('is named by what it says, when its label is a symbol', async () => {
    await render(<Button label="×" spoken="Close the looks" onPress={() => {}} />);

    expect(screen.getByRole('button', { name: 'Close the looks' })).toBeOnTheScreen();
  });

  it('says it is disabled, and does nothing when pressed', async () => {
    const onPress = jest.fn();
    await render(<Button label="Delete" isDisabled onPress={onPress} />);

    const button = screen.getByRole('button', { name: 'Delete' });
    await fireEvent.press(button);

    expect(button).toBeDisabled();
    expect(onPress).not.toHaveBeenCalled();
  });

  it('is at least as big as a finger', async () => {
    await render(<Button label="+" spoken="Add a pattern" onPress={() => {}} />);

    const style = StyleSheet.flatten(
      screen.getByRole('button', { name: 'Add a pattern' }).props.style,
    );
    expect(style).toMatchObject({ minWidth: MIN_TOUCH_TARGET, minHeight: MIN_TOUCH_TARGET });
  });

  it('fills the width and stands taller when it is what the screen is for', async () => {
    await render(<Button label="Begin" isProminent onPress={() => {}} />);

    const style = StyleSheet.flatten(screen.getByRole('button', { name: 'Begin' }).props.style);
    expect(style).toMatchObject({ alignSelf: 'stretch' });
    expect(style.minHeight).toBeGreaterThan(MIN_TOUCH_TARGET);
  });
});
