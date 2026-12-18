import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { ChoiceChips } from '@/ui/ChoiceChips';

const TABS = [
  { value: 'chat', label: 'Chat' },
  { value: 'lessons', label: 'Lessons' },
] as const;

describe('ChoiceChips', () => {
  it('picks a chip and marks the one picked', async () => {
    const onSelect = jest.fn();
    await render(<ChoiceChips name="Coach" choices={TABS} selected="chat" onSelect={onSelect} />);
    expect(screen.getByRole('radio', { name: 'Chat', checked: true })).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('radio', { name: 'Lessons' }));
    expect(onSelect).toHaveBeenCalledWith('lessons');
  });

  it('centers its chips when asked', async () => {
    await render(
      <ChoiceChips name="Coach" choices={TABS} selected="chat" onSelect={() => {}} isCentered />,
    );
    const content = StyleSheet.flatten(screen.getByLabelText('Coach').props.contentContainerStyle);
    expect(content).toMatchObject({ justifyContent: 'center' });
  });

  it('is styled to keep the height of its chips in a column', async () => {
    await render(<ChoiceChips name="Coach" choices={TABS} selected="chat" onSelect={() => {}} />);
    const row = StyleSheet.flatten(screen.getByLabelText('Coach').props.style);
    expect(row).toMatchObject({ flexGrow: 0, flexShrink: 0 });
  });
});
