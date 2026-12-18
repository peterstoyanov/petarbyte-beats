// PetarByte Beats: this song, written as C# code.
// Channels are the sounds, patterns are a few bars each, the arrangement plays them in order.
var song = new Song(bpm: 96, swing: 0, key: "D major");

// Channels: one sound each, with its mixer settings below it
var violins = song.Instrument(Instruments.Violins);
violins.Reverb = 0.4;
var violas = song.Instrument(Instruments.Violas);
violas.Volume = 0.6;
violas.Reverb = 0.4;
var cellos = song.Instrument(Instruments.Cellos);
cellos.Volume = 0.75;
cellos.Reverb = 0.4;
var basses = song.Instrument(Instruments.DoubleBass);
basses.Volume = 0.7;
basses.Reverb = 0.35;
var flute = song.Instrument(Instruments.Flute);
flute.Volume = 0.55;
flute.Reverb = 0.4;
var oboe = song.Instrument(Instruments.Oboe);
oboe.Volume = 0.55;
oboe.Reverb = 0.4;
var clarinet = song.Instrument(Instruments.Clarinet);
clarinet.Volume = 0.55;
clarinet.Reverb = 0.4;
var bassoon = song.Instrument(Instruments.Bassoon);
bassoon.Volume = 0.6;
bassoon.Reverb = 0.35;
var horns = song.Instrument(Instruments.FrenchHorn);
horns.Volume = 0.6;
horns.Reverb = 0.45;
var trumpet = song.Instrument(Instruments.Trumpet);
trumpet.Volume = 0.65;
trumpet.Reverb = 0.45;
var trombones = song.Instrument(Instruments.Trombone);
trombones.Volume = 0.55;
trombones.Reverb = 0.45;
var tuba = song.Instrument(Instruments.Tuba);
tuba.Volume = 0.6;
tuba.Reverb = 0.4;

// Pattern low1: Hits(drum, steps) with x = hit, X = loud, . = rest. Play(instrument, step, length, notes).
var low1 = song.Pattern(bars: 4);
low1.Play(cellos, 0, 4, "F#3");
low1.Play(cellos, 4, 4, "F#3");
low1.Play(cellos, 8, 4, "G3");
low1.Play(cellos, 12, 4, "A3");
// low1, bar 2
low1.Play(cellos, 16, 4, "A3");
low1.Play(cellos, 20, 4, "G3");
low1.Play(cellos, 24, 4, "F#3");
low1.Play(cellos, 28, 4, "E3");
// low1, bar 3
low1.Play(cellos, 32, 4, "D3");
low1.Play(cellos, 36, 4, "D3");
low1.Play(cellos, 40, 4, "E3");
low1.Play(cellos, 44, 4, "F#3");
// low1, bar 4
low1.Play(cellos, 48, 6, "F#3");
low1.Play(cellos, 54, 2, "E3");
low1.Play(cellos, 56, 8, "E3");
low1.Play(basses, 0, 8, "D2", velocity: 0.6);
low1.Play(basses, 8, 8, "D2", velocity: 0.6);
// low1, bar 2
low1.Play(basses, 16, 8, "A1", velocity: 0.6);
low1.Play(basses, 24, 8, "A1", velocity: 0.6);
// low1, bar 3
low1.Play(basses, 32, 8, "D2", velocity: 0.6);
low1.Play(basses, 40, 8, "G1", velocity: 0.6);
// low1, bar 4
low1.Play(basses, 48, 16, "A1", velocity: 0.6);

// Pattern low2
var low2 = song.Pattern(bars: 4);
low2.Play(cellos, 0, 4, "F#3");
low2.Play(cellos, 4, 4, "F#3");
low2.Play(cellos, 8, 4, "G3");
low2.Play(cellos, 12, 4, "A3");
// low2, bar 2
low2.Play(cellos, 16, 4, "A3");
low2.Play(cellos, 20, 4, "G3");
low2.Play(cellos, 24, 4, "F#3");
low2.Play(cellos, 28, 4, "E3");
// low2, bar 3
low2.Play(cellos, 32, 4, "D3");
low2.Play(cellos, 36, 4, "D3");
low2.Play(cellos, 40, 4, "E3");
low2.Play(cellos, 44, 4, "F#3");
// low2, bar 4
low2.Play(cellos, 48, 6, "E3");
low2.Play(cellos, 54, 2, "D3");
low2.Play(cellos, 56, 8, "D3");
low2.Play(basses, 0, 8, "D2", velocity: 0.6);
low2.Play(basses, 8, 8, "D2", velocity: 0.6);
// low2, bar 2
low2.Play(basses, 16, 8, "A1", velocity: 0.6);
low2.Play(basses, 24, 8, "A1", velocity: 0.6);
// low2, bar 3
low2.Play(basses, 32, 8, "D2", velocity: 0.6);
low2.Play(basses, 40, 8, "G1", velocity: 0.6);
// low2, bar 4
low2.Play(basses, 48, 8, "A1", velocity: 0.6);
low2.Play(basses, 56, 8, "D2", velocity: 0.6);

// Pattern low3
var low3 = song.Pattern(bars: 4);
low3.Play(cellos, 0, 4, "E3");
low3.Play(cellos, 4, 4, "E3");
low3.Play(cellos, 8, 4, "F#3");
low3.Play(cellos, 12, 4, "D3");
// low3, bar 2
low3.Play(cellos, 16, 4, "E3");
low3.Play(cellos, 20, 2, "F#3");
low3.Play(cellos, 22, 2, "G3");
low3.Play(cellos, 24, 4, "F#3");
low3.Play(cellos, 28, 4, "D3");
// low3, bar 3
low3.Play(cellos, 32, 4, "E3");
low3.Play(cellos, 36, 2, "F#3");
low3.Play(cellos, 38, 2, "G3");
low3.Play(cellos, 40, 4, "F#3");
low3.Play(cellos, 44, 4, "E3");
// low3, bar 4
low3.Play(cellos, 48, 4, "D3");
low3.Play(cellos, 52, 4, "E3");
low3.Play(cellos, 56, 8, "A2");
low3.Play(basses, 0, 8, "A1", velocity: 0.6);
low3.Play(basses, 8, 8, "D2", velocity: 0.6);
// low3, bar 2
low3.Play(basses, 16, 8, "A1", velocity: 0.6);
low3.Play(basses, 24, 8, "D2", velocity: 0.6);
// low3, bar 3
low3.Play(basses, 32, 8, "A1", velocity: 0.6);
low3.Play(basses, 40, 8, "D2", velocity: 0.6);
// low3, bar 4
low3.Play(basses, 48, 8, "D2", velocity: 0.6);
low3.Play(basses, 56, 8, "A1", velocity: 0.6);

// Pattern low4
var low4 = song.Pattern(bars: 4);
low4.Play(cellos, 0, 4, "F#3");
low4.Play(cellos, 4, 4, "F#3");
low4.Play(cellos, 8, 4, "G3");
low4.Play(cellos, 12, 4, "A3");
// low4, bar 2
low4.Play(cellos, 16, 4, "A3");
low4.Play(cellos, 20, 4, "G3");
low4.Play(cellos, 24, 4, "F#3");
low4.Play(cellos, 28, 4, "E3");
// low4, bar 3
low4.Play(cellos, 32, 4, "D3");
low4.Play(cellos, 36, 4, "D3");
low4.Play(cellos, 40, 4, "E3");
low4.Play(cellos, 44, 4, "F#3");
// low4, bar 4
low4.Play(cellos, 48, 6, "E3");
low4.Play(cellos, 54, 2, "D3");
low4.Play(cellos, 56, 8, "D3");
low4.Play(basses, 0, 8, "D2", velocity: 0.6);
low4.Play(basses, 8, 8, "D2", velocity: 0.6);
// low4, bar 2
low4.Play(basses, 16, 8, "A1", velocity: 0.6);
low4.Play(basses, 24, 8, "A1", velocity: 0.6);
// low4, bar 3
low4.Play(basses, 32, 8, "D2", velocity: 0.6);
low4.Play(basses, 40, 8, "G1", velocity: 0.6);
// low4, bar 4
low4.Play(basses, 48, 8, "A1", velocity: 0.6);
low4.Play(basses, 56, 8, "D2", velocity: 0.6);

// Pattern middle1
var middle1 = song.Pattern(bars: 4);
middle1.Play(violas, 0, 4, "F#4", velocity: 0.85);
middle1.Play(violas, 4, 4, "F#4", velocity: 0.85);
middle1.Play(violas, 8, 4, "G4", velocity: 0.85);
middle1.Play(violas, 12, 4, "A4", velocity: 0.85);
// middle1, bar 2
middle1.Play(violas, 16, 4, "A4", velocity: 0.85);
middle1.Play(violas, 20, 4, "G4", velocity: 0.85);
middle1.Play(violas, 24, 4, "F#4", velocity: 0.85);
middle1.Play(violas, 28, 4, "E4", velocity: 0.85);
// middle1, bar 3
middle1.Play(violas, 32, 4, "D4", velocity: 0.85);
middle1.Play(violas, 36, 4, "D4", velocity: 0.85);
middle1.Play(violas, 40, 4, "E4", velocity: 0.85);
middle1.Play(violas, 44, 4, "F#4", velocity: 0.85);
// middle1, bar 4
middle1.Play(violas, 48, 6, "F#4", velocity: 0.85);
middle1.Play(violas, 54, 2, "E4", velocity: 0.85);
middle1.Play(violas, 56, 8, "E4", velocity: 0.85);
middle1.Play(cellos, 0, 8, "D3", velocity: 0.55);
middle1.Play(cellos, 8, 8, "D3", velocity: 0.55);
// middle1, bar 2
middle1.Play(cellos, 16, 8, "A2", velocity: 0.55);
middle1.Play(cellos, 24, 8, "A2", velocity: 0.55);
// middle1, bar 3
middle1.Play(cellos, 32, 8, "D3", velocity: 0.55);
middle1.Play(cellos, 40, 8, "G2", velocity: 0.55);
// middle1, bar 4
middle1.Play(cellos, 48, 16, "A2", velocity: 0.55);
middle1.Play(basses, 0, 8, "D2", velocity: 0.55);
middle1.Play(basses, 8, 8, "D2", velocity: 0.55);
// middle1, bar 2
middle1.Play(basses, 16, 8, "A1", velocity: 0.55);
middle1.Play(basses, 24, 8, "A1", velocity: 0.55);
// middle1, bar 3
middle1.Play(basses, 32, 8, "D2", velocity: 0.55);
middle1.Play(basses, 40, 8, "G1", velocity: 0.55);
// middle1, bar 4
middle1.Play(basses, 48, 16, "A1", velocity: 0.55);
middle1.Play(clarinet, 0, 8, "D4 F#4 A4", velocity: 0.45);
middle1.Play(clarinet, 8, 8, "D4 F#4 A4", velocity: 0.45);
// middle1, bar 2
middle1.Play(clarinet, 16, 8, "A3 E4 A4", velocity: 0.45);
middle1.Play(clarinet, 24, 8, "C#4 E4 A4", velocity: 0.45);
// middle1, bar 3
middle1.Play(clarinet, 32, 8, "D4 F#4 A4", velocity: 0.45);
middle1.Play(clarinet, 40, 8, "G3 D4 B4", velocity: 0.45);
// middle1, bar 4
middle1.Play(clarinet, 48, 16, "A3 E4 A4", velocity: 0.45);
middle1.Play(bassoon, 0, 4, "F#3", velocity: 0.6);
middle1.Play(bassoon, 4, 4, "F#3", velocity: 0.6);
middle1.Play(bassoon, 8, 4, "G3", velocity: 0.6);
middle1.Play(bassoon, 12, 4, "A3", velocity: 0.6);
// middle1, bar 2
middle1.Play(bassoon, 16, 4, "A3", velocity: 0.6);
middle1.Play(bassoon, 20, 4, "G3", velocity: 0.6);
middle1.Play(bassoon, 24, 4, "F#3", velocity: 0.6);
middle1.Play(bassoon, 28, 4, "E3", velocity: 0.6);
// middle1, bar 3
middle1.Play(bassoon, 32, 4, "D3", velocity: 0.6);
middle1.Play(bassoon, 36, 4, "D3", velocity: 0.6);
middle1.Play(bassoon, 40, 4, "E3", velocity: 0.6);
middle1.Play(bassoon, 44, 4, "F#3", velocity: 0.6);
// middle1, bar 4
middle1.Play(bassoon, 48, 6, "F#3", velocity: 0.6);
middle1.Play(bassoon, 54, 2, "E3", velocity: 0.6);
middle1.Play(bassoon, 56, 8, "E3", velocity: 0.6);

// Pattern middle2
var middle2 = song.Pattern(bars: 4);
middle2.Play(violas, 0, 4, "F#4", velocity: 0.85);
middle2.Play(violas, 4, 4, "F#4", velocity: 0.85);
middle2.Play(violas, 8, 4, "G4", velocity: 0.85);
middle2.Play(violas, 12, 4, "A4", velocity: 0.85);
// middle2, bar 2
middle2.Play(violas, 16, 4, "A4", velocity: 0.85);
middle2.Play(violas, 20, 4, "G4", velocity: 0.85);
middle2.Play(violas, 24, 4, "F#4", velocity: 0.85);
middle2.Play(violas, 28, 4, "E4", velocity: 0.85);
// middle2, bar 3
middle2.Play(violas, 32, 4, "D4", velocity: 0.85);
middle2.Play(violas, 36, 4, "D4", velocity: 0.85);
middle2.Play(violas, 40, 4, "E4", velocity: 0.85);
middle2.Play(violas, 44, 4, "F#4", velocity: 0.85);
// middle2, bar 4
middle2.Play(violas, 48, 6, "E4", velocity: 0.85);
middle2.Play(violas, 54, 2, "D4", velocity: 0.85);
middle2.Play(violas, 56, 8, "D4", velocity: 0.85);
middle2.Play(cellos, 0, 8, "D3", velocity: 0.55);
middle2.Play(cellos, 8, 8, "D3", velocity: 0.55);
// middle2, bar 2
middle2.Play(cellos, 16, 8, "A2", velocity: 0.55);
middle2.Play(cellos, 24, 8, "A2", velocity: 0.55);
// middle2, bar 3
middle2.Play(cellos, 32, 8, "D3", velocity: 0.55);
middle2.Play(cellos, 40, 8, "G2", velocity: 0.55);
// middle2, bar 4
middle2.Play(cellos, 48, 8, "A2", velocity: 0.55);
middle2.Play(cellos, 56, 8, "D3", velocity: 0.55);
middle2.Play(basses, 0, 8, "D2", velocity: 0.55);
middle2.Play(basses, 8, 8, "D2", velocity: 0.55);
// middle2, bar 2
middle2.Play(basses, 16, 8, "A1", velocity: 0.55);
middle2.Play(basses, 24, 8, "A1", velocity: 0.55);
// middle2, bar 3
middle2.Play(basses, 32, 8, "D2", velocity: 0.55);
middle2.Play(basses, 40, 8, "G1", velocity: 0.55);
// middle2, bar 4
middle2.Play(basses, 48, 8, "A1", velocity: 0.55);
middle2.Play(basses, 56, 8, "D2", velocity: 0.55);
middle2.Play(clarinet, 0, 8, "D4 F#4 A4", velocity: 0.45);
middle2.Play(clarinet, 8, 8, "D4 F#4 A4", velocity: 0.45);
// middle2, bar 2
middle2.Play(clarinet, 16, 8, "A3 E4 A4", velocity: 0.45);
middle2.Play(clarinet, 24, 8, "C#4 E4 A4", velocity: 0.45);
// middle2, bar 3
middle2.Play(clarinet, 32, 8, "D4 F#4 A4", velocity: 0.45);
middle2.Play(clarinet, 40, 8, "G3 D4 B4", velocity: 0.45);
// middle2, bar 4
middle2.Play(clarinet, 48, 8, "A3 E4 G4", velocity: 0.45);
middle2.Play(clarinet, 56, 8, "D4 F#4 A4", velocity: 0.45);
middle2.Play(bassoon, 0, 4, "F#3", velocity: 0.6);
middle2.Play(bassoon, 4, 4, "F#3", velocity: 0.6);
middle2.Play(bassoon, 8, 4, "G3", velocity: 0.6);
middle2.Play(bassoon, 12, 4, "A3", velocity: 0.6);
// middle2, bar 2
middle2.Play(bassoon, 16, 4, "A3", velocity: 0.6);
middle2.Play(bassoon, 20, 4, "G3", velocity: 0.6);
middle2.Play(bassoon, 24, 4, "F#3", velocity: 0.6);
middle2.Play(bassoon, 28, 4, "E3", velocity: 0.6);
// middle2, bar 3
middle2.Play(bassoon, 32, 4, "D3", velocity: 0.6);
middle2.Play(bassoon, 36, 4, "D3", velocity: 0.6);
middle2.Play(bassoon, 40, 4, "E3", velocity: 0.6);
middle2.Play(bassoon, 44, 4, "F#3", velocity: 0.6);
// middle2, bar 4
middle2.Play(bassoon, 48, 6, "E3", velocity: 0.6);
middle2.Play(bassoon, 54, 2, "D3", velocity: 0.6);
middle2.Play(bassoon, 56, 8, "D3", velocity: 0.6);

// Pattern middle3
var middle3 = song.Pattern(bars: 4);
middle3.Play(violas, 0, 4, "E4", velocity: 0.85);
middle3.Play(violas, 4, 4, "E4", velocity: 0.85);
middle3.Play(violas, 8, 4, "F#4", velocity: 0.85);
middle3.Play(violas, 12, 4, "D4", velocity: 0.85);
// middle3, bar 2
middle3.Play(violas, 16, 4, "E4", velocity: 0.85);
middle3.Play(violas, 20, 2, "F#4", velocity: 0.85);
middle3.Play(violas, 22, 2, "G4", velocity: 0.85);
middle3.Play(violas, 24, 4, "F#4", velocity: 0.85);
middle3.Play(violas, 28, 4, "D4", velocity: 0.85);
// middle3, bar 3
middle3.Play(violas, 32, 4, "E4", velocity: 0.85);
middle3.Play(violas, 36, 2, "F#4", velocity: 0.85);
middle3.Play(violas, 38, 2, "G4", velocity: 0.85);
middle3.Play(violas, 40, 4, "F#4", velocity: 0.85);
middle3.Play(violas, 44, 4, "E4", velocity: 0.85);
// middle3, bar 4
middle3.Play(violas, 48, 4, "D4", velocity: 0.85);
middle3.Play(violas, 52, 4, "E4", velocity: 0.85);
middle3.Play(violas, 56, 8, "A3", velocity: 0.85);
middle3.Play(cellos, 0, 8, "A2", velocity: 0.55);
middle3.Play(cellos, 8, 8, "D3", velocity: 0.55);
// middle3, bar 2
middle3.Play(cellos, 16, 8, "A2", velocity: 0.55);
middle3.Play(cellos, 24, 8, "D3", velocity: 0.55);
// middle3, bar 3
middle3.Play(cellos, 32, 8, "A2", velocity: 0.55);
middle3.Play(cellos, 40, 8, "D3", velocity: 0.55);
// middle3, bar 4
middle3.Play(cellos, 48, 8, "D3", velocity: 0.55);
middle3.Play(cellos, 56, 8, "A2", velocity: 0.55);
middle3.Play(basses, 0, 8, "A1", velocity: 0.55);
middle3.Play(basses, 8, 8, "D2", velocity: 0.55);
// middle3, bar 2
middle3.Play(basses, 16, 8, "A1", velocity: 0.55);
middle3.Play(basses, 24, 8, "D2", velocity: 0.55);
// middle3, bar 3
middle3.Play(basses, 32, 8, "A1", velocity: 0.55);
middle3.Play(basses, 40, 8, "D2", velocity: 0.55);
// middle3, bar 4
middle3.Play(basses, 48, 8, "D2", velocity: 0.55);
middle3.Play(basses, 56, 8, "A1", velocity: 0.55);
middle3.Play(clarinet, 0, 8, "A3 E4 A4", velocity: 0.45);
middle3.Play(clarinet, 8, 8, "D4 F#4 A4", velocity: 0.45);
// middle3, bar 2
middle3.Play(clarinet, 16, 8, "A3 E4 G4", velocity: 0.45);
middle3.Play(clarinet, 24, 8, "D4 F#4 A4", velocity: 0.45);
// middle3, bar 3
middle3.Play(clarinet, 32, 8, "A3 E4 G4", velocity: 0.45);
middle3.Play(clarinet, 40, 8, "D4 F#4 A4", velocity: 0.45);
// middle3, bar 4
middle3.Play(clarinet, 48, 8, "D4 F#4 A4", velocity: 0.45);
middle3.Play(clarinet, 56, 8, "A3 E4 A4", velocity: 0.45);
middle3.Play(bassoon, 0, 4, "E3", velocity: 0.6);
middle3.Play(bassoon, 4, 4, "E3", velocity: 0.6);
middle3.Play(bassoon, 8, 4, "F#3", velocity: 0.6);
middle3.Play(bassoon, 12, 4, "D3", velocity: 0.6);
// middle3, bar 2
middle3.Play(bassoon, 16, 4, "E3", velocity: 0.6);
middle3.Play(bassoon, 20, 2, "F#3", velocity: 0.6);
middle3.Play(bassoon, 22, 2, "G3", velocity: 0.6);
middle3.Play(bassoon, 24, 4, "F#3", velocity: 0.6);
middle3.Play(bassoon, 28, 4, "D3", velocity: 0.6);
// middle3, bar 3
middle3.Play(bassoon, 32, 4, "E3", velocity: 0.6);
middle3.Play(bassoon, 36, 2, "F#3", velocity: 0.6);
middle3.Play(bassoon, 38, 2, "G3", velocity: 0.6);
middle3.Play(bassoon, 40, 4, "F#3", velocity: 0.6);
middle3.Play(bassoon, 44, 4, "E3", velocity: 0.6);
// middle3, bar 4
middle3.Play(bassoon, 48, 4, "D3", velocity: 0.6);
middle3.Play(bassoon, 52, 4, "E3", velocity: 0.6);
middle3.Play(bassoon, 56, 8, "A2", velocity: 0.6);

// Pattern middle4
var middle4 = song.Pattern(bars: 4);
middle4.Play(violas, 0, 4, "F#4", velocity: 0.85);
middle4.Play(violas, 4, 4, "F#4", velocity: 0.85);
middle4.Play(violas, 8, 4, "G4", velocity: 0.85);
middle4.Play(violas, 12, 4, "A4", velocity: 0.85);
// middle4, bar 2
middle4.Play(violas, 16, 4, "A4", velocity: 0.85);
middle4.Play(violas, 20, 4, "G4", velocity: 0.85);
middle4.Play(violas, 24, 4, "F#4", velocity: 0.85);
middle4.Play(violas, 28, 4, "E4", velocity: 0.85);
// middle4, bar 3
middle4.Play(violas, 32, 4, "D4", velocity: 0.85);
middle4.Play(violas, 36, 4, "D4", velocity: 0.85);
middle4.Play(violas, 40, 4, "E4", velocity: 0.85);
middle4.Play(violas, 44, 4, "F#4", velocity: 0.85);
// middle4, bar 4
middle4.Play(violas, 48, 6, "E4", velocity: 0.85);
middle4.Play(violas, 54, 2, "D4", velocity: 0.85);
middle4.Play(violas, 56, 8, "D4", velocity: 0.85);
middle4.Play(cellos, 0, 8, "D3", velocity: 0.55);
middle4.Play(cellos, 8, 8, "D3", velocity: 0.55);
// middle4, bar 2
middle4.Play(cellos, 16, 8, "A2", velocity: 0.55);
middle4.Play(cellos, 24, 8, "A2", velocity: 0.55);
// middle4, bar 3
middle4.Play(cellos, 32, 8, "D3", velocity: 0.55);
middle4.Play(cellos, 40, 8, "G2", velocity: 0.55);
// middle4, bar 4
middle4.Play(cellos, 48, 8, "A2", velocity: 0.55);
middle4.Play(cellos, 56, 8, "D3", velocity: 0.55);
middle4.Play(basses, 0, 8, "D2", velocity: 0.55);
middle4.Play(basses, 8, 8, "D2", velocity: 0.55);
// middle4, bar 2
middle4.Play(basses, 16, 8, "A1", velocity: 0.55);
middle4.Play(basses, 24, 8, "A1", velocity: 0.55);
// middle4, bar 3
middle4.Play(basses, 32, 8, "D2", velocity: 0.55);
middle4.Play(basses, 40, 8, "G1", velocity: 0.55);
// middle4, bar 4
middle4.Play(basses, 48, 8, "A1", velocity: 0.55);
middle4.Play(basses, 56, 8, "D2", velocity: 0.55);
middle4.Play(clarinet, 0, 8, "D4 F#4 A4", velocity: 0.45);
middle4.Play(clarinet, 8, 8, "D4 F#4 A4", velocity: 0.45);
// middle4, bar 2
middle4.Play(clarinet, 16, 8, "A3 E4 A4", velocity: 0.45);
middle4.Play(clarinet, 24, 8, "C#4 E4 A4", velocity: 0.45);
// middle4, bar 3
middle4.Play(clarinet, 32, 8, "D4 F#4 A4", velocity: 0.45);
middle4.Play(clarinet, 40, 8, "G3 D4 B4", velocity: 0.45);
// middle4, bar 4
middle4.Play(clarinet, 48, 8, "A3 E4 G4", velocity: 0.45);
middle4.Play(clarinet, 56, 8, "D4 F#4 A4", velocity: 0.45);
middle4.Play(bassoon, 0, 4, "F#3", velocity: 0.6);
middle4.Play(bassoon, 4, 4, "F#3", velocity: 0.6);
middle4.Play(bassoon, 8, 4, "G3", velocity: 0.6);
middle4.Play(bassoon, 12, 4, "A3", velocity: 0.6);
// middle4, bar 2
middle4.Play(bassoon, 16, 4, "A3", velocity: 0.6);
middle4.Play(bassoon, 20, 4, "G3", velocity: 0.6);
middle4.Play(bassoon, 24, 4, "F#3", velocity: 0.6);
middle4.Play(bassoon, 28, 4, "E3", velocity: 0.6);
// middle4, bar 3
middle4.Play(bassoon, 32, 4, "D3", velocity: 0.6);
middle4.Play(bassoon, 36, 4, "D3", velocity: 0.6);
middle4.Play(bassoon, 40, 4, "E3", velocity: 0.6);
middle4.Play(bassoon, 44, 4, "F#3", velocity: 0.6);
// middle4, bar 4
middle4.Play(bassoon, 48, 6, "E3", velocity: 0.6);
middle4.Play(bassoon, 54, 2, "D3", velocity: 0.6);
middle4.Play(bassoon, 56, 8, "D3", velocity: 0.6);

// Pattern full1
var full1 = song.Pattern(bars: 4);
full1.Play(violins, 0, 4, "F#5", velocity: 0.9);
full1.Play(violins, 4, 4, "F#5", velocity: 0.9);
full1.Play(violins, 8, 4, "G5", velocity: 0.9);
full1.Play(violins, 12, 4, "A5", velocity: 0.9);
// full1, bar 2
full1.Play(violins, 16, 4, "A5", velocity: 0.9);
full1.Play(violins, 20, 4, "G5", velocity: 0.9);
full1.Play(violins, 24, 4, "F#5", velocity: 0.9);
full1.Play(violins, 28, 4, "E5", velocity: 0.9);
// full1, bar 3
full1.Play(violins, 32, 4, "D5", velocity: 0.9);
full1.Play(violins, 36, 4, "D5", velocity: 0.9);
full1.Play(violins, 40, 4, "E5", velocity: 0.9);
full1.Play(violins, 44, 4, "F#5", velocity: 0.9);
// full1, bar 4
full1.Play(violins, 48, 6, "F#5", velocity: 0.9);
full1.Play(violins, 54, 2, "E5", velocity: 0.9);
full1.Play(violins, 56, 8, "E5", velocity: 0.9);
full1.Play(violas, 0, 8, "D4 F#4 A4", velocity: 0.5);
full1.Play(violas, 8, 8, "D4 F#4 A4", velocity: 0.5);
// full1, bar 2
full1.Play(violas, 16, 8, "A3 E4 A4", velocity: 0.5);
full1.Play(violas, 24, 8, "C#4 E4 A4", velocity: 0.5);
// full1, bar 3
full1.Play(violas, 32, 8, "D4 F#4 A4", velocity: 0.5);
full1.Play(violas, 40, 8, "G3 D4 B4", velocity: 0.5);
// full1, bar 4
full1.Play(violas, 48, 16, "A3 E4 A4", velocity: 0.5);
full1.Play(cellos, 0, 8, "D3", velocity: 0.6);
full1.Play(cellos, 8, 8, "D3", velocity: 0.6);
// full1, bar 2
full1.Play(cellos, 16, 8, "A2", velocity: 0.6);
full1.Play(cellos, 24, 8, "A2", velocity: 0.6);
// full1, bar 3
full1.Play(cellos, 32, 8, "D3", velocity: 0.6);
full1.Play(cellos, 40, 8, "G2", velocity: 0.6);
// full1, bar 4
full1.Play(cellos, 48, 16, "A2", velocity: 0.6);
full1.Play(basses, 0, 8, "D2", velocity: 0.6);
full1.Play(basses, 8, 8, "D2", velocity: 0.6);
// full1, bar 2
full1.Play(basses, 16, 8, "A1", velocity: 0.6);
full1.Play(basses, 24, 8, "A1", velocity: 0.6);
// full1, bar 3
full1.Play(basses, 32, 8, "D2", velocity: 0.6);
full1.Play(basses, 40, 8, "G1", velocity: 0.6);
// full1, bar 4
full1.Play(basses, 48, 16, "A1", velocity: 0.6);
full1.Play(flute, 0, 4, "F#6", velocity: 0.6);
full1.Play(flute, 4, 4, "F#6", velocity: 0.6);
full1.Play(flute, 8, 4, "G6", velocity: 0.6);
full1.Play(flute, 12, 4, "A6", velocity: 0.6);
// full1, bar 2
full1.Play(flute, 16, 4, "A6", velocity: 0.6);
full1.Play(flute, 20, 4, "G6", velocity: 0.6);
full1.Play(flute, 24, 4, "F#6", velocity: 0.6);
full1.Play(flute, 28, 4, "E6", velocity: 0.6);
// full1, bar 3
full1.Play(flute, 32, 4, "D6", velocity: 0.6);
full1.Play(flute, 36, 4, "D6", velocity: 0.6);
full1.Play(flute, 40, 4, "E6", velocity: 0.6);
full1.Play(flute, 44, 4, "F#6", velocity: 0.6);
// full1, bar 4
full1.Play(flute, 48, 6, "F#6", velocity: 0.6);
full1.Play(flute, 54, 2, "E6", velocity: 0.6);
full1.Play(flute, 56, 8, "E6", velocity: 0.6);
full1.Play(oboe, 0, 4, "F#5", velocity: 0.55);
full1.Play(oboe, 4, 4, "F#5", velocity: 0.55);
full1.Play(oboe, 8, 4, "G5", velocity: 0.55);
full1.Play(oboe, 12, 4, "A5", velocity: 0.55);
// full1, bar 2
full1.Play(oboe, 16, 4, "A5", velocity: 0.55);
full1.Play(oboe, 20, 4, "G5", velocity: 0.55);
full1.Play(oboe, 24, 4, "F#5", velocity: 0.55);
full1.Play(oboe, 28, 4, "E5", velocity: 0.55);
// full1, bar 3
full1.Play(oboe, 32, 4, "D5", velocity: 0.55);
full1.Play(oboe, 36, 4, "D5", velocity: 0.55);
full1.Play(oboe, 40, 4, "E5", velocity: 0.55);
full1.Play(oboe, 44, 4, "F#5", velocity: 0.55);
// full1, bar 4
full1.Play(oboe, 48, 6, "F#5", velocity: 0.55);
full1.Play(oboe, 54, 2, "E5", velocity: 0.55);
full1.Play(oboe, 56, 8, "E5", velocity: 0.55);
full1.Play(horns, 0, 8, "D4 F#4 A4", velocity: 0.55);
full1.Play(horns, 8, 8, "D4 F#4 A4", velocity: 0.55);
// full1, bar 2
full1.Play(horns, 16, 8, "A3 E4 A4", velocity: 0.55);
full1.Play(horns, 24, 8, "C#4 E4 A4", velocity: 0.55);
// full1, bar 3
full1.Play(horns, 32, 8, "D4 F#4 A4", velocity: 0.55);
full1.Play(horns, 40, 8, "G3 D4 B4", velocity: 0.55);
// full1, bar 4
full1.Play(horns, 48, 16, "A3 E4 A4", velocity: 0.55);
full1.Play(trumpet, 0, 4, "F#4", velocity: 0.75);
full1.Play(trumpet, 4, 4, "F#4", velocity: 0.75);
full1.Play(trumpet, 8, 4, "G4", velocity: 0.75);
full1.Play(trumpet, 12, 4, "A4", velocity: 0.75);
// full1, bar 2
full1.Play(trumpet, 16, 4, "A4", velocity: 0.75);
full1.Play(trumpet, 20, 4, "G4", velocity: 0.75);
full1.Play(trumpet, 24, 4, "F#4", velocity: 0.75);
full1.Play(trumpet, 28, 4, "E4", velocity: 0.75);
// full1, bar 3
full1.Play(trumpet, 32, 4, "D4", velocity: 0.75);
full1.Play(trumpet, 36, 4, "D4", velocity: 0.75);
full1.Play(trumpet, 40, 4, "E4", velocity: 0.75);
full1.Play(trumpet, 44, 4, "F#4", velocity: 0.75);
// full1, bar 4
full1.Play(trumpet, 48, 6, "F#4", velocity: 0.75);
full1.Play(trumpet, 54, 2, "E4", velocity: 0.75);
full1.Play(trumpet, 56, 8, "E4", velocity: 0.75);
full1.Play(trombones, 0, 8, "D3 F#3 A3", velocity: 0.5);
full1.Play(trombones, 8, 8, "D3 F#3 A3", velocity: 0.5);
// full1, bar 2
full1.Play(trombones, 16, 8, "A2 E3 A3", velocity: 0.5);
full1.Play(trombones, 24, 8, "C#3 E3 A3", velocity: 0.5);
// full1, bar 3
full1.Play(trombones, 32, 8, "D3 F#3 A3", velocity: 0.5);
full1.Play(trombones, 40, 8, "G2 D3 B3", velocity: 0.5);
// full1, bar 4
full1.Play(trombones, 48, 16, "A2 E3 A3", velocity: 0.5);
full1.Play(tuba, 0, 8, "D3", velocity: 0.6);
full1.Play(tuba, 8, 8, "D3", velocity: 0.6);
// full1, bar 2
full1.Play(tuba, 16, 8, "A2", velocity: 0.6);
full1.Play(tuba, 24, 8, "A2", velocity: 0.6);
// full1, bar 3
full1.Play(tuba, 32, 8, "D3", velocity: 0.6);
full1.Play(tuba, 40, 8, "G2", velocity: 0.6);
// full1, bar 4
full1.Play(tuba, 48, 16, "A2", velocity: 0.6);

// Pattern full2
var full2 = song.Pattern(bars: 4);
full2.Play(violins, 0, 4, "F#5", velocity: 0.9);
full2.Play(violins, 4, 4, "F#5", velocity: 0.9);
full2.Play(violins, 8, 4, "G5", velocity: 0.9);
full2.Play(violins, 12, 4, "A5", velocity: 0.9);
// full2, bar 2
full2.Play(violins, 16, 4, "A5", velocity: 0.9);
full2.Play(violins, 20, 4, "G5", velocity: 0.9);
full2.Play(violins, 24, 4, "F#5", velocity: 0.9);
full2.Play(violins, 28, 4, "E5", velocity: 0.9);
// full2, bar 3
full2.Play(violins, 32, 4, "D5", velocity: 0.9);
full2.Play(violins, 36, 4, "D5", velocity: 0.9);
full2.Play(violins, 40, 4, "E5", velocity: 0.9);
full2.Play(violins, 44, 4, "F#5", velocity: 0.9);
// full2, bar 4
full2.Play(violins, 48, 6, "E5", velocity: 0.9);
full2.Play(violins, 54, 2, "D5", velocity: 0.9);
full2.Play(violins, 56, 8, "D5", velocity: 0.9);
full2.Play(violas, 0, 8, "D4 F#4 A4", velocity: 0.5);
full2.Play(violas, 8, 8, "D4 F#4 A4", velocity: 0.5);
// full2, bar 2
full2.Play(violas, 16, 8, "A3 E4 A4", velocity: 0.5);
full2.Play(violas, 24, 8, "C#4 E4 A4", velocity: 0.5);
// full2, bar 3
full2.Play(violas, 32, 8, "D4 F#4 A4", velocity: 0.5);
full2.Play(violas, 40, 8, "G3 D4 B4", velocity: 0.5);
// full2, bar 4
full2.Play(violas, 48, 8, "A3 E4 G4", velocity: 0.5);
full2.Play(violas, 56, 8, "D4 F#4 A4", velocity: 0.5);
full2.Play(cellos, 0, 8, "D3", velocity: 0.6);
full2.Play(cellos, 8, 8, "D3", velocity: 0.6);
// full2, bar 2
full2.Play(cellos, 16, 8, "A2", velocity: 0.6);
full2.Play(cellos, 24, 8, "A2", velocity: 0.6);
// full2, bar 3
full2.Play(cellos, 32, 8, "D3", velocity: 0.6);
full2.Play(cellos, 40, 8, "G2", velocity: 0.6);
// full2, bar 4
full2.Play(cellos, 48, 8, "A2", velocity: 0.6);
full2.Play(cellos, 56, 8, "D3", velocity: 0.6);
full2.Play(basses, 0, 8, "D2", velocity: 0.6);
full2.Play(basses, 8, 8, "D2", velocity: 0.6);
// full2, bar 2
full2.Play(basses, 16, 8, "A1", velocity: 0.6);
full2.Play(basses, 24, 8, "A1", velocity: 0.6);
// full2, bar 3
full2.Play(basses, 32, 8, "D2", velocity: 0.6);
full2.Play(basses, 40, 8, "G1", velocity: 0.6);
// full2, bar 4
full2.Play(basses, 48, 8, "A1", velocity: 0.6);
full2.Play(basses, 56, 8, "D2", velocity: 0.6);
full2.Play(flute, 0, 4, "F#6", velocity: 0.6);
full2.Play(flute, 4, 4, "F#6", velocity: 0.6);
full2.Play(flute, 8, 4, "G6", velocity: 0.6);
full2.Play(flute, 12, 4, "A6", velocity: 0.6);
// full2, bar 2
full2.Play(flute, 16, 4, "A6", velocity: 0.6);
full2.Play(flute, 20, 4, "G6", velocity: 0.6);
full2.Play(flute, 24, 4, "F#6", velocity: 0.6);
full2.Play(flute, 28, 4, "E6", velocity: 0.6);
// full2, bar 3
full2.Play(flute, 32, 4, "D6", velocity: 0.6);
full2.Play(flute, 36, 4, "D6", velocity: 0.6);
full2.Play(flute, 40, 4, "E6", velocity: 0.6);
full2.Play(flute, 44, 4, "F#6", velocity: 0.6);
// full2, bar 4
full2.Play(flute, 48, 6, "E6", velocity: 0.6);
full2.Play(flute, 54, 2, "D6", velocity: 0.6);
full2.Play(flute, 56, 8, "D6", velocity: 0.6);
full2.Play(oboe, 0, 4, "F#5", velocity: 0.55);
full2.Play(oboe, 4, 4, "F#5", velocity: 0.55);
full2.Play(oboe, 8, 4, "G5", velocity: 0.55);
full2.Play(oboe, 12, 4, "A5", velocity: 0.55);
// full2, bar 2
full2.Play(oboe, 16, 4, "A5", velocity: 0.55);
full2.Play(oboe, 20, 4, "G5", velocity: 0.55);
full2.Play(oboe, 24, 4, "F#5", velocity: 0.55);
full2.Play(oboe, 28, 4, "E5", velocity: 0.55);
// full2, bar 3
full2.Play(oboe, 32, 4, "D5", velocity: 0.55);
full2.Play(oboe, 36, 4, "D5", velocity: 0.55);
full2.Play(oboe, 40, 4, "E5", velocity: 0.55);
full2.Play(oboe, 44, 4, "F#5", velocity: 0.55);
// full2, bar 4
full2.Play(oboe, 48, 6, "E5", velocity: 0.55);
full2.Play(oboe, 54, 2, "D5", velocity: 0.55);
full2.Play(oboe, 56, 8, "D5", velocity: 0.55);
full2.Play(horns, 0, 8, "D4 F#4 A4", velocity: 0.55);
full2.Play(horns, 8, 8, "D4 F#4 A4", velocity: 0.55);
// full2, bar 2
full2.Play(horns, 16, 8, "A3 E4 A4", velocity: 0.55);
full2.Play(horns, 24, 8, "C#4 E4 A4", velocity: 0.55);
// full2, bar 3
full2.Play(horns, 32, 8, "D4 F#4 A4", velocity: 0.55);
full2.Play(horns, 40, 8, "G3 D4 B4", velocity: 0.55);
// full2, bar 4
full2.Play(horns, 48, 8, "A3 E4 G4", velocity: 0.55);
full2.Play(horns, 56, 8, "D4 F#4 A4", velocity: 0.55);
full2.Play(trumpet, 0, 4, "F#4", velocity: 0.75);
full2.Play(trumpet, 4, 4, "F#4", velocity: 0.75);
full2.Play(trumpet, 8, 4, "G4", velocity: 0.75);
full2.Play(trumpet, 12, 4, "A4", velocity: 0.75);
// full2, bar 2
full2.Play(trumpet, 16, 4, "A4", velocity: 0.75);
full2.Play(trumpet, 20, 4, "G4", velocity: 0.75);
full2.Play(trumpet, 24, 4, "F#4", velocity: 0.75);
full2.Play(trumpet, 28, 4, "E4", velocity: 0.75);
// full2, bar 3
full2.Play(trumpet, 32, 4, "D4", velocity: 0.75);
full2.Play(trumpet, 36, 4, "D4", velocity: 0.75);
full2.Play(trumpet, 40, 4, "E4", velocity: 0.75);
full2.Play(trumpet, 44, 4, "F#4", velocity: 0.75);
// full2, bar 4
full2.Play(trumpet, 48, 6, "E4", velocity: 0.75);
full2.Play(trumpet, 54, 2, "D4", velocity: 0.75);
full2.Play(trumpet, 56, 8, "D4", velocity: 0.75);
full2.Play(trombones, 0, 8, "D3 F#3 A3", velocity: 0.5);
full2.Play(trombones, 8, 8, "D3 F#3 A3", velocity: 0.5);
// full2, bar 2
full2.Play(trombones, 16, 8, "A2 E3 A3", velocity: 0.5);
full2.Play(trombones, 24, 8, "C#3 E3 A3", velocity: 0.5);
// full2, bar 3
full2.Play(trombones, 32, 8, "D3 F#3 A3", velocity: 0.5);
full2.Play(trombones, 40, 8, "G2 D3 B3", velocity: 0.5);
// full2, bar 4
full2.Play(trombones, 48, 8, "A2 E3 G3", velocity: 0.5);
full2.Play(trombones, 56, 8, "D3 F#3 A3", velocity: 0.5);
full2.Play(tuba, 0, 8, "D3", velocity: 0.6);
full2.Play(tuba, 8, 8, "D3", velocity: 0.6);
// full2, bar 2
full2.Play(tuba, 16, 8, "A2", velocity: 0.6);
full2.Play(tuba, 24, 8, "A2", velocity: 0.6);
// full2, bar 3
full2.Play(tuba, 32, 8, "D3", velocity: 0.6);
full2.Play(tuba, 40, 8, "G2", velocity: 0.6);
// full2, bar 4
full2.Play(tuba, 48, 8, "A2", velocity: 0.6);
full2.Play(tuba, 56, 8, "D3", velocity: 0.6);

// Pattern full3
var full3 = song.Pattern(bars: 4);
full3.Play(violins, 0, 4, "E5", velocity: 0.9);
full3.Play(violins, 4, 4, "E5", velocity: 0.9);
full3.Play(violins, 8, 4, "F#5", velocity: 0.9);
full3.Play(violins, 12, 4, "D5", velocity: 0.9);
// full3, bar 2
full3.Play(violins, 16, 4, "E5", velocity: 0.9);
full3.Play(violins, 20, 2, "F#5", velocity: 0.9);
full3.Play(violins, 22, 2, "G5", velocity: 0.9);
full3.Play(violins, 24, 4, "F#5", velocity: 0.9);
full3.Play(violins, 28, 4, "D5", velocity: 0.9);
// full3, bar 3
full3.Play(violins, 32, 4, "E5", velocity: 0.9);
full3.Play(violins, 36, 2, "F#5", velocity: 0.9);
full3.Play(violins, 38, 2, "G5", velocity: 0.9);
full3.Play(violins, 40, 4, "F#5", velocity: 0.9);
full3.Play(violins, 44, 4, "E5", velocity: 0.9);
// full3, bar 4
full3.Play(violins, 48, 4, "D5", velocity: 0.9);
full3.Play(violins, 52, 4, "E5", velocity: 0.9);
full3.Play(violins, 56, 8, "A4", velocity: 0.9);
full3.Play(violas, 0, 8, "A3 E4 A4", velocity: 0.5);
full3.Play(violas, 8, 8, "D4 F#4 A4", velocity: 0.5);
// full3, bar 2
full3.Play(violas, 16, 8, "A3 E4 G4", velocity: 0.5);
full3.Play(violas, 24, 8, "D4 F#4 A4", velocity: 0.5);
// full3, bar 3
full3.Play(violas, 32, 8, "A3 E4 G4", velocity: 0.5);
full3.Play(violas, 40, 8, "D4 F#4 A4", velocity: 0.5);
// full3, bar 4
full3.Play(violas, 48, 8, "D4 F#4 A4", velocity: 0.5);
full3.Play(violas, 56, 8, "A3 E4 A4", velocity: 0.5);
full3.Play(cellos, 0, 8, "A2", velocity: 0.6);
full3.Play(cellos, 8, 8, "D3", velocity: 0.6);
// full3, bar 2
full3.Play(cellos, 16, 8, "A2", velocity: 0.6);
full3.Play(cellos, 24, 8, "D3", velocity: 0.6);
// full3, bar 3
full3.Play(cellos, 32, 8, "A2", velocity: 0.6);
full3.Play(cellos, 40, 8, "D3", velocity: 0.6);
// full3, bar 4
full3.Play(cellos, 48, 8, "D3", velocity: 0.6);
full3.Play(cellos, 56, 8, "A2", velocity: 0.6);
full3.Play(basses, 0, 8, "A1", velocity: 0.6);
full3.Play(basses, 8, 8, "D2", velocity: 0.6);
// full3, bar 2
full3.Play(basses, 16, 8, "A1", velocity: 0.6);
full3.Play(basses, 24, 8, "D2", velocity: 0.6);
// full3, bar 3
full3.Play(basses, 32, 8, "A1", velocity: 0.6);
full3.Play(basses, 40, 8, "D2", velocity: 0.6);
// full3, bar 4
full3.Play(basses, 48, 8, "D2", velocity: 0.6);
full3.Play(basses, 56, 8, "A1", velocity: 0.6);
full3.Play(flute, 0, 4, "E6", velocity: 0.6);
full3.Play(flute, 4, 4, "E6", velocity: 0.6);
full3.Play(flute, 8, 4, "F#6", velocity: 0.6);
full3.Play(flute, 12, 4, "D6", velocity: 0.6);
// full3, bar 2
full3.Play(flute, 16, 4, "E6", velocity: 0.6);
full3.Play(flute, 20, 2, "F#6", velocity: 0.6);
full3.Play(flute, 22, 2, "G6", velocity: 0.6);
full3.Play(flute, 24, 4, "F#6", velocity: 0.6);
full3.Play(flute, 28, 4, "D6", velocity: 0.6);
// full3, bar 3
full3.Play(flute, 32, 4, "E6", velocity: 0.6);
full3.Play(flute, 36, 2, "F#6", velocity: 0.6);
full3.Play(flute, 38, 2, "G6", velocity: 0.6);
full3.Play(flute, 40, 4, "F#6", velocity: 0.6);
full3.Play(flute, 44, 4, "E6", velocity: 0.6);
// full3, bar 4
full3.Play(flute, 48, 4, "D6", velocity: 0.6);
full3.Play(flute, 52, 4, "E6", velocity: 0.6);
full3.Play(flute, 56, 8, "A5", velocity: 0.6);
full3.Play(oboe, 0, 4, "E5", velocity: 0.55);
full3.Play(oboe, 4, 4, "E5", velocity: 0.55);
full3.Play(oboe, 8, 4, "F#5", velocity: 0.55);
full3.Play(oboe, 12, 4, "D5", velocity: 0.55);
// full3, bar 2
full3.Play(oboe, 16, 4, "E5", velocity: 0.55);
full3.Play(oboe, 20, 2, "F#5", velocity: 0.55);
full3.Play(oboe, 22, 2, "G5", velocity: 0.55);
full3.Play(oboe, 24, 4, "F#5", velocity: 0.55);
full3.Play(oboe, 28, 4, "D5", velocity: 0.55);
// full3, bar 3
full3.Play(oboe, 32, 4, "E5", velocity: 0.55);
full3.Play(oboe, 36, 2, "F#5", velocity: 0.55);
full3.Play(oboe, 38, 2, "G5", velocity: 0.55);
full3.Play(oboe, 40, 4, "F#5", velocity: 0.55);
full3.Play(oboe, 44, 4, "E5", velocity: 0.55);
// full3, bar 4
full3.Play(oboe, 48, 4, "D5", velocity: 0.55);
full3.Play(oboe, 52, 4, "E5", velocity: 0.55);
full3.Play(oboe, 56, 8, "A4", velocity: 0.55);
full3.Play(horns, 0, 8, "A3 E4 A4", velocity: 0.55);
full3.Play(horns, 8, 8, "D4 F#4 A4", velocity: 0.55);
// full3, bar 2
full3.Play(horns, 16, 8, "A3 E4 G4", velocity: 0.55);
full3.Play(horns, 24, 8, "D4 F#4 A4", velocity: 0.55);
// full3, bar 3
full3.Play(horns, 32, 8, "A3 E4 G4", velocity: 0.55);
full3.Play(horns, 40, 8, "D4 F#4 A4", velocity: 0.55);
// full3, bar 4
full3.Play(horns, 48, 8, "D4 F#4 A4", velocity: 0.55);
full3.Play(horns, 56, 8, "A3 E4 A4", velocity: 0.55);
full3.Play(trumpet, 0, 4, "E4", velocity: 0.75);
full3.Play(trumpet, 4, 4, "E4", velocity: 0.75);
full3.Play(trumpet, 8, 4, "F#4", velocity: 0.75);
full3.Play(trumpet, 12, 4, "D4", velocity: 0.75);
// full3, bar 2
full3.Play(trumpet, 16, 4, "E4", velocity: 0.75);
full3.Play(trumpet, 20, 2, "F#4", velocity: 0.75);
full3.Play(trumpet, 22, 2, "G4", velocity: 0.75);
full3.Play(trumpet, 24, 4, "F#4", velocity: 0.75);
full3.Play(trumpet, 28, 4, "D4", velocity: 0.75);
// full3, bar 3
full3.Play(trumpet, 32, 4, "E4", velocity: 0.75);
full3.Play(trumpet, 36, 2, "F#4", velocity: 0.75);
full3.Play(trumpet, 38, 2, "G4", velocity: 0.75);
full3.Play(trumpet, 40, 4, "F#4", velocity: 0.75);
full3.Play(trumpet, 44, 4, "E4", velocity: 0.75);
// full3, bar 4
full3.Play(trumpet, 48, 4, "D4", velocity: 0.75);
full3.Play(trumpet, 52, 4, "E4", velocity: 0.75);
full3.Play(trumpet, 56, 8, "A3", velocity: 0.75);
full3.Play(trombones, 0, 8, "A2 E3 A3", velocity: 0.5);
full3.Play(trombones, 8, 8, "D3 F#3 A3", velocity: 0.5);
// full3, bar 2
full3.Play(trombones, 16, 8, "A2 E3 G3", velocity: 0.5);
full3.Play(trombones, 24, 8, "D3 F#3 A3", velocity: 0.5);
// full3, bar 3
full3.Play(trombones, 32, 8, "A2 E3 G3", velocity: 0.5);
full3.Play(trombones, 40, 8, "D3 F#3 A3", velocity: 0.5);
// full3, bar 4
full3.Play(trombones, 48, 8, "D3 F#3 A3", velocity: 0.5);
full3.Play(trombones, 56, 8, "A2 E3 A3", velocity: 0.5);
full3.Play(tuba, 0, 8, "A2", velocity: 0.6);
full3.Play(tuba, 8, 8, "D3", velocity: 0.6);
// full3, bar 2
full3.Play(tuba, 16, 8, "A2", velocity: 0.6);
full3.Play(tuba, 24, 8, "D3", velocity: 0.6);
// full3, bar 3
full3.Play(tuba, 32, 8, "A2", velocity: 0.6);
full3.Play(tuba, 40, 8, "D3", velocity: 0.6);
// full3, bar 4
full3.Play(tuba, 48, 8, "D3", velocity: 0.6);
full3.Play(tuba, 56, 8, "A2", velocity: 0.6);

// Pattern full4
var full4 = song.Pattern(bars: 4);
full4.Play(violins, 0, 4, "F#5", velocity: 0.9);
full4.Play(violins, 4, 4, "F#5", velocity: 0.9);
full4.Play(violins, 8, 4, "G5", velocity: 0.9);
full4.Play(violins, 12, 4, "A5", velocity: 0.9);
// full4, bar 2
full4.Play(violins, 16, 4, "A5", velocity: 0.9);
full4.Play(violins, 20, 4, "G5", velocity: 0.9);
full4.Play(violins, 24, 4, "F#5", velocity: 0.9);
full4.Play(violins, 28, 4, "E5", velocity: 0.9);
// full4, bar 3
full4.Play(violins, 32, 4, "D5", velocity: 0.9);
full4.Play(violins, 36, 4, "D5", velocity: 0.9);
full4.Play(violins, 40, 4, "E5", velocity: 0.9);
full4.Play(violins, 44, 4, "F#5", velocity: 0.9);
// full4, bar 4
full4.Play(violins, 48, 6, "E5", velocity: 0.9);
full4.Play(violins, 54, 2, "D5", velocity: 0.9);
full4.Play(violins, 56, 8, "D5", velocity: 0.9);
full4.Play(violas, 0, 8, "D4 F#4 A4", velocity: 0.5);
full4.Play(violas, 8, 8, "D4 F#4 A4", velocity: 0.5);
// full4, bar 2
full4.Play(violas, 16, 8, "A3 E4 A4", velocity: 0.5);
full4.Play(violas, 24, 8, "C#4 E4 A4", velocity: 0.5);
// full4, bar 3
full4.Play(violas, 32, 8, "D4 F#4 A4", velocity: 0.5);
full4.Play(violas, 40, 8, "G3 D4 B4", velocity: 0.5);
// full4, bar 4
full4.Play(violas, 48, 8, "A3 E4 G4", velocity: 0.5);
full4.Play(violas, 56, 8, "D4 F#4 A4", velocity: 0.5);
full4.Play(cellos, 0, 8, "D3", velocity: 0.6);
full4.Play(cellos, 8, 8, "D3", velocity: 0.6);
// full4, bar 2
full4.Play(cellos, 16, 8, "A2", velocity: 0.6);
full4.Play(cellos, 24, 8, "A2", velocity: 0.6);
// full4, bar 3
full4.Play(cellos, 32, 8, "D3", velocity: 0.6);
full4.Play(cellos, 40, 8, "G2", velocity: 0.6);
// full4, bar 4
full4.Play(cellos, 48, 8, "A2", velocity: 0.6);
full4.Play(cellos, 56, 8, "D3", velocity: 0.6);
full4.Play(basses, 0, 8, "D2", velocity: 0.6);
full4.Play(basses, 8, 8, "D2", velocity: 0.6);
// full4, bar 2
full4.Play(basses, 16, 8, "A1", velocity: 0.6);
full4.Play(basses, 24, 8, "A1", velocity: 0.6);
// full4, bar 3
full4.Play(basses, 32, 8, "D2", velocity: 0.6);
full4.Play(basses, 40, 8, "G1", velocity: 0.6);
// full4, bar 4
full4.Play(basses, 48, 8, "A1", velocity: 0.6);
full4.Play(basses, 56, 8, "D2", velocity: 0.6);
full4.Play(flute, 0, 4, "F#6", velocity: 0.6);
full4.Play(flute, 4, 4, "F#6", velocity: 0.6);
full4.Play(flute, 8, 4, "G6", velocity: 0.6);
full4.Play(flute, 12, 4, "A6", velocity: 0.6);
// full4, bar 2
full4.Play(flute, 16, 4, "A6", velocity: 0.6);
full4.Play(flute, 20, 4, "G6", velocity: 0.6);
full4.Play(flute, 24, 4, "F#6", velocity: 0.6);
full4.Play(flute, 28, 4, "E6", velocity: 0.6);
// full4, bar 3
full4.Play(flute, 32, 4, "D6", velocity: 0.6);
full4.Play(flute, 36, 4, "D6", velocity: 0.6);
full4.Play(flute, 40, 4, "E6", velocity: 0.6);
full4.Play(flute, 44, 4, "F#6", velocity: 0.6);
// full4, bar 4
full4.Play(flute, 48, 6, "E6", velocity: 0.6);
full4.Play(flute, 54, 2, "D6", velocity: 0.6);
full4.Play(flute, 56, 8, "D6", velocity: 0.6);
full4.Play(oboe, 0, 4, "F#5", velocity: 0.55);
full4.Play(oboe, 4, 4, "F#5", velocity: 0.55);
full4.Play(oboe, 8, 4, "G5", velocity: 0.55);
full4.Play(oboe, 12, 4, "A5", velocity: 0.55);
// full4, bar 2
full4.Play(oboe, 16, 4, "A5", velocity: 0.55);
full4.Play(oboe, 20, 4, "G5", velocity: 0.55);
full4.Play(oboe, 24, 4, "F#5", velocity: 0.55);
full4.Play(oboe, 28, 4, "E5", velocity: 0.55);
// full4, bar 3
full4.Play(oboe, 32, 4, "D5", velocity: 0.55);
full4.Play(oboe, 36, 4, "D5", velocity: 0.55);
full4.Play(oboe, 40, 4, "E5", velocity: 0.55);
full4.Play(oboe, 44, 4, "F#5", velocity: 0.55);
// full4, bar 4
full4.Play(oboe, 48, 6, "E5", velocity: 0.55);
full4.Play(oboe, 54, 2, "D5", velocity: 0.55);
full4.Play(oboe, 56, 8, "D5", velocity: 0.55);
full4.Play(horns, 0, 8, "D4 F#4 A4", velocity: 0.55);
full4.Play(horns, 8, 8, "D4 F#4 A4", velocity: 0.55);
// full4, bar 2
full4.Play(horns, 16, 8, "A3 E4 A4", velocity: 0.55);
full4.Play(horns, 24, 8, "C#4 E4 A4", velocity: 0.55);
// full4, bar 3
full4.Play(horns, 32, 8, "D4 F#4 A4", velocity: 0.55);
full4.Play(horns, 40, 8, "G3 D4 B4", velocity: 0.55);
// full4, bar 4
full4.Play(horns, 48, 8, "A3 E4 G4", velocity: 0.55);
full4.Play(horns, 56, 8, "D4 F#4 A4", velocity: 0.55);
full4.Play(trumpet, 0, 4, "F#4", velocity: 0.75);
full4.Play(trumpet, 4, 4, "F#4", velocity: 0.75);
full4.Play(trumpet, 8, 4, "G4", velocity: 0.75);
full4.Play(trumpet, 12, 4, "A4", velocity: 0.75);
// full4, bar 2
full4.Play(trumpet, 16, 4, "A4", velocity: 0.75);
full4.Play(trumpet, 20, 4, "G4", velocity: 0.75);
full4.Play(trumpet, 24, 4, "F#4", velocity: 0.75);
full4.Play(trumpet, 28, 4, "E4", velocity: 0.75);
// full4, bar 3
full4.Play(trumpet, 32, 4, "D4", velocity: 0.75);
full4.Play(trumpet, 36, 4, "D4", velocity: 0.75);
full4.Play(trumpet, 40, 4, "E4", velocity: 0.75);
full4.Play(trumpet, 44, 4, "F#4", velocity: 0.75);
// full4, bar 4
full4.Play(trumpet, 48, 6, "E4", velocity: 0.75);
full4.Play(trumpet, 54, 2, "D4", velocity: 0.75);
full4.Play(trumpet, 56, 8, "D4", velocity: 0.75);
full4.Play(trombones, 0, 8, "D3 F#3 A3", velocity: 0.5);
full4.Play(trombones, 8, 8, "D3 F#3 A3", velocity: 0.5);
// full4, bar 2
full4.Play(trombones, 16, 8, "A2 E3 A3", velocity: 0.5);
full4.Play(trombones, 24, 8, "C#3 E3 A3", velocity: 0.5);
// full4, bar 3
full4.Play(trombones, 32, 8, "D3 F#3 A3", velocity: 0.5);
full4.Play(trombones, 40, 8, "G2 D3 B3", velocity: 0.5);
// full4, bar 4
full4.Play(trombones, 48, 8, "A2 E3 G3", velocity: 0.5);
full4.Play(trombones, 56, 8, "D3 F#3 A3", velocity: 0.5);
full4.Play(tuba, 0, 8, "D3", velocity: 0.6);
full4.Play(tuba, 8, 8, "D3", velocity: 0.6);
// full4, bar 2
full4.Play(tuba, 16, 8, "A2", velocity: 0.6);
full4.Play(tuba, 24, 8, "A2", velocity: 0.6);
// full4, bar 3
full4.Play(tuba, 32, 8, "D3", velocity: 0.6);
full4.Play(tuba, 40, 8, "G2", velocity: 0.6);
// full4, bar 4
full4.Play(tuba, 48, 8, "A2", velocity: 0.6);
full4.Play(tuba, 56, 8, "D3", velocity: 0.6);

// The arrangement: the patterns in the order they play (48 bars, 2:00)
song.Arrange(low1, low2, low3, low4, middle1, middle2, middle3, middle4,
    full1, full2, full3, full4);

// The master: volume, and how much reverb and delay come back
song.Volume = 1;
song.Reverb = 0.9;

song.Play();
