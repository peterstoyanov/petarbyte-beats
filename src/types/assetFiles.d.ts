/** An audio file bundled with the app: Metro gives it an asset id, which the decoder resolves. */
declare module '*.mp3' {
  const asset: number;
  export default asset;
}

declare module '*.wav' {
  const asset: number;
  export default asset;
}

/** A font file bundled with the app, loaded by expo-font when a screen first needs it. */
declare module '*.otf' {
  const asset: number;
  export default asset;
}
