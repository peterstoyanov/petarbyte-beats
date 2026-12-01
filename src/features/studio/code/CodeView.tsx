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
import type { SongCode } from '@/domain/csharp/parseSongCode';

type CodeViewProps = {
  readonly code: SongCode;
  readonly channels: readonly Channel[];
  readonly playhead: PlayingStep | undefined;
  /** A long press on a line asks what it does, with the line and its number from 1. */
  readonly onExplainLine: (line: string, lineNumber: number) => void;
};

/**
 * The song as C# code, colored, with the lines of the pattern playing lit as they sound, as the
 * web studio's code plays along. Long lines scroll sideways; a long press on a line explains it.
 */
export const CodeView: FC<CodeViewProps> = memo(({ code, channels, playhead, onExplainLine }) => {
  const colorOf = useMemo(
    () => new Map<ChannelId, string>(channels.map(({ id, sound }) => [id, soundColor(sound)])),
    [channels],
  );
  const textLines = useMemo(() => code.text.split('\n'), [code.text]);

  return (
    <ScrollView testID="code-view" style={styles.surface} contentContainerStyle={styles.content}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View>
          {textLines.map((text, index) => {
            const light = lineLight(code.lines[index], text, playhead);
            const noteColor = light?.kind === 'note' ? colorOf.get(light.channel) : undefined;
            return (
              <CodeLine
                key={index}
                lineNumber={index + 1}
                text={text}
                light={light}
                noteColor={noteColor}
                onExplain={onExplainLine}
              />
            );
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
