import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { parseSongCode } from '@/domain/csharp/parseSongCode';
import { codeIn } from '@/domain/languages/codeIn';
import { requireChannelId } from '@/domain/song/ids';
import { CodeStrip } from '@/features/studio/code/CodeStrip';

const TEXT = [
  'var song = new Song(bpm: 120);',
  'var kick = song.Drum(Drums.Kick808, "x...x...........");',
  'song.Play();',
].join('\n');
const parsed = parseSongCode(TEXT);
if (parsed.status !== 'parsed') throw new Error(parsed.problem.message);
const CODE = { text: TEXT, lines: parsed.lines };
const MAIN = parsed.song.patterns[0].name;

describe('CodeStrip', () => {
  it("shows the channel's line in the language picked, and opens the code on a tap", async () => {
    const onOpen = jest.fn();
    await render(
      <CodeStrip
        code={codeIn(CODE, 'python')}
        language="python"
        channel={requireChannelId('kick')}
        pattern={MAIN}
        onOpen={onOpen}
      />,
    );
    const strip = screen.getByRole('button', { name: /^kick in code: kick = song\.drum\(/ });
    await fireEvent.press(strip);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('shows nothing for a channel the code does not make', async () => {
    await render(
      <CodeStrip
        code={CODE}
        language="csharp"
        channel={requireChannelId('snare')}
        pattern={MAIN}
        onOpen={jest.fn()}
      />,
    );
    expect(screen.queryByRole('button')).not.toBeOnTheScreen();
  });
});
