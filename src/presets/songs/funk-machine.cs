// PetarByte Beats: this beat, written as C# code.
// Draw on the grid or edit this code: they stay in sync.
var song = new Song(bpm: 104, bars: 2, swing: 0, key: "E dorian");

// Drums: one character per step. x = hit, X = loud hit, . = rest, | = new bar
var kick    = song.Drum(Drums.Kick909,  "x.....x.x.......|x.....x.x..x....");
var snare   = song.Drum(Drums.Snare909, "....x.......x...|....x.......x...");
var hat     = song.Drum(Drums.Hat909,   "x.x.x.x.x.x.x.x.|x.x.x.x.x.x.x.x.");
var cowbell = song.Drum(Drums.Cowbell,  "..x...x...x...x.|..x...x...x...x.");
var tom     = song.Drum(Drums.HighTom,  "................|.............xxx");
kick.Volume = 0.85;
snare.Volume = 0.65;
hat.Volume = 0.3;
cowbell.Volume = 0.25;
tom.Volume = 0.5;

// Instruments: Play(step, length in steps, notes). Notes in one string make a chord.
var clav = song.Instrument(Instruments.Clavinet);
clav.Volume = 0.5;
clav.Play(0, 1, "E3 B3 D4");
clav.Play(3, 1, "E3 B3 D4");
clav.Play(6, 1, "E3 B3 D4");
clav.Play(7, 1, "E3 B3 D4");
clav.Play(10, 1, "E3 B3 D4");
clav.Play(12, 1, "E3 B3 D4");
clav.Play(14, 1, "E3 B3 D4");
// bar 2
clav.Play(16, 1, "A3 C#4 G4");
clav.Play(19, 1, "A3 C#4 G4");
clav.Play(22, 1, "A3 C#4 G4");
clav.Play(23, 1, "A3 C#4 G4");
clav.Play(26, 1, "A3 C#4 G4");
clav.Play(28, 1, "A3 C#4 G4");
clav.Play(30, 1, "A3 C#4 G4");

// Electric Guitar
var guitar = song.Instrument(Instruments.ElectricGuitar);
guitar.Volume = 0.4;
guitar.Play(2, 1, "E4");
guitar.Play(6, 1, "G4");
guitar.Play(10, 1, "E4");
guitar.Play(14, 1, "D4");
// bar 2
guitar.Play(18, 1, "A4");
guitar.Play(22, 1, "C#5");
guitar.Play(26, 1, "A4");
guitar.Play(30, 1, "G4");

// Brass
var brass = song.Instrument(Instruments.Brass);
brass.Volume = 0.45;
brass.Play(12, 2, "D4 G4 B4");
// bar 2
brass.Play(24, 2, "G4 B4 E5");
brass.Play(28, 2, "A4 C#5 E5");

// Saxophone
var sax = song.Instrument(Instruments.Saxophone);
sax.Volume = 0.45;
sax.Reverb = 0.2;
sax.Play(8, 1, "E4");
sax.Play(9, 1, "G4");
sax.Play(10, 2, "A4");
sax.Play(12, 1, "B4");
sax.Play(13, 3, "D5");
// bar 2
sax.Play(18, 2, "E5");
sax.Play(20, 2, "D5");
sax.Play(22, 2, "B4");

// Synth Bass
var bass = song.Instrument(Instruments.SynthBass);
bass.Volume = 0.7;
bass.Play(0, 2, "E2");
bass.Play(3, 1, "E2");
bass.Play(6, 1, "E3");
bass.Play(7, 1, "D3");
bass.Play(8, 2, "E2");
bass.Play(11, 1, "G2");
bass.Play(12, 2, "A2");
bass.Play(14, 2, "B2");
// bar 2
bass.Play(16, 2, "A1");
bass.Play(19, 1, "A1");
bass.Play(22, 1, "A2");
bass.Play(23, 1, "G2");
bass.Play(24, 2, "A1");
bass.Play(27, 1, "C#2");
bass.Play(28, 2, "D2");
bass.Play(30, 2, "D#2");

song.Play();
