// PetarByte Beats: this song, written as C# code.
// Channels are the sounds, patterns are a few bars each, the arrangement plays them in order.
var song = new Song(bpm: 50, swing: 0, key: "C# major");

// Channels: one sound each, with its mixer settings below it
var oboe = song.Instrument(Instruments.Oboe);
oboe.Volume = 0.75;
oboe.Reverb = 0.5;
var clarinet = song.Instrument(Instruments.Clarinet);
clarinet.Volume = 0.5;
clarinet.Reverb = 0.5;
var bassoon = song.Instrument(Instruments.Bassoon);
bassoon.Volume = 0.5;
bassoon.Reverb = 0.45;
var horns = song.Instrument(Instruments.FrenchHorn);
horns.Volume = 0.55;
horns.Reverb = 0.5;
var violins = song.Instrument(Instruments.Violins);
violins.Volume = 0.55;
violins.Reverb = 0.5;
var violas = song.Instrument(Instruments.Violas);
violas.Volume = 0.5;
violas.Reverb = 0.5;
var cellos = song.Instrument(Instruments.Cellos);
cellos.Volume = 0.55;
cellos.Reverb = 0.5;
var basses = song.Instrument(Instruments.DoubleBass);
basses.Volume = 0.5;
basses.Reverb = 0.45;

// Pattern chorale: Hits(drum, steps) with x = hit, X = loud, . = rest. Play(instrument, step, length, notes).
var chorale = song.Pattern(bars: 4);
chorale.Play(clarinet, 0, 16, "C#4 F4 G#4", velocity: 0.4);
// chorale, bar 2
chorale.Play(clarinet, 16, 8, "F#3 C#4 A#4", velocity: 0.4);
chorale.Play(clarinet, 24, 8, "C#4 F4 G#4", velocity: 0.4);
// chorale, bar 3
chorale.Play(clarinet, 32, 8, "G#3 D#4 C5", velocity: 0.4);
chorale.Play(clarinet, 40, 8, "G#3 D#4 F#4", velocity: 0.4);
// chorale, bar 4
chorale.Play(clarinet, 48, 16, "C#4 F4 G#4", velocity: 0.4);
chorale.Play(bassoon, 0, 16, "C#3", velocity: 0.5);
// chorale, bar 2
chorale.Play(bassoon, 16, 8, "F#2", velocity: 0.5);
chorale.Play(bassoon, 24, 8, "C#3", velocity: 0.5);
// chorale, bar 3
chorale.Play(bassoon, 32, 8, "G#2", velocity: 0.5);
chorale.Play(bassoon, 40, 8, "G#2", velocity: 0.5);
// chorale, bar 4
chorale.Play(bassoon, 48, 16, "C#3", velocity: 0.5);
chorale.Play(horns, 0, 16, "C#4 F4 G#4", velocity: 0.5);
// chorale, bar 2
chorale.Play(horns, 16, 8, "F#3 C#4 A#4", velocity: 0.5);
chorale.Play(horns, 24, 8, "C#4 F4 G#4", velocity: 0.5);
// chorale, bar 3
chorale.Play(horns, 32, 8, "G#3 D#4 C5", velocity: 0.5);
chorale.Play(horns, 40, 8, "G#3 D#4 F#4", velocity: 0.5);
// chorale, bar 4
chorale.Play(horns, 48, 16, "C#4 F4 G#4", velocity: 0.5);

// Pattern tune1
var tune1 = song.Pattern(bars: 4);
tune1.Play(oboe, 0, 6, "F4");
tune1.Play(oboe, 6, 2, "G#4");
tune1.Play(oboe, 8, 8, "G#4");
// tune1, bar 2
tune1.Play(oboe, 16, 6, "F4");
tune1.Play(oboe, 22, 2, "D#4");
tune1.Play(oboe, 24, 8, "C#4");
// tune1, bar 3
tune1.Play(oboe, 32, 6, "D#4");
tune1.Play(oboe, 38, 2, "F4");
tune1.Play(oboe, 40, 6, "G#4");
tune1.Play(oboe, 46, 2, "F4");
// tune1, bar 4
tune1.Play(oboe, 48, 16, "D#4");
tune1.Play(clarinet, 0, 16, "C#4 F4 G#4", velocity: 0.4);
// tune1, bar 2
tune1.Play(clarinet, 16, 8, "F#3 C#4 A#4", velocity: 0.4);
tune1.Play(clarinet, 24, 8, "C#4 F4 G#4", velocity: 0.4);
// tune1, bar 3
tune1.Play(clarinet, 32, 8, "G#3 D#4 C5", velocity: 0.4);
tune1.Play(clarinet, 40, 8, "C#4 F4 G#4", velocity: 0.4);
// tune1, bar 4
tune1.Play(clarinet, 48, 16, "G#3 D#4 F#4", velocity: 0.4);
tune1.Play(bassoon, 0, 16, "C#3", velocity: 0.45);
// tune1, bar 2
tune1.Play(bassoon, 16, 8, "F#2", velocity: 0.45);
tune1.Play(bassoon, 24, 8, "C#3", velocity: 0.45);
// tune1, bar 3
tune1.Play(bassoon, 32, 8, "G#2", velocity: 0.45);
tune1.Play(bassoon, 40, 8, "C#3", velocity: 0.45);
// tune1, bar 4
tune1.Play(bassoon, 48, 16, "G#2", velocity: 0.45);

// Pattern tune2
var tune2 = song.Pattern(bars: 4);
tune2.Play(oboe, 0, 6, "F4");
tune2.Play(oboe, 6, 2, "G#4");
tune2.Play(oboe, 8, 8, "G#4");
// tune2, bar 2
tune2.Play(oboe, 16, 6, "F4");
tune2.Play(oboe, 22, 2, "D#4");
tune2.Play(oboe, 24, 8, "C#4");
// tune2, bar 3
tune2.Play(oboe, 32, 6, "D#4");
tune2.Play(oboe, 38, 2, "F4");
tune2.Play(oboe, 40, 6, "D#4");
tune2.Play(oboe, 46, 2, "C#4");
// tune2, bar 4
tune2.Play(oboe, 48, 16, "C#4");
tune2.Play(clarinet, 0, 16, "C#4 F4 G#4", velocity: 0.4);
// tune2, bar 2
tune2.Play(clarinet, 16, 8, "F#3 C#4 A#4", velocity: 0.4);
tune2.Play(clarinet, 24, 8, "C#4 F4 G#4", velocity: 0.4);
// tune2, bar 3
tune2.Play(clarinet, 32, 8, "G#3 D#4 C5", velocity: 0.4);
tune2.Play(clarinet, 40, 8, "G#3 D#4 F#4", velocity: 0.4);
// tune2, bar 4
tune2.Play(clarinet, 48, 16, "C#4 F4 G#4", velocity: 0.4);
tune2.Play(bassoon, 0, 16, "C#3", velocity: 0.45);
// tune2, bar 2
tune2.Play(bassoon, 16, 8, "F#2", velocity: 0.45);
tune2.Play(bassoon, 24, 8, "C#3", velocity: 0.45);
// tune2, bar 3
tune2.Play(bassoon, 32, 8, "G#2", velocity: 0.45);
tune2.Play(bassoon, 40, 8, "G#2", velocity: 0.45);
// tune2, bar 4
tune2.Play(bassoon, 48, 16, "C#3", velocity: 0.45);

// Pattern strings1
var strings1 = song.Pattern(bars: 4);
strings1.Play(violins, 0, 6, "F5", velocity: 0.75);
strings1.Play(violins, 6, 2, "G#5", velocity: 0.75);
strings1.Play(violins, 8, 8, "G#5", velocity: 0.75);
// strings1, bar 2
strings1.Play(violins, 16, 6, "F5", velocity: 0.75);
strings1.Play(violins, 22, 2, "D#5", velocity: 0.75);
strings1.Play(violins, 24, 8, "C#5", velocity: 0.75);
// strings1, bar 3
strings1.Play(violins, 32, 6, "D#5", velocity: 0.75);
strings1.Play(violins, 38, 2, "F5", velocity: 0.75);
strings1.Play(violins, 40, 6, "G#5", velocity: 0.75);
strings1.Play(violins, 46, 2, "F5", velocity: 0.75);
// strings1, bar 4
strings1.Play(violins, 48, 16, "D#5", velocity: 0.75);
strings1.Play(violas, 0, 16, "C#4 F4 G#4", velocity: 0.45);
// strings1, bar 2
strings1.Play(violas, 16, 8, "F#3 C#4 A#4", velocity: 0.45);
strings1.Play(violas, 24, 8, "C#4 F4 G#4", velocity: 0.45);
// strings1, bar 3
strings1.Play(violas, 32, 8, "G#3 D#4 C5", velocity: 0.45);
strings1.Play(violas, 40, 8, "C#4 F4 G#4", velocity: 0.45);
// strings1, bar 4
strings1.Play(violas, 48, 16, "G#3 D#4 F#4", velocity: 0.45);
strings1.Play(cellos, 0, 16, "C#3", velocity: 0.5);
// strings1, bar 2
strings1.Play(cellos, 16, 8, "F#2", velocity: 0.5);
strings1.Play(cellos, 24, 8, "C#3", velocity: 0.5);
// strings1, bar 3
strings1.Play(cellos, 32, 8, "G#2", velocity: 0.5);
strings1.Play(cellos, 40, 8, "C#3", velocity: 0.5);
// strings1, bar 4
strings1.Play(cellos, 48, 16, "G#2", velocity: 0.5);
strings1.Play(basses, 0, 16, "C#2", velocity: 0.45);
// strings1, bar 2
strings1.Play(basses, 16, 8, "F#1", velocity: 0.45);
strings1.Play(basses, 24, 8, "C#2", velocity: 0.45);
// strings1, bar 3
strings1.Play(basses, 32, 8, "G#1", velocity: 0.45);
strings1.Play(basses, 40, 8, "C#2", velocity: 0.45);
// strings1, bar 4
strings1.Play(basses, 48, 16, "G#1", velocity: 0.45);

// Pattern strings2
var strings2 = song.Pattern(bars: 4);
strings2.Play(oboe, 0, 6, "F4", velocity: 0.5);
strings2.Play(oboe, 6, 2, "G#4", velocity: 0.5);
strings2.Play(oboe, 8, 8, "G#4", velocity: 0.5);
// strings2, bar 2
strings2.Play(oboe, 16, 6, "F4", velocity: 0.5);
strings2.Play(oboe, 22, 2, "D#4", velocity: 0.5);
strings2.Play(oboe, 24, 8, "C#4", velocity: 0.5);
// strings2, bar 3
strings2.Play(oboe, 32, 6, "D#4", velocity: 0.5);
strings2.Play(oboe, 38, 2, "F4", velocity: 0.5);
strings2.Play(oboe, 40, 6, "D#4", velocity: 0.5);
strings2.Play(oboe, 46, 2, "C#4", velocity: 0.5);
// strings2, bar 4
strings2.Play(oboe, 48, 16, "C#4", velocity: 0.5);
strings2.Play(horns, 0, 16, "C#4 F4 G#4", velocity: 0.35);
// strings2, bar 2
strings2.Play(horns, 16, 8, "F#3 C#4 A#4", velocity: 0.35);
strings2.Play(horns, 24, 8, "C#4 F4 G#4", velocity: 0.35);
// strings2, bar 3
strings2.Play(horns, 32, 8, "G#3 D#4 C5", velocity: 0.35);
strings2.Play(horns, 40, 8, "G#3 D#4 F#4", velocity: 0.35);
// strings2, bar 4
strings2.Play(horns, 48, 16, "C#4 F4 G#4", velocity: 0.35);
strings2.Play(violins, 0, 6, "F5", velocity: 0.75);
strings2.Play(violins, 6, 2, "G#5", velocity: 0.75);
strings2.Play(violins, 8, 8, "G#5", velocity: 0.75);
// strings2, bar 2
strings2.Play(violins, 16, 6, "F5", velocity: 0.75);
strings2.Play(violins, 22, 2, "D#5", velocity: 0.75);
strings2.Play(violins, 24, 8, "C#5", velocity: 0.75);
// strings2, bar 3
strings2.Play(violins, 32, 6, "D#5", velocity: 0.75);
strings2.Play(violins, 38, 2, "F5", velocity: 0.75);
strings2.Play(violins, 40, 6, "D#5", velocity: 0.75);
strings2.Play(violins, 46, 2, "C#5", velocity: 0.75);
// strings2, bar 4
strings2.Play(violins, 48, 16, "C#5", velocity: 0.75);
strings2.Play(violas, 0, 16, "C#4 F4 G#4", velocity: 0.45);
// strings2, bar 2
strings2.Play(violas, 16, 8, "F#3 C#4 A#4", velocity: 0.45);
strings2.Play(violas, 24, 8, "C#4 F4 G#4", velocity: 0.45);
// strings2, bar 3
strings2.Play(violas, 32, 8, "G#3 D#4 C5", velocity: 0.45);
strings2.Play(violas, 40, 8, "G#3 D#4 F#4", velocity: 0.45);
// strings2, bar 4
strings2.Play(violas, 48, 16, "C#4 F4 G#4", velocity: 0.45);
strings2.Play(cellos, 0, 16, "C#3", velocity: 0.5);
// strings2, bar 2
strings2.Play(cellos, 16, 8, "F#2", velocity: 0.5);
strings2.Play(cellos, 24, 8, "C#3", velocity: 0.5);
// strings2, bar 3
strings2.Play(cellos, 32, 8, "G#2", velocity: 0.5);
strings2.Play(cellos, 40, 8, "G#2", velocity: 0.5);
// strings2, bar 4
strings2.Play(cellos, 48, 16, "C#3", velocity: 0.5);
strings2.Play(basses, 0, 16, "C#2", velocity: 0.45);
// strings2, bar 2
strings2.Play(basses, 16, 8, "F#1", velocity: 0.45);
strings2.Play(basses, 24, 8, "C#2", velocity: 0.45);
// strings2, bar 3
strings2.Play(basses, 32, 8, "G#1", velocity: 0.45);
strings2.Play(basses, 40, 8, "G#1", velocity: 0.45);
// strings2, bar 4
strings2.Play(basses, 48, 16, "C#2", velocity: 0.45);

// The arrangement: the patterns in the order they play (24 bars, 1:55)
song.Arrange(chorale, tune1, tune2, strings1, strings2, chorale);

// The master: volume, and how much reverb and delay come back
song.Volume = 1;
song.Reverb = 0.9;

song.Play();
