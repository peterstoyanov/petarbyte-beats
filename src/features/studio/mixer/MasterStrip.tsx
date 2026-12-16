import { memo, useCallback, type FC } from 'react';
import { StyleSheet, View } from 'react-native';

import type { MasterSetting } from '@/domain/editing/channelSettingsEdits';
import type { Master } from '@/domain/song/types';
import { MASTER_CONTROLS, type MasterControl } from '@/features/studio/channel/channelControls';
import { ValueSlider } from '@/features/studio/channel/ValueSlider';
import { spacing } from '@/theme/spacing';
import type { Theme } from '@/theme/theme';
import { themedStyles, useTheme } from '@/theme/ThemeProvider';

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
    const styles = useStyles();
    const { colors } = useTheme();
    return (
      <View style={styles.strip}>
        <LevelMeter readLevel={masterLevel} isActive={isPlaying} color={colors.accentThird} />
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
  const { colors } = useTheme();
  return (
    <ValueSlider control={control} value={value} color={colors.accentThird} onChange={onChange} />
  );
});
MasterSlider.displayName = 'MasterSlider';

const useStyles = themedStyles(({ surfaces }: Theme) =>
  StyleSheet.create({
    strip: {
      gap: spacing.sm,
      padding: spacing.md,
      ...surfaces.panel,
    },
  }),
);
