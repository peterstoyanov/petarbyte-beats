import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import { openURL } from 'expo-linking';

import type { CoachCommand } from '@/domain/coach/coachCommands';
import { useCoachCommands, type CoachReach } from '@/features/studio/coach/useCoachCommands';

jest.mock('expo-linking', () => ({ openURL: jest.fn(() => Promise.resolve(true)) }));

const reachWith = (isPlaying: boolean) => ({
  isPlaying,
  togglePlay: jest.fn<CoachReach['togglePlay']>(),
  stepBy: jest.fn<CoachReach['stepBy']>(),
  setTempo: jest.fn<CoachReach['setTempo']>(),
  setSwing: jest.fn<CoachReach['setSwing']>(),
  addChannel: jest.fn<CoachReach['addChannel']>(),
  openSong: jest.fn<CoachReach['openSong']>(),
  showView: jest.fn<CoachReach['showView']>(),
  hearChords: jest.fn<CoachReach['hearChords']>(),
});

const runAll = async (isPlaying: boolean, commands: readonly CoachCommand[]) => {
  const reach = reachWith(isPlaying);
  const { result } = await renderHook(() => useCoachCommands(reach));
  for (const command of commands) result.current(command);
  return reach;
};

afterEach(() => {
  jest.clearAllMocks();
});

describe('useCoachCommands', () => {
  it('plays only when stopped, and stops only when playing', async () => {
    expect(
      (await runAll(false, [{ kind: 'play' }, { kind: 'stop' }])).togglePlay,
    ).toHaveBeenCalledTimes(1);
    expect(
      (await runAll(true, [{ kind: 'play' }, { kind: 'stop' }])).togglePlay,
    ).toHaveBeenCalledTimes(1);
  });

  it("carries out each command with the studio's own action", async () => {
    const reach = await runAll(false, [
      { kind: 'stepForward' },
      { kind: 'setTempo', bpm: 90 },
      { kind: 'setSwing', swing: 30 },
      { kind: 'addChannel', sound: 'clap' },
      { kind: 'openSong', presetId: 'warehouse' },
      { kind: 'show', place: 'mixer' },
      { kind: 'hear', chords: [[60, 64]], gapSeconds: 0.5 },
      { kind: 'openLink', url: 'https://pstoyanov.net' },
    ]);
    expect(reach.stepBy).toHaveBeenCalledWith(1);
    expect(reach.setTempo).toHaveBeenCalledWith(90);
    expect(reach.setSwing).toHaveBeenCalledWith(30);
    expect(reach.addChannel).toHaveBeenCalledWith('clap');
    expect(reach.openSong).toHaveBeenCalledWith('warehouse');
    expect(reach.showView).toHaveBeenCalledWith('mixer');
    expect(reach.hearChords).toHaveBeenCalledWith([[60, 64]], 0.5);
    expect(openURL).toHaveBeenCalledWith('https://pstoyanov.net');
  });
});
