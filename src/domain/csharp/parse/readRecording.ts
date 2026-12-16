import { parseRecordingName } from '@/domain/song/ids';

import { fail, type StatementReader } from './context';
import { findChannel } from './draft';

/** The setting a drum plays a recording by, as in low.Recording = "low-1"; */
export const RECORDING_SETTING = 'Recording';

/**
 * A drum that plays a sound recorded on the phone: low.Recording = "low-1"; The web studio has no
 * such setting, so the app leaves it out of the links it shares.
 */
export const RECORDING_ASSIGNMENT: StatementReader = {
  pattern: new RegExp(String.raw`^([A-Za-z_]\w*)\.${RECORDING_SETTING}\s*=\s*"([^"]*)"\s*;$`),
  read: (match, context) => {
    const [, channelName = '', nameText = ''] = match;
    const channel = findChannel(context.draft, channelName);
    if (channel === undefined) fail(context, `There is no channel called "${channelName}".`);
    if (channel.kind !== 'drum') fail(context, 'Only a drum plays a recording.');

    const name = parseRecordingName(nameText);
    if (name === undefined) {
      fail(context, 'A recording is named in lowercase letters, digits and hyphens, as "low-1".');
    }
    channel.recording = name;
    return undefined;
  },
};
