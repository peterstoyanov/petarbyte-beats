import { parseRecordingName } from '@/domain/song/ids';

import { fail, type StatementReader } from './context';
import { findChannel } from './draft';

/**
 * The setting a channel plays a sound of your own by: a drum a recording, as in
 * low.Recording = "low-1"; an instrument one brought in, as in keys.Recording = "warm-strings";
 */
export const RECORDING_SETTING = 'Recording';

/**
 * A channel that plays a sound of your own, kept on the phone: low.Recording = "low-1"; The web
 * studio has no such setting, so the app leaves it out of the links it shares.
 */
export const RECORDING_ASSIGNMENT: StatementReader = {
  pattern: new RegExp(String.raw`^([A-Za-z_]\w*)\.${RECORDING_SETTING}\s*=\s*"([^"]*)"\s*;$`),
  read: (match, context) => {
    const [, channelName = '', nameText = ''] = match;
    const channel = findChannel(context.draft, channelName);
    if (channel === undefined) fail(context, `There is no channel called "${channelName}".`);

    const name = parseRecordingName(nameText);
    if (name === undefined) {
      fail(
        context,
        'A sound of your own is named in lowercase letters, digits and hyphens, as "low-1".',
      );
    }
    channel.recording = name;
    return undefined;
  },
};
