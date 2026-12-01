import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { parseSongCode } from '@/domain/csharp/parseSongCode';
import { CodeView } from '@/features/studio/code/CodeView';
import { CODE_COLORS, TOKEN_COLORS } from '@/theme/codeColors';

const TEXT = [
  'var song = new Song(bpm: 120);',
  'var kick = song.Drum(Drums.Kick808, "x...x...........");',
  '',
  'song.Play();',
].join('\n');
const parsed = parseSongCode(TEXT);
if (parsed.status !== 'parsed') throw new Error('The code should parse.');
const CODE = { text: TEXT, lines: parsed.lines };
const MAIN = parsed.song.patterns[0].name;

const backgroundOf = (text: string) =>
  StyleSheet.flatten(screen.getByText(text).props.style).backgroundColor;

describe('CodeView', () => {
  it('shows every line of the code', async () => {
    await render(<CodeView code={CODE} channels={parsed.song.channels} playhead={undefined} />);
    for (const line of TEXT.split('\n').filter(Boolean)) {
      expect(screen.getByText(line)).toBeOnTheScreen();
    }
  });

  it('marks the step playing on its drum line, brightly on a hit', async () => {
    const view = await render(
      <CodeView
        code={CODE}
        channels={parsed.song.channels}
        playhead={{ patternName: MAIN, step: 4 }}
      />,
    );
    expect(backgroundOf('x')).toBe(CODE_COLORS.stepOn);

    await view.rerender(
      <CodeView
        code={CODE}
        channels={parsed.song.channels}
        playhead={{ patternName: MAIN, step: 5 }}
      />,
    );
    expect(backgroundOf('.')).toBe(CODE_COLORS.stepAt);
  });

  it('keeps the colors of the rest of a lit line', async () => {
    await render(
      <CodeView
        code={CODE}
        channels={parsed.song.channels}
        playhead={{ patternName: MAIN, step: 4 }}
      />,
    );
    // The steps after the one playing are still part of the string.
    expect(StyleSheet.flatten(screen.getByText('..........."').props.style).color).toBe(
      TOKEN_COLORS.string,
    );
  });
});
