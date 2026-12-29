// STEP 3: play a note while the thumb touches a finger.

// ---------- Settings you can change ----------
// Each hand has four notes. The numbers are the fingertip dots:
// 8 = index, 12 = middle, 16 = ring, 20 = pinky.
// The letter is the note, and the number after it is how high it is.
const NOTES = {
  Left:  { 8: "C4", 12: "D4", 16: "E4", 20: "G4" },
  Right: { 8: "C5", 12: "D5", 16: "E5", 20: "G5" },
};

// ---------- Things we need to remember ----------
let soundIsOn = false;
const synths = {}; // one instrument for each hand
const playing = { Left: null, Right: null }; // the note each hand plays now

// Browsers only allow sound after a click, so the Start button runs this.
async function startSound() {
  await Tone.start();

  // Make the instruments the first time only, then keep using them
  if (!synths.Left) {
    synths.Left = makeSynth();
    synths.Right = makeSynth();
  }
  soundIsOn = true;
}

// The Stop button runs this.
function stopSound() {
  stopAllNotes();
  soundIsOn = false;
}

function stopAllNotes() {
  updateNote("Left", null);
  updateNote("Right", null);
}

function makeSynth() {
  return new Tone.Synth({
    oscillator: { type: "triangle" }, // a soft, round tone
    envelope: {
      attack: 0.05, // seconds to fade in
      decay: 0.1,   // seconds to settle to the holding volume
      sustain: 0.8, // how loud the note stays while you hold (0 to 1)
      release: 0.5, // seconds to fade out after you let go
    },
    volume: -10, // a little quieter, so that two notes fit together
  }).toDestination(); // send the sound to the speakers
}

// draw() calls this for each hand on EVERY picture.
// "side" is "Left" or "Right". "finger" is 8, 12, 16, 20, or null.
function updateNote(side, finger) {
  if (!soundIsOn) return;

  const note = finger === null ? null : NOTES[side][finger];

  // Same as last time? Then do nothing, and let the note keep going.
  if (note === playing[side]) return;

  if (note === null) {
    synths[side].triggerRelease(); // let go of the key
  } else {
    synths[side].triggerAttack(note); // press the key
  }

  playing[side] = note; // remember it for the next picture
}

// draw() pauses when you switch to another tab, so it can't stop the notes.
// This stops them instead.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopAllNotes();
});
