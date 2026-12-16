type Brand<Value, Name extends string> = Value & { readonly __brand: Name };

/** A channel's name in the code, such as "kick". Unique within a song. */
export type ChannelId = Brand<string, 'ChannelId'>;

/** A pattern's name in the code, such as "intro". Unique within a song. */
export type PatternName = Brand<string, 'PatternName'>;

/** Channels and patterns are variables in the C# code, so their names follow its rules. */
const CODE_NAME_PATTERN = /^[A-Za-z_]\w*$/;

export const isCodeName = (text: string): boolean => CODE_NAME_PATTERN.test(text);

/** A channel id from text, or undefined if the text is not a valid name in the code. */
export const parseChannelId = (text: string): ChannelId | undefined =>
  isCodeName(text) ? (text as ChannelId) : undefined;

/** A pattern name from text, or undefined if the text is not a valid name in the code. */
export const parsePatternName = (text: string): PatternName | undefined =>
  isCodeName(text) ? (text as PatternName) : undefined;

/** Like parseChannelId, for names written in the source code, where an invalid one is a bug. */
export const requireChannelId = (text: string): ChannelId => {
  const id = parseChannelId(text);
  if (id === undefined) throw new RangeError(`"${text}" is not a valid channel name.`);
  return id;
};

/** Like parsePatternName, for names written in the source code, where an invalid one is a bug. */
export const requirePatternName = (text: string): PatternName => {
  const name = parsePatternName(text);
  if (name === undefined) throw new RangeError(`"${text}" is not a valid pattern name.`);
  return name;
};

/**
 * The name of a sound recorded on the phone, such as "low-1", by which a drum channel plays it.
 * It is also the recording's file name, so it keeps to lowercase letters, digits and hyphens.
 */
export type RecordingName = Brand<string, 'RecordingName'>;

const RECORDING_NAME_PATTERN = /^[a-z][a-z0-9-]{0,31}$/;

/** A recording name from text, or undefined if the text cannot name a recording. */
export const parseRecordingName = (text: string): RecordingName | undefined =>
  RECORDING_NAME_PATTERN.test(text) ? (text as RecordingName) : undefined;

/** Like parseRecordingName, for names written in the source code, where an invalid one is a bug. */
export const requireRecordingName = (text: string): RecordingName => {
  const name = parseRecordingName(text);
  if (name === undefined) throw new RangeError(`"${text}" is not a valid recording name.`);
  return name;
};
