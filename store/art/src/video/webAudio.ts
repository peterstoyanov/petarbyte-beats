/**
 * The browser's Web Audio, standing in for react-native-audio-api when the film is bundled. The app
 * renders a song offline through the same Web Audio API, so in the browser it renders the song the
 * phone plays, through its own drums, instruments and mixing desk. Of that library only the offline
 * context is made, and its one difference kept: it decodes a sound from where it is served.
 */
// The app's code makes this context with `new`, so it is a class, as Web Audio's own is.
export class OfflineAudioContext extends globalThis.OfflineAudioContext {
  override async decodeAudioData(sound: ArrayBuffer | string): Promise<AudioBuffer> {
    if (typeof sound !== 'string') return super.decodeAudioData(sound);
    const response = await fetch(sound);
    if (!response.ok) throw new Error(`The sound ${sound} did not load: ${response.status}.`);
    return super.decodeAudioData(await response.arrayBuffer());
  }
}
