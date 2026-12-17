// PetarByte Beats: this beat, written as C# code.
// Draw on the grid or edit this code: they stay in sync.
var song = new Song(bpm: 84, bars: 2, swing: 20, key: "G major");

// Drums: one character per step. x = hit, X = loud hit, . = rest, | = new bar
var kick = song.Drum(Drums.LofiKick, "x.......x..x....|x.......x.......");
var snap = song.Drum(Drums.Snap,     "....x.......x...|....x.......x...");
var hat  = song.Drum(Drums.Hat808,   "x.x.x.x.x.x.x.x.|x.x.x.x.x.x.x.xx");
kick.Volume = 0.7;
snap.Volume = 0.5;
hat.Volume = 0.25;

// Instruments: Play(step, length in steps, notes). Notes in one string make a chord.
var box = song.Instrument(Instruments.MusicBox);
box.Volume = 0.5;
box.Reverb = 0.3;
box.Play(0, 2, "D6");
box.Play(2, 2, "B5");
box.Play(4, 2, "G5");
box.Play(6, 2, "B5");
box.Play(8, 4, "A5");
box.Play(12, 4, "F#5");
// bar 2
box.Play(16, 2, "G5");
box.Play(18, 2, "E5");
box.Play(20, 2, "B4");
box.Play(22, 2, "E5");
box.Play(24, 4, "G5");
box.Play(28, 4, "E5");

// Kalimba
var kalimba = song.Instrument(Instruments.Kalimba);
kalimba.Volume = 0.45;
kalimba.Play(2, 2, "G4");
kalimba.Play(6, 2, "D5");
kalimba.Play(10, 2, "B4");
kalimba.Play(14, 2, "D5");
// bar 2
kalimba.Play(18, 2, "E4");
kalimba.Play(22, 2, "B4");
kalimba.Play(26, 2, "C5");
kalimba.Play(30, 2, "G4");

// Vibraphone
var vibes = song.Instrument(Instruments.Vibraphone);
vibes.Volume = 0.45;
vibes.Reverb = 0.25;
vibes.Play(0, 8, "B3 D4 F#4");
vibes.Play(8, 8, "B3 D4 F#4");
// bar 2
vibes.Play(16, 8, "G3 B3 D4");
vibes.Play(24, 8, "G3 B3 E4");

// Sub Bass
var bass = song.Instrument(Instruments.SubBass);
bass.Volume = 0.65;
bass.Play(0, 16, "G1");
// bar 2
bass.Play(16, 8, "E1");
bass.Play(24, 8, "C2");

song.Play();
