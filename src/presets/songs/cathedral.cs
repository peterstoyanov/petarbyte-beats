// PetarByte Beats: this beat, written as C# code.
// Draw on the grid or edit this code: they stay in sync.
var song = new Song(bpm: 72, bars: 2, swing: 0, key: "D major");

// Drums: one character per step. x = hit, X = loud hit, . = rest, | = new bar
var kick     = song.Drum(Drums.Kick808,  "x.........x.....|x.........x.....");
var triangle = song.Drum(Drums.Triangle, "x.......x.......|x.......x.......");
kick.Volume = 0.6;
triangle.Volume = 0.35;

// Instruments: Play(step, length in steps, notes). Notes in one string make a chord.
var organ = song.Instrument(Instruments.Organ);
organ.Volume = 0.45;
organ.Reverb = 0.3;
organ.Play(0, 16, "D3 F#3 A3 D4");
// bar 2
organ.Play(16, 8, "D3 G3 B3");
organ.Play(24, 8, "C#3 E3 A3");

// Choir
var choir = song.Instrument(Instruments.Choir);
choir.Volume = 0.5;
choir.Reverb = 0.4;
choir.Play(0, 16, "F#4 A4");
// bar 2
choir.Play(16, 8, "G4 B4");
choir.Play(24, 8, "E4 A4");

// Harp
var harp = song.Instrument(Instruments.Harp);
harp.Volume = 0.55;
harp.Reverb = 0.3;
harp.Play(0, 2, "D3");
harp.Play(2, 2, "A3");
harp.Play(4, 2, "D4");
harp.Play(6, 2, "F#4");
harp.Play(8, 2, "A4");
harp.Play(10, 2, "D5");
harp.Play(12, 2, "A4");
harp.Play(14, 2, "F#4");
// bar 2
harp.Play(16, 2, "G3");
harp.Play(18, 2, "D4");
harp.Play(20, 2, "G4");
harp.Play(22, 2, "B4");
harp.Play(24, 2, "A3");
harp.Play(26, 2, "E4");
harp.Play(28, 2, "A4");
harp.Play(30, 2, "C#5");

song.Play();
