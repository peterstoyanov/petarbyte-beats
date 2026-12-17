// PetarByte Beats: this beat, written as C# code.
// Draw on the grid or edit this code: they stay in sync.
var song = new Song(bpm: 140, bars: 2, swing: 0, key: "F minor");

// Drums: one character per step. x = hit, X = loud hit, . = rest, | = new bar
var kick  = song.Drum(Drums.HardKick,   "x.........x.....|x.....x.........");
var snare = song.Drum(Drums.Snare808,   "........x.......|........x.......");
var hat   = song.Drum(Drums.Hat808,     "x.x.x.x.x.x.x.x.|x.x.x.x.x.x.x.x.");
var riser = song.Drum(Drums.NoiseRiser, "................|x...............");
kick.Volume = 0.9;
snare.Volume = 0.75;
hat.Volume = 0.25;
riser.Volume = 0.4;

// Instruments: Play(step, length in steps, notes). Notes in one string make a chord.
var wobble = song.Instrument(Instruments.WobbleBass);
wobble.Volume = 0.65;
wobble.Play(0, 6, "F1");
wobble.Play(8, 4, "F1");
wobble.Play(12, 4, "G#1");

// Reese Bass
var reese = song.Instrument(Instruments.ReeseBass);
reese.Volume = 0.6;
// bar 2
reese.Play(16, 8, "C#2");
reese.Play(24, 4, "C2");
reese.Play(28, 4, "D#2");

// Saw Lead
var lead = song.Instrument(Instruments.SawLead);
lead.Volume = 0.4;
lead.Reverb = 0.25;
lead.Play(0, 3, "F5");
lead.Play(3, 3, "G#5");
lead.Play(6, 2, "G5");
lead.Play(8, 6, "C5");
// bar 2
lead.Play(16, 3, "C#5");
lead.Play(19, 3, "F5");
lead.Play(22, 2, "D#5");
lead.Play(24, 6, "C5");

song.Play();
