// PetarByte Beats: this beat, written as C# code.
// Draw on the grid or edit this code: they stay in sync.
var song = new Song(bpm: 128, bars: 2, swing: 0, key: "D minor");

// Drums: one character per step. x = hit, X = loud hit, . = rest, | = new bar
var kick   = song.Drum(Drums.LofiKick, "x..x....x..x....|x..x....x..x....");
var claves = song.Drum(Drums.Claves,   "x..x..x...x..x..|x..x..x...x..x..");
var shaker = song.Drum(Drums.Shaker,   "XxxxXxxxXxxxXxxx|XxxxXxxxXxxxXxxx");
kick.Volume = 0.6;
claves.Volume = 0.5;
shaker.Volume = 0.25;

// Instruments: Play(step, length in steps, notes). Notes in one string make a chord.
var guitar = song.Instrument(Instruments.NylonGuitar);
guitar.Volume = 0.6;
guitar.Reverb = 0.15;
guitar.Play(0, 2, "D3 F3 A3 C4");
guitar.Play(3, 2, "D3 F3 A3 C4");
guitar.Play(6, 2, "D3 F3 A3 C4");
guitar.Play(10, 2, "D3 F3 A3 C4");
guitar.Play(12, 3, "D3 F3 A3 C4");
// bar 2
guitar.Play(16, 2, "E3 G3 A#3 D4");
guitar.Play(19, 2, "E3 G3 A#3 D4");
guitar.Play(22, 2, "E3 G3 A#3 D4");
guitar.Play(24, 2, "C#3 E3 G3 A3");
guitar.Play(27, 2, "C#3 E3 G3 A3");
guitar.Play(30, 2, "C#3 E3 G3 A3");

// Upright Bass
var bass = song.Instrument(Instruments.UprightBass);
bass.Play(0, 3, "D2");
bass.Play(3, 5, "A1");
bass.Play(8, 3, "D2");
bass.Play(11, 5, "A1");
// bar 2
bass.Play(16, 3, "E2");
bass.Play(19, 5, "A#1");
bass.Play(24, 3, "A1");
bass.Play(27, 5, "E2");

// Flute
var flute = song.Instrument(Instruments.Flute);
flute.Volume = 0.5;
flute.Reverb = 0.3;
flute.Play(2, 4, "A4");
flute.Play(6, 2, "F4");
flute.Play(8, 2, "E4");
flute.Play(10, 6, "D4");
// bar 2
flute.Play(18, 2, "E4");
flute.Play(20, 2, "G4");
flute.Play(22, 2, "A#4");
flute.Play(24, 6, "A4");
flute.Play(30, 2, "E4");

song.Play();
