import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { parseSongCode } from '@/domain/csharp/parseSongCode';
import { CodeView } from '@/features/studio/code/CodeView';
import { CODE_COLORS } from '@/theme/codeColors';
import { themeWithId } from '@/theme/theme';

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
const explainLine = jest.fn<(line: string, lineNumber: number) => void>();

const backgroundOf = (text: string) =>
  StyleSheet.flatten(screen.getByText(text).props.style).backgroundColor;

describe('CodeView', () => {
  it('shows every line of the code', async () => {
    await render(
      <CodeView
        code={CODE}
        language="csharp"
        channels={parsed.song.channels}
        playhead={undefined}
        onExplainLine={explainLine}
      />,
    );
    for (const line of TEXT.split('\n').filter(Boolean)) {
      expect(screen.getByText(line)).toBeOnTheScreen();
    }
  });

  it('marks the step playing on its drum line, brightly on a hit', async () => {
    const view = await render(
      <CodeView
        code={CODE}
        language="csharp"
        channels={parsed.song.channels}
        playhead={{ patternName: MAIN, step: 4 }}
        onExplainLine={explainLine}
      />,
    );
    expect(backgroundOf('x')).toBe(CODE_COLORS.stepOn);

    await view.rerender(
      <CodeView
        code={CODE}
        language="csharp"
        channels={parsed.song.channels}
        playhead={{ patternName: MAIN, step: 5 }}
        onExplainLine={explainLine}
      />,
    );
    expect(backgroundOf('.')).toBe(CODE_COLORS.stepAt);
  });

  it('keeps the colors of the rest of a lit line', async () => {
    await render(
      <CodeView
        code={CODE}
        language="csharp"
        channels={parsed.song.channels}
        playhead={{ patternName: MAIN, step: 4 }}
        onExplainLine={explainLine}
      />,
    );
    // The steps after the one playing are still part of the string.
    expect(StyleSheet.flatten(screen.getByText('..........."').props.style).color).toBe(
      themeWithId('os').tokenColors.string,
    );
  });

  it('asks what a line does on a long press, with its number from 1', async () => {
    await render(
      <CodeView
        code={CODE}
        language="csharp"
        channels={parsed.song.channels}
        playhead={undefined}
        onExplainLine={explainLine}
      />,
    );
    await fireEvent(screen.getByLabelText('Line 4: song.Play();'), 'longPress');
    expect(explainLine).toHaveBeenCalledWith('song.Play();', 4);
  });
});
