/** The web studio's address, where a shared beat opens. */
const STUDIO_URL = 'https://pstoyanov.net/studio/beats/';
/** The web studio reads a beat after "b=": "u" and the code's bytes in URL-safe base64. */
const UNCOMPRESSED = 'u';
const BASE64_URL_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const BITS_PER_CHARACTER = 6;
const BITS_PER_BYTE = 8;

/**
 * A link to the web studio that opens this beat, as its Share link does. The whole beat is in
 * the link, so it never goes to a server. The web compresses the code first; a phone has no
 * compressor at hand, so this writes the uncompressed form, which the web reads as well.
 */
export const shareLink = (code: string): string =>
  `${STUDIO_URL}#b=${UNCOMPRESSED}${base64Url(new TextEncoder().encode(code))}`;

/** Bytes in URL-safe base64 without padding, as the web studio writes them. */
export const base64Url = (bytes: Uint8Array): string => {
  let text = '';
  let buffer = 0;
  let bits = 0;
  for (const byte of bytes) {
    buffer = (buffer << BITS_PER_BYTE) | byte;
    bits += BITS_PER_BYTE;
    while (bits >= BITS_PER_CHARACTER) {
      bits -= BITS_PER_CHARACTER;
      text += BASE64_URL_ALPHABET.charAt((buffer >> bits) & 0x3f);
    }
    buffer &= (1 << bits) - 1;
  }
  if (bits > 0) text += BASE64_URL_ALPHABET.charAt((buffer << (BITS_PER_CHARACTER - bits)) & 0x3f);
  return text;
};
