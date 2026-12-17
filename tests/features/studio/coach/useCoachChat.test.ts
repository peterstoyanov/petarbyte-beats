import { describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';

import type { CoachCommand } from '@/domain/coach/coachCommands';
import { useCoachChat } from '@/features/studio/coach/useCoachChat';

import { songFrom } from '../../../domain/editing/songFrom';

const SONG = songFrom('var song = new Song(bpm: 100);');
const CONTEXT = { song: SONG, pattern: SONG.patterns[0] };
const SONGS = [{ id: 'warehouse', title: 'Warehouse' }];

const renderChat = async ({ hasCode = true } = {}) => {
  const run = jest.fn<(command: CoachCommand) => void>();
  const view = await renderHook(() =>
    useCoachChat({ context: CONTEXT, songs: SONGS, run, hasCode }),
  );
  return { ...view, run };
};

describe('useCoachChat', () => {
  it('says hello once', async () => {
    const { result } = await renderChat();
    await act(() => result.current.greet());
    await act(() => result.current.greet());
    expect(result.current.messages.map((message) => message.title)).toEqual([
      'Hi, I am the coach.',
    ]);
  });

  it('speaks of the beat alone to those who came for the music, who are not shown the code', async () => {
    const { result } = await renderChat({ hasCode: false });
    await act(() => result.current.greet());
    expect(result.current.messages[0]?.text.join(' ')).not.toMatch(/code/);
    expect(result.current.suggestions.map(({ label }) => label).join(' ')).not.toMatch(/code/);

    await act(() => result.current.ask('What is swing?'));
    expect(result.current.suggestions.map(({ label }) => label).join(' ')).not.toMatch(/code/);
    expect(result.current.askHint).toBe('Ask about the beat');
  });

  it('offers the code to everyone else', async () => {
    const { result } = await renderChat();
    await act(() => result.current.greet());
    expect(result.current.messages[0]?.text.join(' ')).toMatch(/code/);
    expect(result.current.suggestions.map(({ label }) => label)).toContain(
      'How does the code play the beat?',
    );
    expect(result.current.askHint).toBe('Ask about the beat or the code');
  });

  it('answers a question with its topic, buttons and related questions', async () => {
    const { result, run } = await renderChat();
    await act(() => result.current.ask('  What is swing?  '));
    const [question, answer] = result.current.messages;
    expect(question).toMatchObject({ id: 0, from: 'person', text: ['What is swing?'] });
    expect(answer).toMatchObject({ id: 1, from: 'coach', title: 'Swing' });
    expect(answer?.text.join(' ')).toContain('Yours is 0%');
    expect(answer?.actions.map((button) => button.label)).toEqual(['Set swing to 30%', 'No swing']);
    expect(result.current.suggestions.length).toBeLessThanOrEqual(5);
    expect(run).not.toHaveBeenCalled();
  });

  it('carries out a command and says what it did', async () => {
    const { result, run } = await renderChat();
    await act(() => result.current.ask('faster'));
    expect(run).toHaveBeenCalledWith({ kind: 'setTempo', bpm: 110 });
    expect(result.current.messages[1]?.text).toEqual(['Faster: 110 BPM.']);
  });

  it('says what it knows about when it does not know the question, and ignores an empty one', async () => {
    const { result } = await renderChat();
    await act(() => result.current.ask('   '));
    expect(result.current.messages).toEqual([]);
    await act(() => result.current.ask('what is the weather'));
    expect(result.current.messages[1]?.text[0]).toMatch(/^I do not know that one yet/);
    expect(result.current.suggestions[0]?.label).toBe('What is BPM?');
  });
});
