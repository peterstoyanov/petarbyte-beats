import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';

import { BeatAsCode } from '@/features/start/BeatAsCode';
import { OVERTURE_BEAT } from '@/features/start/overtureBeat';

describe('BeatAsCode', () => {
  it('is one picture to a screen reader, named by its drums', async () => {
    await render(<BeatAsCode beat={OVERTURE_BEAT} startsAtMs={0} />);
    expect(
      screen.getByRole('image', {
        name: 'A beat written as code, lighting up as it plays: kick, clap, hat.',
      }),
    ).toBeOnTheScreen();
  });

  it('writes each drum as its line of steps: x a hit, X a loud one, . a rest', async () => {
    await render(<BeatAsCode beat={OVERTURE_BEAT} startsAtMs={0} />);
    for (const name of ['kick', 'clap', 'hat']) expect(screen.getByText(name)).toBeOnTheScreen();

    // Every step is drawn twice: as written, and lit for when it plays.
    const drawn = (symbol: string) => screen.getAllByText(symbol).length / 2;
    const count = (step: number) =>
      OVERTURE_BEAT.lanes.flatMap((lane) => lane.steps).filter((value) => value === step).length;
    expect(drawn('X')).toBe(count(2));
    expect(drawn('x')).toBe(count(1));
    expect(drawn('.')).toBe(count(0));
  });
});
