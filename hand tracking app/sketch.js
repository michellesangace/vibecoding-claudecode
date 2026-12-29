// STEP 1: show the webcam with dots on both hands.
// STEP 2: notice when the thumb touches a finger (a pinch).
// STEP 3: play a note for each pinch (the sound code is in sound.js).
// STEP 4: grow a flower with each note (the flower code is in flowers.js).

// ---------- Settings you can change ----------
const VIDEO_WIDTH = 640;
const VIDEO_HEIGHT = 480;
const DOT_SIZE = 18;
const DOT_COLOR = "white";
const FINGERTIP_COLOR = "orange";
const PINCH_COLOR = "deeppink";
const MAX_HANDS = 2;

// How close counts as a pinch, compared with the size of the hand.
// Smaller = stricter, bigger = more relaxed.
const PINCH_DISTANCE = 0.2;

// ---------- Dot numbers on the hand ----------
const WRIST = 0;
const MIDDLE_KNUCKLE = 9;
const THUMB = 4;
const FINGERS = [8, 12, 16, 20]; // index, middle, ring, pinky

// ---------- Where MediaPipe's files live online ----------
const MEDIAPIPE = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0";
const HAND_MODEL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

// ---------- Things the whole sketch needs to remember ----------
let video;       // the webcam
let handTracker; // MediaPipe's hand finder (empty until it has loaded)
let message = "Loading hand tracking...";

// p5.js runs setup() ONCE, at the start.
function setup() {
  createCanvas(VIDEO_WIDTH, VIDEO_HEIGHT);

  // Ask for the webcam. This makes the browser show its permission question.
  video = createCapture({
    video: { width: VIDEO_WIDTH, height: VIDEO_HEIGHT },
    audio: false,
  });
  video.hide(); // hide the original video, because we draw our own copy

  loadHandTracker();

  // One button does both jobs: Start when we're stopped, Stop when we're on
  const button = select("#start-stop");
  button.mouseClicked(async () => {
    if (soundIsOn) {
      stopSound();
      stopGrowing();
      button.html("Start");
    } else {
      await startSound();
      button.html("Stop");
    }
  });

  select("#clear").mouseClicked(clearFlowers);
}

// "async" and "await" mean: this takes a while, so wait for each line
// to finish. The rest of the page keeps running in the meantime.
async function loadHandTracker() {
  try {
    const { FilesetResolver, HandLandmarker } = await import(
      `${MEDIAPIPE}/vision_bundle.mjs`
    );
    const files = await FilesetResolver.forVisionTasks(`${MEDIAPIPE}/wasm`);

    handTracker = await HandLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: HAND_MODEL },
      runningMode: "VIDEO",
      numHands: MAX_HANDS,
    });
  } catch (error) {
    console.error(error);
    message = "Hand tracking could not load. Check your internet and refresh.";
  }
}

// p5.js runs draw() AGAIN AND AGAIN, up to about 60 times per second.
function draw() {
  background(220);

  // The webcam has no picture yet (readyState 2 means "I have a picture")
  if (video.elt.readyState < 2) {
    showMessage("Waiting for your webcam. Please allow camera access.");
    return; // stop here, and try again on the next draw()
  }

  drawMirroredVideo();
  drawFlowers(); // before the next line, so the field stays after Stop

  // Not started, or stopped: show only the webcam, with no hand tracking
  if (!soundIsOn) return;

  if (!handTracker) {
    showMessage(message);
    return;
  }

  // Give MediaPipe the current picture. It also wants to know the time.
  const result = handTracker.detectForVideo(video.elt, performance.now());

  // result.landmarks is a list of hands: it can hold 0, 1 or 2 of them.
  // Each hand is checked on its own, so both can pinch at the same time.
  const pinches = { Left: null, Right: null };

  for (let i = 0; i < result.landmarks.length; i++) {
    const hand = result.landmarks[i];
    const side = result.handedness[i][0].categoryName; // "Left" or "Right"

    const pinchedFinger = findPinch(hand);
    drawDots(hand, pinchedFinger);

    if (pinchedFinger !== null) {
      pinches[side] = pinchedFinger;
    }
  }

  // Tell the notes and flowers what each hand is doing. A hand that isn't
  // pinching, or isn't in the picture, is still null here, so its note stops
  // and its flower stops growing.
  for (const side of ["Left", "Right"]) {
    updateNote(side, pinches[side]);
    updateFlower(side, pinches[side]);
  }
}

function drawMirroredVideo() {
  push();              // remember the normal drawing settings
  translate(width, 0); // move the starting point to the right edge
  scale(-1, 1);        // flip left and right
  image(video, 0, 0, width, height);
  pop();               // go back to the normal settings
}

// Which finger is touching the thumb?
// Gives back 8, 12, 16 or 20, or null if there is no pinch.
function findPinch(hand) {
  // Wrist to middle knuckle tells us how big the hand looks on screen
  const handSize = distanceBetween(hand[WRIST], hand[MIDDLE_KNUCKLE]);

  // Look at each finger, and remember the one closest to the thumb
  let closestFinger = null;
  let closestDistance = Infinity;

  for (const finger of FINGERS) {
    const distance = distanceBetween(hand[THUMB], hand[finger]);
    if (distance < closestDistance) {
      closestFinger = finger;
      closestDistance = distance;
    }
  }

  // Is the closest finger close enough to count?
  if (closestDistance < handSize * PINCH_DISTANCE) {
    return closestFinger;
  }
  return null;
}

// The distance in pixels between two points. dist() comes from p5.js.
function distanceBetween(pointA, pointB) {
  const a = toPixels(pointA);
  const b = toPixels(pointB);
  return dist(a.x, a.y, b.x, b.y);
}

// MediaPipe gives fractions from 0 to 1, so multiply to get pixels.
// "1 - x" mirrors the point, so that it matches the mirrored video.
function toPixels(point) {
  return {
    x: (1 - point.x) * width,
    y: point.y * height,
  };
}

function drawDots(hand, pinchedFinger) {
  noStroke();

  // A hand has 21 points, numbered 0 to 20
  for (let i = 0; i < hand.length; i++) {
    const { x, y } = toPixels(hand[i]);
    fill(chooseColor(i, pinchedFinger));
    circle(x, y, DOT_SIZE);
  }
}

function chooseColor(i, pinchedFinger) {
  const isPinching = pinchedFinger !== null;

  if (isPinching && (i === THUMB || i === pinchedFinger)) {
    return PINCH_COLOR;
  }
  if (i === THUMB || FINGERS.includes(i)) {
    return FINGERTIP_COLOR;
  }
  return DOT_COLOR;
}

function showMessage(words) {
  noStroke();
  fill(255);
  rect(0, height - 40, width, 40);
  fill(0);
  textAlign(CENTER, CENTER);
  textSize(16);
  text(words, width / 2, height - 20);
}

// draw() pauses when you switch to another tab, so it can't stop the notes
// and flowers. This stops them instead.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    stopAllNotes();
    stopGrowing();
  }
});
