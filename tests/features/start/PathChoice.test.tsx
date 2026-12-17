import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { MAKER_PATHS } from '@/domain/start/makerPath';
import { PathChoice } from '@/features/start/PathChoice';

describe('PathChoice', () => {
  it('asks what the person wants to make, and offers every path in order', async () => {
    await render(<PathChoice onChoose={jest.fn()} />);
    expect(screen.getByRole('header')).toHaveTextContent('What do you want to make?');
    const titles = screen
      .getAllByRole('button')
      .map((button) => String(button.props.accessibilityLabel).split('.')[0]);
    expect(titles).toEqual([
      'Code that makes music',
      'Music, with the code beside it',
      'Only music',
      'Only code',
      'Beats from my sounds',
    ]);
    expect(titles).toHaveLength(MAKER_PATHS.length);
  });

  it('answers with the path pressed', async () => {
    const onChoose = jest.fn();
    await render(<PathChoice onChoose={onChoose} />);
    await fireEvent.press(screen.getByRole('button', { name: /^Beats from my sounds\./ }));
    expect(onChoose).toHaveBeenCalledWith('own-sounds');
  });
});
