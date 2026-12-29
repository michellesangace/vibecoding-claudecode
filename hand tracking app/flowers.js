// STEP 4: every note plants a flower, which grows until you let go.

// ---------- Settings you can change ----------
const START_SIZE = 10;    // how wide a new flower is, in pixels
const GROW_SPEED = 30;    // how many pixels wider it gets each second
const GROUND_HEIGHT = 60; // flowers are planted in this strip at the bottom
const STEM_COLOR = "seagreen";
const CENTER_COLOR = "gold";
const PETAL_COLORS = ["hotpink", "tomato", "orange", "plum", "white", "skyblue"];

// The flower shapes to pick from. Each one is a function further down.
const SHAPES = [drawRoundFlower, drawDaisy, drawTulip];

// ---------- Things we need to remember ----------
let flowers = []; // every flower in the field
const growingFinger = { Left: null, Right: null }; // the finger each hand holds
const growingFlower = { Left: null, Right: null }; // the flower it is growing

// ---------- Planting and growing ----------

// draw() calls this for each hand on EVERY picture, just like updateNote().
function updateFlower(side, finger) {
  // Did this hand start, stop or change its pinch?
  if (finger !== growingFinger[side]) {
    growingFinger[side] = finger;
    growingFlower[side] = finger === null ? null : plantFlower();
  }

  // Still holding? Then grow. deltaTime comes from p5.js: it is the time since
  // the last picture, in milliseconds. The limit of 100 avoids a sudden jump
  // after a long pause.
  const flower = growingFlower[side];
  if (flower) {
    const seconds = min(deltaTime, 100) / 1000;
    flower.size += GROW_SPEED * seconds;
  }
}

// Make a random flower, add it to the field, and give it back
function plantFlower() {
  const flower = {
    x: random(width),
    y: random(height - GROUND_HEIGHT, height), // where the stem meets the ground
    shape: random(SHAPES),
    color: random(PETAL_COLORS),
    size: START_SIZE,
  };
  flowers.push(flower);
  return flower;
}

function stopGrowing() {
  updateFlower("Left", null);
  updateFlower("Right", null);
}

function clearFlowers() {
  flowers = [];
  // Forget flowers that are still growing. The next pinch plants a new one.
  growingFlower.Left = null;
  growingFlower.Right = null;
}

// ---------- Drawing ----------

// The webcam covers everything on each picture, so we draw every flower again
function drawFlowers() {
  for (const flower of flowers) {
    const stemHeight = flower.size * 1.5;

    push();
    translate(flower.x, flower.y); // now (0, 0) is where the stem starts

    stroke(STEM_COLOR);
    strokeWeight(flower.size * 0.08);
    line(0, 0, 0, -stemHeight);

    translate(0, -stemHeight); // now (0, 0) is the top of the stem
    noStroke();
    flower.shape(flower.size, flower.color);
    pop();
  }
}

// Each shape draws a flower head around (0, 0), about "size" pixels wide.
// Later, you can replace these with your own drawings.

function drawRoundFlower(size, petalColor) {
  fill(petalColor);
  for (let i = 0; i < 5; i++) {
    push();
    rotate((TWO_PI / 5) * i); // turn a bit further for each petal
    circle(0, -size * 0.28, size * 0.42);
    pop();
  }
  fill(CENTER_COLOR);
  circle(0, 0, size * 0.3);
}

function drawDaisy(size, petalColor) {
  fill(petalColor);
  for (let i = 0; i < 10; i++) {
    push();
    rotate((TWO_PI / 10) * i);
    ellipse(0, -size * 0.32, size * 0.14, size * 0.36);
    pop();
  }
  fill(CENTER_COLOR);
  circle(0, 0, size * 0.3);
}

function drawTulip(size, petalColor) {
  fill(petalColor);
  arc(0, -size * 0.3, size * 0.8, size * 0.9, 0, PI); // the cup
  triangle(-size * 0.4, -size * 0.29, -size * 0.3, -size * 0.7, 0, -size * 0.29);
  triangle(-size * 0.2, -size * 0.29, 0, -size * 0.8, size * 0.2, -size * 0.29);
  triangle(0, -size * 0.29, size * 0.3, -size * 0.7, size * 0.4, -size * 0.29);
}
