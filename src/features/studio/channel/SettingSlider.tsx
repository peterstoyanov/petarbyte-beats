import { memo, useCallback, type FC } from 'react';
import type { ColorValue } from 'react-native';

import type { ChannelId } from '@/domain/song/ids';
import { useMessages } from '@/features/language/LanguageProvider';
import type { ChannelSettingChange } from '@/features/studio/useChannelEdits';

import type { ChannelControl } from './channelControls';
import { CHANNEL_MESSAGES } from './channelMessages';
import { ValueSlider } from './ValueSlider';

type SettingSliderProps = {
  readonly channelId: ChannelId;
  readonly control: ChannelControl;
  readonly value: number;
  readonly color: ColorValue;
  /** Says the channel's name with the setting's, for a slider shown among other channels'. */
  readonly isNamed?: boolean;
  readonly onSetting: (change: ChannelSettingChange, gesture: number) => void;
};

/** A slider for one of a channel's settings; it keeps its callback while the song changes. */
export const SettingSlider: FC<SettingSliderProps> = memo(
  ({ channelId, control, value, color, isNamed = false, onSetting }) => {
    const { setting } = control;
    const words = useMessages(CHANNEL_MESSAGES);
    const onChange = useCallback(
      (next: number, gesture: number) => onSetting({ channelId, setting, value: next }, gesture),
      [channelId, setting, onSetting],
    );
    return (
      <ValueSlider
        control={control}
        {...(isNamed && { spokenLabel: `${channelId} ${words.controls[control.label]}` })}
        value={value}
        color={color}
        onChange={onChange}
      />
    );
  },
);
SettingSlider.displayName = 'SettingSlider';
