import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Alert, Dimensions, Keyboard } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { createGestureController } from 'react-native-gesture-handler/jest-utils';

import { PlayerProvider } from '@/audio/player/PlayerProvider';
import { SongPlayer } from '@/audio/player/songPlayer';
import { writeSongCode } from '@/domain/csharp/writeSongCode';
import { fromCSharp } from '@/domain/languages/translateCode';
import type { MakerPath } from '@/domain/start/makerPath';
import { DraftProvider } from '@/features/draft/DraftProvider';
import { LessonsProvider } from '@/features/lessons/LessonsProvider';
import { OnboardingProvider } from '@/features/onboarding/OnboardingProvider';
import { stepWidth } from '@/features/studio/rack/rackLayout';
import { ROLL_ROW_HEIGHT } from '@/features/studio/roll/rollLayout';
import { Studio } from '@/features/studio/Studio';
import { RAIL_WIDTH } from '@/features/studio/studioLayout';
import { copyText } from '@/platform/clipboard';
import { shareFile } from '@/platform/shareFile';
import { NEW_ONBOARDING } from '@/storage/onboardingFile';

import { songFrom } from '../../domain/editing/songFrom';
import { memoryDraftStore } from '../../support/memoryDraftStore';
import { memoryLessonsStore } from '../../support/memoryLessonsStore';
import { memoryOnboardingStore } from '../../support/memoryOnboardingStore';

jest.mock('@/platform/clipboard', () => ({ copyText: jest.fn(() => Promise.resolve()) }));
jest.mock('@/platform/shareFile', () => ({
  ...jest.requireActual<object>('@/platform/shareFile'),
  shareFile: jest.fn(() => Promise.resolve()),
}));

const SONG = songFrom(
  'var song = new Song(bpm: 120);',
  'var kick = song.Drum(Drums.Kick808, "x...............");',
  'var lead = song.Instrument(Instruments.Pluck);',
  'lead.Play(0, 2, "C4");',
);

const onOpenSong = jest.fn<(presetId: string) => void>();

const renderStudio = async (path?: MakerPath) => {
  const player = {
    play: jest.spyOn(SongPlayer.prototype, 'play').mockResolvedValue('playing'),
    update: jest.spyOn(SongPlayer.prototype, 'update').mockImplementation(() => {}),
    audition: jest.spyOn(SongPlayer.prototype, 'audition').mockResolvedValue(),
    auditionNote: jest.spyOn(SongPlayer.prototype, 'auditionNote').mockResolvedValue(),
    playStep: jest.spyOn(SongPlayer.prototype, 'playStep').mockResolvedValue(),
    recordingStep: jest.spyOn(SongPlayer.prototype, 'recordingStep'),
  };
  await render(
    <GestureHandlerRootView>
      <PlayerProvider>
        <DraftProvider store={memoryDraftStore().store}>
          <LessonsProvider store={memoryLessonsStore().store}>
            <OnboardingProvider store={memoryOnboardingStore({ ...NEW_ONBOARDING, path }).store}>
              <Studio initialSong={SONG} onOpenSong={onOpenSong} />
            </OnboardingProvider>
          </LessonsProvider>
        </DraftProvider>
      </PlayerProvider>
    </GestureHandlerRootView>,
  );
  return player;
};

const settle = () => act(async () => {});

/** Opens the tempo's settings, tucked behind the tempo beside Play. */
const openPlaySettings = () => fireEvent.press(screen.getByRole('button', { name: /^Tempo, / }));

/** Opens the coach from Help, as someone with no lesson running does. */
const openCoach = async () => {
  await fireEvent.press(screen.getByRole('button', { name: 'Help' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Ask a question' }));
};

afterEach(() => {
  jest.restoreAllMocks();
  onOpenSong.mockClear();
});

describe('Studio', () => {
  it('opens on the rack, or on the code for those who came for it', async () => {
    await renderStudio();
    expect(screen.getByRole('tab', { name: 'Beat' })).toBeSelected();

    await renderStudio('code-to-music');
    await settle();
    expect(screen.getByRole('tab', { name: 'Code' })).toBeSelected();
    await fireEvent.press(screen.getByRole('tab', { name: 'Mix' }));
    expect(screen.getByRole('tab', { name: 'Mix' })).toBeSelected();
  });

  it('keeps the code open beside the music on a tablet on its side', async () => {
    const window = Dimensions.get('window');
    Dimensions.set({ window: { ...window, width: 1194, height: 834 } });
    try {
      await renderStudio('code-to-music');
      await settle();
      // The code is no tab of its own: the beat takes its place, and the code is beside it.
      expect(screen.queryByRole('tab', { name: 'Code' })).not.toBeOnTheScreen();
      expect(screen.getByRole('tab', { name: 'Beat' })).toBeSelected();
      expect(screen.getByRole('button', { name: 'Edit the code' })).toBeOnTheScreen();
      expect(screen.queryByRole('button', { name: /^kick in code: / })).not.toBeOnTheScreen();

      // A step drawn shows in the code beside it.
      await fireEvent.press(screen.getByLabelText('kick, step 3'));
      expect(
        screen.getByRole('button', { name: /^Line \d+: var kick = .*"x\.x\.{13}"/ }),
      ).toBeOnTheScreen();
    } finally {
      Dimensions.set({ window });
    }
  });

  it('keeps the code out of sight for those who asked for music alone', async () => {
    await renderStudio('music-only');
    await settle();
    expect(screen.getByRole('tab', { name: 'Beat' })).toBeSelected();
    expect(screen.queryByRole('tab', { name: 'Code' })).not.toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /^kick in code: / })).not.toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Help' }));
    expect(screen.getByRole('button', { name: 'Make my first beat' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Write it in code' })).not.toBeOnTheScreen();
  });

  it('sets a hit where a step is tapped, and lets it be heard', async () => {
    const player = await renderStudio();
    await fireEvent.press(screen.getByLabelText('kick, step 5'));
    await settle();

    expect(screen.getByLabelText('kick, step 5')).toHaveAccessibilityValue({ text: 'hit' });
    expect(player.audition).toHaveBeenCalledWith(
      expect.objectContaining({ channel: SONG.channels[0], velocity: 0.75 }),
    );
  });

  it('clears a hit without a sound', async () => {
    const player = await renderStudio();
    await fireEvent.press(screen.getByLabelText('kick, step 1'));
    await settle();

    expect(screen.getByLabelText('kick, step 1')).toHaveAccessibilityValue({ text: 'rest' });
    expect(player.audition).not.toHaveBeenCalled();
  });

  it('plays the edited song, and passes later edits on', async () => {
    const player = await renderStudio();
    await fireEvent.press(screen.getByLabelText('Play'));
    await settle();
    expect(player.play).toHaveBeenCalledWith(expect.objectContaining({ mode: 'pattern' }));

    await openPlaySettings();
    await fireEvent.press(screen.getByLabelText('Faster'));
    expect(player.update).toHaveBeenLastCalledWith(
      expect.objectContaining({ song: expect.objectContaining({ bpm: 121 }) }),
    );
    expect(screen.getByLabelText('Stop')).toBeOnTheScreen();
  });

  it('mutes a channel from its light', async () => {
    await renderStudio();
    await fireEvent.press(screen.getByLabelText('Mute kick'));
    expect(screen.getByLabelText('Mute kick')).toBeChecked();
  });

  it("opens an instrument's notes in the piano roll from its name, and draws into the song", async () => {
    const player = await renderStudio();
    await fireEvent.press(screen.getByLabelText('lead, Pluck'));
    expect(screen.getByRole('tab', { name: 'Notes' })).toBeSelected();

    // The pluck's top row is C7 (96); tap E4 (64) on step 5.
    // At the tests' width the views go down a rail, beside the roll.
    const step = stepWidth(Dimensions.get('window').width - RAIL_WIDTH, 16);
    const point = { x: 4 * step + step / 2, y: (96 - 64) * ROLL_ROW_HEIGHT + 4 };
    const tap = createGestureController('roll-tap');
    await act(() => {
      tap.begin(point);
      tap.activate(point);
      tap.end(point);
    });
    await settle();
    expect(player.auditionNote).toHaveBeenCalledWith(expect.objectContaining({ midi: 64 }));

    await fireEvent.press(screen.getByRole('tab', { name: 'Beat' }));
    expect(screen.getByLabelText('lead, 2 notes in this pattern')).toBeOnTheScreen();
  });

  it('transposes the roll until a note would leave the instrument, and says so', async () => {
    await renderStudio();
    await fireEvent.press(screen.getByRole('tab', { name: 'Notes' }));
    await fireEvent.press(screen.getByRole('button', { name: /^Tools/ }));
    // C4 up three octaves is C7, the pluck's top note; a fourth would be past it.
    for (let octave = 0; octave < 4; octave++) {
      await fireEvent.press(screen.getByLabelText('An octave up'));
    }
    expect(screen.getByText('That goes past the range of Pluck.')).toBeOnTheScreen();
    expect(screen.getByLabelText('C7, step 1, 2 steps long')).toBeOnTheScreen();
  });

  it('leaves the patterns out of the mixer, which sets whole channels', async () => {
    await renderStudio();
    expect(screen.getByLabelText('Patterns')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('tab', { name: 'Mix' }));
    expect(screen.queryByLabelText('Patterns')).not.toBeOnTheScreen();
  });

  it('clears the roll once asked to', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await renderStudio();
    await fireEvent.press(screen.getByRole('tab', { name: 'Notes' }));
    await fireEvent.press(screen.getByRole('button', { name: /^Tools/ }));
    await fireEvent.press(screen.getByLabelText('Clear'));

    const buttons = alert.mock.calls[0]?.[2] ?? [];
    const clear = buttons.find((button) => button.text === 'Clear');
    await act(() => clear?.onPress?.());
    expect(screen.queryByLabelText(/^C4, /)).not.toBeOnTheScreen();
    expect(screen.getByLabelText('Clear')).toBeDisabled();
  });

  it('shows the code of the channel tapped under the beat, as it changes, and opens it', async () => {
    await renderStudio();
    await fireEvent.press(screen.getByLabelText('kick, step 5'));
    const strip = screen.getByRole('button', { name: /^kick in code: / });
    expect(strip).toHaveProp(
      'accessibilityLabel',
      'kick in code: var kick = song.Drum(Drums.Kick808, "x...x...........");',
    );
    await fireEvent.press(strip);
    expect(screen.getByRole('tab', { name: 'Code' })).toBeSelected();
  });

  it('undoes a tapped step', async () => {
    await renderStudio();
    await fireEvent.press(screen.getByLabelText('kick, step 5'));
    await settle();
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByLabelText('kick, step 5')).toHaveAccessibilityValue({ text: 'rest' });
    await fireEvent.press(screen.getByRole('button', { name: 'Redo' }));
    expect(screen.getByLabelText('kick, step 5')).toHaveAccessibilityValue({ text: 'hit' });
  });

  it('adds a pattern and shows it, and plays every pattern once in song mode', async () => {
    const player = await renderStudio();
    await fireEvent.press(screen.getByLabelText('Add a pattern'));
    expect(screen.getByRole('tab', { name: 'part, 1 bar' })).toBeSelected();
    expect(screen.getByLabelText('kick, step 1')).toHaveAccessibilityValue({ text: 'rest' });

    await openPlaySettings();
    await fireEvent.press(screen.getByRole('radio', { name: 'Play the song' }));
    await fireEvent.press(screen.getByLabelText('Play'));
    await settle();
    expect(player.play).toHaveBeenLastCalledWith(
      expect.objectContaining({
        mode: 'song',
        song: expect.objectContaining({ arrangement: ['main', 'part'] }),
      }),
    );
  });

  it("sets the pattern's length and builds the arrangement in the Song tab", async () => {
    await renderStudio();
    await fireEvent.press(screen.getByRole('tab', { name: 'Song' }));
    await fireEvent.press(screen.getByRole('radio', { name: '2 bars' }));
    expect(screen.getByRole('tab', { name: 'main, 2 bars' })).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Add main' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Add main' }));
    expect(screen.getByText('4 bars, 0:08')).toBeOnTheScreen();
    const [firstSlot] = screen.getAllByRole('button', { name: 'Take main out of the arrangement' });
    if (firstSlot === undefined) throw new Error('The arrangement should list main twice.');
    await fireEvent.press(firstSlot);
    expect(screen.getByText('2 bars, 0:04')).toBeOnTheScreen();
  });

  it('renames a pattern, refusing a name already taken', async () => {
    await renderStudio();
    await fireEvent.press(screen.getByRole('tab', { name: 'Song' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Rename' }));
    const field = screen.getByLabelText('Pattern name');

    await fireEvent.changeText(field, 'kick');
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByText('A pattern or a channel already has that name.')).toBeOnTheScreen();

    await fireEvent.changeText(field, 'verse');
    await fireEvent(field, 'submitEditing');
    expect(screen.getByRole('tab', { name: 'verse, 1 bar' })).toBeOnTheScreen();
  });

  it('deletes the pattern on screen, but never the last one', async () => {
    await renderStudio();
    await fireEvent.press(screen.getByLabelText('Add a pattern'));
    await fireEvent.press(screen.getByRole('tab', { name: 'Song' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.queryByRole('tab', { name: 'part, 1 bar' })).not.toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeDisabled();
  });

  it('adds a channel from the sound browser, plays it and says what it is called', async () => {
    const player = await renderStudio();
    await fireEvent.press(screen.getByRole('button', { name: 'Add channel' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Clap' }));
    await settle();

    expect(screen.getByText('Added Clap as "clap".')).toBeOnTheScreen();
    expect(screen.getByLabelText('clap, step 1')).toBeOnTheScreen();
    expect(player.audition).toHaveBeenCalledWith(
      expect.objectContaining({ channel: expect.objectContaining({ id: 'clap' }), velocity: 0.8 }),
    );
  });

  it('lets a sound be heard before it is added, without adding it', async () => {
    const player = await renderStudio();
    await fireEvent.press(screen.getByRole('button', { name: 'Add channel' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Hear Sub Bass' }));
    await settle();
    expect(player.auditionNote).toHaveBeenCalledTimes(4);
    expect(player.auditionNote).toHaveBeenCalledWith(
      expect.objectContaining({ channel: expect.objectContaining({ sound: 'sub' }), midi: 36 }),
    );
    expect(screen.getByTestId('sound-picker')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Hear Clap' }));
    await settle();
    expect(player.audition).toHaveBeenLastCalledWith(
      expect.objectContaining({ channel: expect.objectContaining({ sound: 'clap' }) }),
    );
  });

  it("opens an instrument's notes once it is added", async () => {
    await renderStudio();
    await fireEvent.press(screen.getByRole('button', { name: 'Add channel' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Sub Bass' }));
    expect(screen.getByRole('tab', { name: 'Notes' })).toBeSelected();
  });

  it('renames, resounds, mixes and deletes a channel from its settings', async () => {
    const player = await renderStudio();
    await fireEvent(screen.getByRole('button', { name: 'kick, 808 Kick' }), 'longPress');

    await fireEvent.press(screen.getByRole('button', { name: 'Rename' }));
    await fireEvent.changeText(screen.getByLabelText('Channel name'), 'boom');
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByRole('header', { name: 'boom' })).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Change the sound of boom' }));
    // A drum changes only to another drum, heard through the channel before it changes.
    expect(screen.queryByRole('button', { name: 'Grand Piano' })).not.toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Hear 909 Kick' }));
    await settle();
    expect(player.audition).toHaveBeenLastCalledWith(
      expect.objectContaining({
        channel: expect.objectContaining({ id: 'boom', sound: 'kick909' }),
      }),
    );
    await fireEvent.press(screen.getByRole('button', { name: '909 Kick' }));
    expect(screen.getByRole('button', { name: 'boom, 909 Kick' })).toBeOnTheScreen();

    const volume = screen.getByRole('adjustable', { name: 'Volume' });
    await fireEvent(volume, 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });
    expect(volume).toHaveAccessibilityValue({ text: '75%' });

    await fireEvent.press(screen.getByRole('button', { name: 'Hear boom' }));
    await settle();
    expect(player.audition).toHaveBeenLastCalledWith(
      expect.objectContaining({
        channel: expect.objectContaining({ id: 'boom', sound: 'kick909' }),
        velocity: 0.8,
      }),
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByText('Deleted boom. Undo brings it back.')).toBeOnTheScreen();
    expect(screen.queryByLabelText('boom, step 1')).not.toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByLabelText('boom, step 1')).toBeOnTheScreen();
  });

  it('mixes the channels and the master in the Mixer tab', async () => {
    await renderStudio();
    await fireEvent.press(screen.getByRole('tab', { name: 'Mix' }));

    await fireEvent.press(screen.getByRole('switch', { name: 'Mute kick' }));
    expect(screen.getByRole('switch', { name: 'Mute kick' })).toBeChecked();
    await fireEvent.press(screen.getByRole('switch', { name: 'Solo lead' }));
    expect(screen.getByRole('switch', { name: 'Solo lead' })).toBeChecked();
    // The rack shows the same mute.
    await fireEvent.press(screen.getByRole('tab', { name: 'Beat' }));
    expect(screen.getByRole('switch', { name: 'Mute kick' })).toBeChecked();
    await fireEvent.press(screen.getByRole('tab', { name: 'Mix' }));

    // Each slider says whose it is, among the other channels'.
    const kickVolume = screen.getByRole('adjustable', { name: 'kick Volume' });
    expect(screen.getByRole('adjustable', { name: 'lead Pan' })).toBeOnTheScreen();
    await fireEvent(kickVolume, 'accessibilityAction', {
      nativeEvent: { actionName: 'decrement' },
    });
    expect(kickVolume).toHaveAccessibilityValue({ text: '75%' });

    const reverb = screen.getByRole('adjustable', { name: 'Reverb return' });
    await fireEvent(reverb, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
    expect(reverb).toHaveAccessibilityValue({ text: '85%' });

    await fireEvent.press(screen.getByRole('button', { name: 'lead, Pluck' }));
    expect(screen.getByRole('header', { name: 'lead' })).toBeOnTheScreen();
  });

  it('shows the song as code, and an edit of the code changes the beat, undoing as one', async () => {
    await renderStudio();
    await fireEvent.press(screen.getByRole('tab', { name: 'Code' }));
    expect(screen.getByText(/song\.Drum\(/)).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Edit the code' }));
    const editor = screen.getByLabelText('Song code');

    await fireEvent.changeText(editor, writeSongCode(SONG).replace('Kick808', 'Kik808'));
    await fireEvent.press(screen.getByRole('button', { name: 'Done editing the code' }));
    // A mistake keeps the editor open, saying where it is.
    expect(screen.getByText(/^Line 6: /)).toBeOnTheScreen();
    expect(
      screen.getByRole('button', { name: 'Discard the code with the mistake' }),
    ).toBeOnTheScreen();

    const slower = writeSongCode(SONG).replace('bpm: 120', 'bpm: 90');
    await fireEvent.changeText(editor, slower.replace('"x...............', '"x...x...........'));
    await fireEvent.press(screen.getByRole('button', { name: 'Done editing the code' }));
    await fireEvent.press(screen.getByRole('tab', { name: 'Beat' }));
    expect(screen.getByLabelText('kick, step 5')).toHaveAccessibilityValue({ text: 'hit' });

    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByLabelText('kick, step 5')).toHaveAccessibilityValue({ text: 'rest' });
  });

  it('shows and edits the code in the language picked, and keeps the pick', async () => {
    const saved = memoryOnboardingStore(NEW_ONBOARDING);
    jest.spyOn(SongPlayer.prototype, 'play').mockResolvedValue('playing');
    await render(
      <GestureHandlerRootView>
        <PlayerProvider>
          <DraftProvider store={memoryDraftStore().store}>
            <LessonsProvider store={memoryLessonsStore().store}>
              <OnboardingProvider store={saved.store}>
                <Studio initialSong={SONG} onOpenSong={onOpenSong} />
              </OnboardingProvider>
            </LessonsProvider>
          </DraftProvider>
        </PlayerProvider>
      </GestureHandlerRootView>,
    );
    await settle();
    await fireEvent.press(screen.getByRole('tab', { name: 'Code' }));
    await fireEvent.press(screen.getByRole('radio', { name: 'Python' }));
    await settle();
    expect(saved.saved.at(-1)).toMatchObject({ language: 'python' });
    expect(screen.getByText(/song\.drum\(/)).toBeOnTheScreen();
    expect(screen.queryByText(/song\.Drum\(/)).not.toBeOnTheScreen();

    // The coach is asked about the line as C#, which it knows.
    await fireEvent(screen.getByLabelText(/^Line 1: /), 'longPress');
    expect(screen.getByTestId('coach')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: /close/i }));

    await fireEvent.press(screen.getByRole('button', { name: 'Edit the code' }));
    const python = fromCSharp(writeSongCode(SONG), 'python');
    await fireEvent.changeText(
      screen.getByLabelText('Song code'),
      python.replace('bpm=120', 'bpm=90'),
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Done editing the code' }));
    expect(screen.getByText(/bpm=90/)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Tempo, 90 BPM' })).toBeOnTheScreen();
  });

  it('offers six languages, and edits the song in Java and in C++', async () => {
    const saved = memoryOnboardingStore(NEW_ONBOARDING);
    await render(
      <GestureHandlerRootView>
        <PlayerProvider>
          <DraftProvider store={memoryDraftStore().store}>
            <LessonsProvider store={memoryLessonsStore().store}>
              <OnboardingProvider store={saved.store}>
                <Studio initialSong={SONG} onOpenSong={onOpenSong} />
              </OnboardingProvider>
            </LessonsProvider>
          </DraftProvider>
        </PlayerProvider>
      </GestureHandlerRootView>,
    );
    await settle();
    await fireEvent.press(screen.getByRole('tab', { name: 'Code' }));
    for (const label of ['C#', 'JavaScript', 'TypeScript', 'Python', 'Java', 'C++']) {
      expect(screen.getByRole('radio', { name: label })).toBeOnTheScreen();
    }

    const edits = [
      { label: 'Java', language: 'java', bpm: 120, from: '.bpm(120)', to: '.bpm(90)', tempo: 90 },
      { label: 'C++', language: 'cpp', bpm: 90, from: '.bpm = 90', to: '.bpm = 100', tempo: 100 },
    ] as const;
    for (const { label, language, bpm, from, to, tempo } of edits) {
      await fireEvent.press(screen.getByRole('radio', { name: label }));
      await settle();
      expect(saved.saved.at(-1)).toMatchObject({ language });
      expect(
        screen.getByText(new RegExp(from.replace(/[.()]/g, String.raw`\$&`))),
      ).toBeOnTheScreen();
      await fireEvent.press(screen.getByRole('button', { name: 'Edit the code' }));
      const code = fromCSharp(writeSongCode({ ...SONG, bpm }), language);
      await fireEvent.changeText(screen.getByLabelText('Song code'), code.replace(from, to));
      await fireEvent.press(screen.getByRole('button', { name: 'Done editing the code' }));
      expect(screen.getByRole('button', { name: `Tempo, ${tempo} BPM` })).toBeOnTheScreen();
    }
  });

  it('gives the open code editor the song anew after an undo made outside it', async () => {
    await renderStudio();
    await fireEvent.press(screen.getByLabelText('kick, step 5'));
    await settle();
    await fireEvent.press(screen.getByRole('tab', { name: 'Code' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Edit the code' }));
    expect(screen.getAllByText(/"x\.\.\.x\.{11}"/).length).toBeGreaterThan(0);

    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.queryAllByText(/"x\.\.\.x\.{11}"/)).toHaveLength(0);
    expect(screen.getAllByText(/"x\.{15}"/).length).toBeGreaterThan(0);
  });

  it('keeps a change to the comments only, without an undo step that changes nothing', async () => {
    await renderStudio();
    await fireEvent.press(screen.getByRole('tab', { name: 'Code' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Edit the code' }));
    await fireEvent.changeText(
      screen.getByLabelText('Song code'),
      `// mine\n${writeSongCode(SONG)}`,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Done editing the code' }));

    expect(screen.getByText('// mine')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
  });

  it('steps through the pattern, lighting the step and playing it with the metronome', async () => {
    const player = await renderStudio();
    await openPlaySettings();
    await fireEvent.press(screen.getByRole('switch', { name: 'Metronome' }));
    await fireEvent.press(screen.getByRole('button', { name: 'One step forward' }));
    await settle();
    expect(player.playStep).toHaveBeenLastCalledWith(
      expect.objectContaining({ step: 0, isMetronomeOn: true }),
    );
    // The step is lit on every channel.
    expect(screen.getAllByTestId('playhead')).toHaveLength(SONG.channels.length);
  });

  it('records a tapped drum on the step sounding while the song plays', async () => {
    const player = await renderStudio();
    player.recordingStep.mockReturnValue({ patternName: SONG.patterns[0].name, step: 6 });
    await fireEvent.press(screen.getByRole('switch', { name: 'Record' }));
    await fireEvent.press(screen.getByLabelText('Play'));
    await settle();
    await fireEvent.press(screen.getByLabelText('kick, 808 Kick'));
    expect(screen.getByLabelText('kick, step 7')).toHaveAccessibilityValue({ text: 'hit' });
  });

  it("copies a channel's bar 1 into every bar from its settings", async () => {
    await renderStudio();
    await fireEvent.press(screen.getByLabelText('kick, step 5'));
    await fireEvent.press(screen.getByRole('tab', { name: 'Song' }));
    await fireEvent.press(screen.getByRole('radio', { name: '2 bars' }));
    await fireEvent.press(screen.getByRole('tab', { name: 'Beat' }));
    await fireEvent(screen.getByRole('button', { name: 'kick, 808 Kick' }), 'longPress');
    await fireEvent.press(
      screen.getByRole('button', { name: 'Copy bar 1 of kick into every bar' }),
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
    await fireEvent.press(screen.getByRole('radio', { name: 'Bar 2' }));
    expect(screen.getByLabelText('kick, step 21')).toHaveAccessibilityValue({ text: 'hit' });
  });

  it('copies a link and the code, and shares the beat as MIDI, from the Song tab', async () => {
    await renderStudio();
    await fireEvent.press(screen.getByRole('tab', { name: 'Song' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Copy a link to the beat' }));
    await settle();
    expect(jest.mocked(copyText).mock.lastCall?.[0]).toMatch(
      /^https:\/\/pstoyanov\.net\/studio\/beats\/#b=u/,
    );
    expect(screen.getByText('Link copied. The whole beat is inside the link.')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Share as MIDI' }));
    await settle();
    expect(jest.mocked(shareFile).mock.lastCall?.[0]).toMatchObject({ name: 'petarbyte-beat.mid' });

    await fireEvent.press(screen.getByRole('tab', { name: 'Code' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Copy the code' }));
    await settle();
    expect(copyText).toHaveBeenLastCalledWith(writeSongCode(SONG));
  });

  it('asks the coach, which answers and carries out its buttons', async () => {
    await renderStudio();
    await openCoach();
    expect(screen.getByText('Hi, I am the coach.')).toBeOnTheScreen();

    await fireEvent.changeText(screen.getByLabelText('Your question'), 'What is BPM?');
    await fireEvent.press(screen.getByRole('button', { name: 'Ask' }));
    expect(screen.getByText('Tempo (BPM)')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Set 90 BPM' }));
    expect(screen.getByRole('button', { name: 'Tempo, 90 BPM' })).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'What is sidechain?' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Show me the mixer' }));
    expect(screen.queryByTestId('coach')).not.toBeOnTheScreen();
    expect(screen.getByRole('tab', { name: 'Mix' })).toBeSelected();
  });

  it('opens a song the coach is asked for, stepping aside, and keeps its chat', async () => {
    await renderStudio();
    await openCoach();
    await fireEvent.changeText(screen.getByLabelText('Your question'), 'open warehouse');
    await fireEvent(screen.getByLabelText('Your question'), 'submitEditing');
    expect(onOpenSong).toHaveBeenCalledWith('warehouse');
    expect(screen.queryByTestId('coach')).not.toBeOnTheScreen();

    await openCoach();
    expect(screen.getByText('open warehouse')).toBeOnTheScreen();
    expect(screen.getAllByText('Hi, I am the coach.')).toHaveLength(1);
  });

  it('takes a lesson from the coach, step by step, until it is done', async () => {
    await renderStudio();
    await openCoach();
    await fireEvent.press(screen.getByRole('radio', { name: 'Lessons' }));
    expect(screen.getByText('0 of 9 done')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: /^Lesson 1: The pulse/ }));

    expect(screen.queryByTestId('coach')).not.toBeOnTheScreen();
    expect(screen.getByText('Lesson 1 of 9, step 1 of 3')).toBeOnTheScreen();
    expect(screen.getByLabelText('kick, step 1')).toHaveAccessibilityValue({ text: 'rest' });

    await fireEvent.press(screen.getByLabelText('kick, step 1'));
    await fireEvent.press(screen.getByRole('button', { name: 'Do it for me' }));
    expect(screen.getByText('✓ Nice. Lesson 1 of 9, step 2 of 3')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Play' }));
    await settle();
    expect(screen.getByText('✓ Nice. Lesson 1 of 9, step 3 of 3')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Do it for me' }));
    expect(screen.getByText('✓ Lesson 1 done: The pulse.')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Next lesson' }));
    expect(screen.getByText('Lesson 2 of 9, step 1 of 3')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Stop the lesson' }));
    expect(screen.queryByText(/^Lesson 2 of 9/)).not.toBeOnTheScreen();
  });

  it('has Floppy offer the first lesson once the studio is quiet, but not while typing', async () => {
    jest.useFakeTimers();
    try {
      const keyboard = jest.spyOn(Keyboard, 'isVisible').mockReturnValue(true);
      await renderStudio();
      await act(() => jest.advanceTimersByTime(10_000));
      expect(screen.queryByRole('button', { name: 'Show me' })).not.toBeOnTheScreen();
      await screen.unmount();

      keyboard.mockReturnValue(false);
      await renderStudio();
      await act(() => jest.advanceTimersByTime(10_000));
      expect(screen.getByRole('button', { name: 'Show me' })).toBeOnTheScreen();
    } finally {
      jest.useRealTimers();
    }
  });

  it('asks Floppy, who opens the coach or starts a lesson', async () => {
    await renderStudio();
    await fireEvent.press(screen.getByRole('button', { name: 'Help' }));
    expect(screen.getByText('What shall we do?', { exact: false })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Ask a question' }));
    expect(screen.getByTestId('coach')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Close the coach' }));

    await fireEvent.press(screen.getByRole('button', { name: 'Help' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Write it in code' }));
    expect(screen.getByText('Lesson 8 of 9, step 1 of 2')).toBeOnTheScreen();
    // During a lesson Floppy steps aside, and Help goes straight to the coach.
    await fireEvent.press(screen.getByRole('button', { name: 'Help' }));
    expect(screen.queryByText('What shall we do?', { exact: false })).not.toBeOnTheScreen();
    expect(screen.getByTestId('coach')).toBeOnTheScreen();
  });

  it('has the coach explain a line of the code on a long press', async () => {
    await renderStudio();
    await fireEvent.press(screen.getByRole('tab', { name: 'Code' }));
    await fireEvent(screen.getByLabelText(/^Line 1: /), 'longPress');
    expect(screen.getByTestId('coach')).toBeOnTheScreen();
    expect(screen.getByText('Line 1')).toBeOnTheScreen();
  });
});
