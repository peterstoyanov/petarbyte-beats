import { memo, useCallback, type FC } from 'react';
import { StyleSheet, View } from 'react-native';

import type { MasterSetting } from '@/domain/editing/channelSettingsEdits';
import type { Master } from '@/domain/song/types';
import { colors } from '@/theme/colors';
import { MASTER_COLOR } from '@/theme/soundColors';
import { radius, spacing } from '@/theme/spacing';

import { MASTER_CONTROLS, type MasterControl } from '../channel/channelControls';
import { ValueSlider } from '../channel/ValueSlider';
import { LevelMeter } from './LevelMeter';

type MasterStripProps = {
  readonly master: Master;
  readonly isPlaying: boolean;
  readonly masterLevel: () => number;
  readonly onMasterValue: (setting: MasterSetting, value: number, gesture: number) => void;
};

/** The end of the mixer: the whole song's level, its volume, and the reverb and delay returns. */
export const MasterStrip: FC<MasterStripProps> = memo(
  ({ master, isPlaying, masterLevel, onMasterValue }) => {
    return (
      <View style={styles.strip}>
        <LevelMeter readLevel={masterLevel} isActive={isPlaying} color={MASTER_COLOR} />
        {MASTER_CONTROLS.map((control) => (
          <MasterSlider
            key={control.setting}
            control={control}
            value={master[control.setting]}
            onMasterValue={onMasterValue}
          />
        ))}
      </View>
    );
  },
);
MasterStrip.displayName = 'MasterStrip';

type MasterSliderProps = {
  readonly control: MasterControl;
  readonly value: number;
  readonly onMasterValue: MasterStripProps['onMasterValue'];
};

const MasterSlider: FC<MasterSliderProps> = memo(({ control, value, onMasterValue }) => {
  const { setting } = control;
  const onChange = useCallback(
    (next: number, gesture: number) => onMasterValue(setting, next, gesture),
    [setting, onMasterValue],
  );
  return <ValueSlider control={control} value={value} color={MASTER_COLOR} onChange={onChange} />;
});
MasterSlider.displayName = 'MasterSlider';

const styles = StyleSheet.create({
  strip: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    backgroundColor: colors.row,
  },
});
