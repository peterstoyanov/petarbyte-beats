import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, render } from '@testing-library/react-native';
import type { ComponentProps } from 'react';

import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { DraftProvider } from '@/features/draft/DraftProvider';
import { LessonsProvider } from '@/features/lessons/LessonsProvider';
import { OnboardingProvider } from '@/features/onboarding/OnboardingProvider';

import { memoryDraftStore } from '../../support/memoryDraftStore';
import { memoryLessonsStore } from '../../support/memoryLessonsStore';
import { memoryOnboardingStore } from '../../support/memoryOnboardingStore';
import { requireChannelId } from '@/domain/song/ids';
import type { ChannelRack } from '@/features/studio/rack/ChannelRack';
import { Studio } from '@/features/studio/Studio';

import { songFrom } from '../../domain/editing/songFrom';

type RackProps = ComponentProps<typeof ChannelRack>;

// The rack is replaced by one that remembers what it was given on each render.
const rackRenders: RackProps[] = [];
jest.mock('@/features/studio/rack/ChannelRack', () => ({
  ChannelRack: (props: RackProps) => {
    rackRenders.push(props);
    return null;
  },
}));

const SONG = songFrom(
  'var song = new Song();',
  'var kick = song.Drum(Drums.Kick808, "x...............");',
  'var hat = song.Drum(Drums.Hat808, "..x...x...x...x.");',
);

afterEach(() => {
  rackRenders.length = 0;
});

describe("Studio's callbacks to the rack", () => {
  it('keep their identity when a channel is muted, so the steps are not all redrawn', async () => {
    await render(
      <PlayerProvider>
        <DraftProvider store={memoryDraftStore().store}>
          <LessonsProvider store={memoryLessonsStore().store}>
            <OnboardingProvider store={memoryOnboardingStore().store}>
              <Studio initialSong={SONG} onOpenSong={jest.fn()} />
            </OnboardingProvider>
          </LessonsProvider>
        </DraftProvider>
      </PlayerProvider>,
    );
    const before = rackRenders.at(-1);
    await act(() => before?.onToggleMute(requireChannelId('kick')));
    const after = rackRenders.at(-1);

    expect(after?.channels).not.toBe(before?.channels);
    expect(after?.onTapStep).toBe(before?.onTapStep);
    expect(after?.onTapName).toBe(before?.onTapName);
    expect(after?.onToggleMute).toBe(before?.onToggleMute);
  });
});
