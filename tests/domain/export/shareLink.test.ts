import { describe, expect, it } from '@jest/globals';

import { base64Url, shareLink } from '@/domain/export/shareLink';

const urlSafe = (bytes: Uint8Array) =>
  Buffer.from(bytes).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

describe('base64Url', () => {
  it('writes bytes as the web studio does: URL-safe, without padding', () => {
    for (const text of ['', 'f', 'fo', 'foo', 'foob', 'fooba', 'foobar', '>>>???', 'C♯ minor ✓']) {
      const bytes = new TextEncoder().encode(text);
      expect(base64Url(bytes)).toBe(urlSafe(bytes));
    }
  });
});

describe('shareLink', () => {
  it('links to the web studio with the code in the link, in the form it reads uncompressed', () => {
    const code = 'var song = new Song(bpm: 120);\nsong.Play();\n';
    const link = shareLink(code);
    expect(link.startsWith('https://pstoyanov.net/studio/beats/#b=u')).toBe(true);
    const encoded = link.slice(link.indexOf('#b=u') + 4);
    expect(Buffer.from(encoded, 'base64url').toString('utf8')).toBe(code);
  });
});
