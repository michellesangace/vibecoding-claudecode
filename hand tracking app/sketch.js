// STEP 1: show the webcam with numbered dots on one hand.

// ---------- Settings you can change ----------
const VIDEO_WIDTH = 640;
const VIDEO_HEIGHT = 480;
const DOT_SIZE = 18;
const DOT_COLOR = "white";
const NUMBER_COLOR = "black";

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
      numHands: 1,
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

  if (!handTracker) {
    showMessage(message);
    return;
  }

  // Give MediaPipe the current picture. It also wants to know the time.
  const result = handTracker.detectForVideo(video.elt, performance.now());

  // result.landmarks is a list of hands. It is empty if there is no hand.
  const hand = result.landmarks[0];
  if (hand) {
    drawDots(hand);
  }
}

function drawMirroredVideo() {
  push();              // remember the normal drawing settings
  translate(width, 0); // move the starting point to the right edge
  scale(-1, 1);        // flip left and right
  image(video, 0, 0, width, height);
  pop();               // go back to the normal settings
}

function drawDots(hand) {
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(10);

  // A hand has 21 points, numbered 0 to 20
  for (let i = 0; i < hand.length; i++) {
    const point = hand[i];

    // MediaPipe gives fractions from 0 to 1, so multiply to get pixels.
    // "1 - x" mirrors the dot, so that it matches the mirrored video.
    const x = (1 - point.x) * width;
    const y = point.y * height;

    fill(DOT_COLOR);
    circle(x, y, DOT_SIZE);
    fill(NUMBER_COLOR);
    text(i, x, y);
  }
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
