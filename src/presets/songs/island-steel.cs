// PetarByte Beats: this beat, written as C# code.
// Draw on the grid or edit this code: they stay in sync.
var song = new Song(bpm: 110, bars: 2, swing: 0, key: "F major");

// Drums: one character per step. x = hit, X = loud hit, . = rest, | = new bar
var kick  = song.Drum(Drums.Kick909,    "x...x...x...x...|x...x...x...x...");
var bongo = song.Drum(Drums.Bongo,      "..x.x..x..x.x..x|..x.x..x..x.x..x");
var tamb  = song.Drum(Drums.Tambourine, "....x.......x...|....x.......x.x.");
var block = song.Drum(Drums.WoodBlock,  "..x...x...x...x.|..x...x...x...x.");
kick.Volume = 0.75;
bongo.Volume = 0.55;
tamb.Volume = 0.45;
block.Volume = 0.35;

// Instruments: Play(step, length in steps, notes). Notes in one string make a chord.
var steel = song.Instrument(Instruments.SteelDrum);
steel.Volume = 0.6;
steel.Reverb = 0.25;
steel.Play(0, 3, "A4");
steel.Play(3, 3, "C5");
steel.Play(6, 2, "A4");
steel.Play(8, 2, "G4");
steel.Play(10, 4, "F4");
steel.Play(14, 2, "G4");
// bar 2
steel.Play(16, 3, "A#4");
steel.Play(19, 3, "A4");
steel.Play(22, 2, "G4");
steel.Play(24, 3, "E4");
steel.Play(27, 3, "G4");
steel.Play(30, 2, "C5");

// Marimba
var marimba = song.Instrument(Instruments.Marimba);
marimba.Volume = 0.55;
marimba.Play(0, 2, "F3");
marimba.Play(2, 2, "C4");
marimba.Play(4, 2, "A4");
marimba.Play(6, 2, "C4");
marimba.Play(8, 2, "F3");
marimba.Play(10, 2, "C4");
marimba.Play(12, 2, "A4");
marimba.Play(14, 2, "C4");
// bar 2
marimba.Play(16, 2, "A#2");
marimba.Play(18, 2, "F3");
marimba.Play(20, 2, "D4");
marimba.Play(22, 2, "F3");
marimba.Play(24, 2, "C3");
marimba.Play(26, 2, "G3");
marimba.Play(28, 2, "E4");
marimba.Play(30, 2, "G3");

// Sub Bass
var bass = song.Instrument(Instruments.SubBass);
bass.Volume = 0.7;
bass.Play(0, 3, "F2");
bass.Play(3, 3, "C2");
bass.Play(6, 2, "F2");
bass.Play(8, 3, "F2");
bass.Play(11, 3, "C2");
bass.Play(14, 2, "A1");
// bar 2
bass.Play(16, 3, "A#1");
bass.Play(19, 3, "F2");
bass.Play(22, 2, "A#1");
bass.Play(24, 3, "C2");
bass.Play(27, 3, "G1");
bass.Play(30, 2, "C2");

song.Play();
