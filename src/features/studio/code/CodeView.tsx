import { memo, useMemo, type FC } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import type { ChannelId } from '@/domain/song/ids';
import type { Channel } from '@/domain/song/types';
import { CODE_COLORS } from '@/theme/codeColors';
import { soundColor } from '@/theme/soundColors';
import { radius, spacing } from '@/theme/spacing';

import type { PlayingStep } from '../useStudioPlayback';
import { CodeLine } from './CodeLine';
import { lineLight } from './lineLight';
import type { SongCode } from './useSongCode';

type CodeViewProps = {
  readonly code: SongCode;
  readonly channels: readonly Channel[];
  readonly playhead: PlayingStep | undefined;
};

/**
 * The song as C# code, colored, with the lines of the pattern playing lit as they sound, as the
 * web studio's code plays along. Long lines scroll sideways.
 */
export const CodeView: FC<CodeViewProps> = memo(({ code, channels, playhead }) => {
  const colorOf = useMemo(
    () => new Map<ChannelId, string>(channels.map(({ id, sound }) => [id, soundColor(sound)])),
    [channels],
  );
  const textLines = useMemo(() => code.text.split('\n'), [code.text]);

  return (
    <ScrollView
      testID="code-view"
      style={styles.surface}
      contentContainerStyle={styles.content}
      accessibilityLabel="The song as C# code"
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View>
          {textLines.map((text, index) => {
            const light = lineLight(code.lines[index], text, playhead);
            const noteColor = light?.kind === 'note' ? colorOf.get(light.channel) : undefined;
            return <CodeLine key={index} text={text} light={light} noteColor={noteColor} />;
          })}
        </View>
      </ScrollView>
    </ScrollView>
  );
});
CodeView.displayName = 'CodeView';

const styles = StyleSheet.create({
  surface: {
    flex: 1,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    backgroundColor: CODE_COLORS.background,
  },
  content: {
    padding: spacing.md,
  },
});
