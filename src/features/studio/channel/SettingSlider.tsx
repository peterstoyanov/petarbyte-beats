import { memo, useCallback, type FC } from 'react';
import type { ColorValue } from 'react-native';

import type { ChannelId } from '@/domain/song/ids';

import type { ChannelSettingChange } from '../useChannelEdits';
import type { ChannelControl } from './channelControls';
import { ValueSlider } from './ValueSlider';

type SettingSliderProps = {
  readonly channelId: ChannelId;
  readonly control: ChannelControl;
  readonly value: number;
  readonly color: ColorValue;
  readonly onSetting: (change: ChannelSettingChange, gesture: number) => void;
};

/** A slider for one of a channel's settings; it keeps its callback while the song changes. */
export const SettingSlider: FC<SettingSliderProps> = memo(
  ({ channelId, control, value, color, onSetting }) => {
    const { setting } = control;
    const onChange = useCallback(
      (next: number, gesture: number) => onSetting({ channelId, setting, value: next }, gesture),
      [channelId, setting, onSetting],
    );
    return <ValueSlider control={control} value={value} color={color} onChange={onChange} />;
  },
);
SettingSlider.displayName = 'SettingSlider';
