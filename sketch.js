const CELL_SIZE = 28;
const NOISE_SCALE = 0.0075;
const MOUSE_RADIUS = 165;

const FIELD_MODES = [
  { id: "noise", label: "نویز" },
  { id: "spiral", label: "مارپیچ" },
  { id: "wave", label: "موجی" }
];

const PALETTES = [
  { name: "اقیانوس", c1: [88, 166, 255], c2: [121, 242, 192] },
  { name: "غروب", c1: [255, 123, 114], c2: [255, 209, 102] },
  { name: "بنفش", c1: [188, 140, 255], c2: [102, 227, 255] }
];

let cols = 0;
let rows = 0;
let flowAngles = [];
let particles = [];
let zOff = 0;

let modeIndex = 0;
let showVectors = false;
let isPaused = false;
let paletteIndex = 0;

let maxSpeed = 2.2;
let trailAlpha = 20;

let countSlider, speedSlider, trailSlider;
let countVal, speedVal, trailVal;
let modeBtn, gridBtn, paletteBtn, pauseBtn, saveBtn, clearBtn, fpsBadge;

function setup() {
  createCanvas(windowWidth, windowHeight);
  background(13, 17, 23);

  countSlider = document.getElementById("countSlider");
  speedSlider = document.getElementById("speedSlider");
  trailSlider = document.getElementById("trailSlider");

  countVal = document.getElementById("countVal");
  speedVal = document.getElementById("speedVal");
  trailVal = document.getElementById("trailVal");

  modeBtn = document.getElementById("modeBtn");
  gridBtn = document.getElementById("gridBtn");
  paletteBtn = document.getElementById("paletteBtn");
  pauseBtn = document.getElementById("pauseBtn");
  saveBtn = document.getElementById("saveBtn");
  clearBtn = document.getElementById("clearBtn");
  fpsBadge = document.getElementById("fpsBadge");

  maxSpeed = Number(speedSlider.value);
  trailAlpha = Number(trailSlider.value);

  countSlider.addEventListener("input", () => {
    countVal.textContent = countSlider.value;
    syncParticles(Number(countSlider.value));
  });

  speedSlider.addEventListener("input", () => {
    maxSpeed = Number(speedSlider.value);
    speedVal.textContent = maxSpeed.toFixed(1);
  });

  trailSlider.addEventListener("input", () => {
    trailAlpha = Number(trailSlider.value);
    trailVal.textContent = String(trailAlpha);
  });

  modeBtn.addEventListener("click", () => {
    modeIndex = (modeIndex + 1) % FIELD_MODES.length;
    modeBtn.textContent = "میدان: " + FIELD_MODES[modeIndex].label;
    if (isPaused) redraw();
  });

  gridBtn.addEventListener("click", () => {
    showVectors = !showVectors;
    gridBtn.textContent = showVectors ? "بردارها: روشن" : "بردارها: خاموش";
    if (isPaused) redraw();
  });

  paletteBtn.addEventListener("click", () => {
    paletteIndex = (paletteIndex + 1) % PALETTES.length;
    paletteBtn.textContent = "رنگ: " + PALETTES[paletteIndex].name;
    if (isPaused) redraw();
  });

  pauseBtn.addEventListener("click", togglePause);

  saveBtn.addEventListener("click", () => {
    saveCanvas("flowfield-simulation", "png");
  });

  clearBtn.addEventListener("click", clearCanvasLayer);

  initGrid();
  syncParticles(Number(countSlider.value));
}

function clearCanvasLayer() {
  background(13, 17, 23);
}

function togglePause() {
  isPaused = !isPaused;
  pauseBtn.textContent = isPaused ? "ادامه (Space)" : "توقف (Space)";
  if (isPaused) {
    noLoop();
  } else {
    loop();
  }
}

function keyPressed() {
  if (key === " ") {
    togglePause();
  } else if (key === "c" || key === "C") {
    clearCanvasLayer();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  clearCanvasLayer();
  initGrid();
}

function initGrid() {
  cols = ceil(width / CELL_SIZE);
  rows = ceil(height / CELL_SIZE);
  flowAngles = new Array(cols * rows);
}

function computeCellAngle(x, y, cx, cy, modeId) {
  if (modeId === "spiral") {
    let dx = cx - width * 0.5;
    let dy = cy - height * 0.5;
    return atan2(dy, dx) + HALF_PI + sin(zOff * 2) * 0.35;
  }

  if (modeId === "wave") {
    return sin(x * 0.22 + zOff * 4) * cos(y * 0.22 - zOff * 3) * PI;
  }

  let n = noise(x * NOISE_SCALE * CELL_SIZE, y * NOISE_SCALE * CELL_SIZE, zOff);
  return n * TWO_PI * 2;
}

function updateFlowField() {
  let halfCell = CELL_SIZE * 0.5;
  let modeId = FIELD_MODES[modeIndex].id;

  for (let y = 0; y < rows; y++) {
    let rowOffset = y * cols;
    let cy = y * CELL_SIZE + halfCell;

    for (let x = 0; x < cols; x++) {
      let cx = x * CELL_SIZE + halfCell;
      let angle = computeCellAngle(x, y, cx, cy, modeId);
      flowAngles[x + rowOffset] = angle;

      if (showVectors) {
        push();
        translate(cx, cy);
        rotate(angle);
        stroke(88, 166, 255, 70);
        strokeWeight(1);
        line(-7, 0, 7, 0);
        noStroke();
        fill(121, 242, 192, 120);
        circle(7, 0, 3);
        pop();
      }
    }
  }
  zOff += 0.004;
}

function syncParticles(targetCount) {
  while (particles.length < targetCount) {
    particles.push(new Particle());
  }
  while (particles.length > targetCount) {
    particles.pop();
  }
}

function draw() {
  noStroke();
  fill(13, 17, 23, trailAlpha);
  rect(0, 0, width, height);

  updateFlowField();

  let palette = PALETTES[paletteIndex];
  let attractMode = mouseIsPressed && mouseButton === LEFT;
  let swirlMode = mouseIsPressed && mouseButton === RIGHT;

  for (let i = 0; i < particles.length; i++) {
    let p = particles[i];
    p.followField(flowAngles, cols, rows, maxSpeed);
    p.applyMouseInteraction(mouseX, mouseY, attractMode, swirlMode);
    p.update(maxSpeed);
    p.edges();
    p.show(palette);
  }

  if (frameCount % 20 === 0) {
    fpsBadge.textContent = round(frameRate()) + " FPS";
  }
}

class Particle {
  constructor() {
    this.pos = createVector(random(width), random(height));
    this.vel = createVector(0, 0);
    this.acc = createVector(0, 0);
    this.colorMix = random(0, 1);
  }

  followField(angles, gridCols, gridRows, speedLimit) {
    let c = constrain(floor(this.pos.x / CELL_SIZE), 0, gridCols - 1);
    let r = constrain(floor(this.pos.y / CELL_SIZE), 0, gridRows - 1);
    let angle = angles[c + r * gridCols];

    if (angle !== undefined) {
      let desiredX = cos(angle) * speedLimit;
      let desiredY = sin(angle) * speedLimit;

      let steerX = desiredX - this.vel.x;
      let steerY = desiredY - this.vel.y;
      let mag = sqrt(steerX * steerX + steerY * steerY);
      let maxSteer = 0.18;

      if (mag > maxSteer && mag > 0) {
        steerX = (steerX / mag) * maxSteer;
        steerY = (steerY / mag) * maxSteer;
      }

      this.acc.x += steerX;
      this.acc.y += steerY;
    }
  }

  applyMouseInteraction(mx, my, attract, swirl) {
    let dx = mx - this.pos.x;
    let dy = my - this.pos.y;
    let distSq = dx * dx + dy * dy;
    let rSq = MOUSE_RADIUS * MOUSE_RADIUS;

    if (distSq > 1 && distSq < rSq) {
      let d = sqrt(distSq);
      let nx = dx / d;
      let ny = dy / d;

      if (attract) {
        this.acc.x += nx * 0.36;
        this.acc.y += ny * 0.36;
      } else if (swirl) {
        this.acc.x += -ny * 0.34 + nx * 0.06;
        this.acc.y += nx * 0.34 + ny * 0.06;
      } else {
        this.acc.x -= nx * 0.08;
        this.acc.y -= ny * 0.08;
      }
    }
  }

  update(speedLimit) {
    this.vel.add(this.acc);
    this.vel.limit(speedLimit + 1.6);
    this.pos.add(this.vel);
    this.acc.mult(0);
  }

  edges() {
    if (this.pos.x > width) this.pos.x = 0;
    else if (this.pos.x < 0) this.pos.x = width;

    if (this.pos.y > height) this.pos.y = 0;
    else if (this.pos.y < 0) this.pos.y = height;
  }

  show(palette) {
    let speedRatio = constrain(this.vel.mag() / 4, 0, 1);
    let mixT = constrain(this.colorMix * 0.5 + speedRatio * 0.5, 0, 1);

    let r = lerp(palette.c1[0], palette.c2[0], mixT);
    let g = lerp(palette.c1[1], palette.c2[1], mixT);
    let b = lerp(palette.c1[2], palette.c2[2], mixT);

    stroke(r, g, b, 200);
    strokeWeight(2);
    point(this.pos.x, this.pos.y);
  }
}