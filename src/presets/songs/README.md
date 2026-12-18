# Built-in songs

The C# code of the 27 songs built into the
[web studio](https://pstoyanov.net/studio/beats/), exported with the web studio's own code
generator; of two arrangements of public-domain themes for the orchestra, which only the app has;
and of six starting points made for the app, one style for each sound no other song plays. The app imports each file as text and lists it in [`catalog.ts`](../catalog.ts).

They are also golden files: reading each one with `parseSongCode` and writing it back with
`writeSongCode` must give the exact same text, character for character. That proves the app reads
and writes songs the same way the web studio does.

The other 104 songs in the list are not files: the composer writes them from the recipes in
[`composedSongs.ts`](../composedSongs.ts).

See [LICENSE.md](./LICENSE.md) for the license of each song.
