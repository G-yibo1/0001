const title = document.querySelector("#title-scene");
const canvas = title.querySelector(".title-breeze");
const artwork = title.querySelector(".scene-art");
const context = canvas.getContext("2d");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

// The rectangles follow the planted areas in the original title artwork.
// Each patch bends toward its top, leaving trunks and planter boxes in place.
const palms = [
  { box: [1288, 477, 112, 98], sway: 6, period: 6.6, phase: .3 },
  {
    box: [1348, 366, 145, 123], sway: 8, period: 7.6, phase: 1.8,
    lamps: [[1368, 443, 15, 25], [1435, 437, 14, 21]],
  },
  { box: [1529, 348, 120, 106], sway: 7, period: 7, phase: 2.4 },
  { box: [1576, 255, 73, 93], sway: 7, period: 7.8, phase: 1.1 },
];
const flowerBeds = [
  { box: [0, 761, 279, 159], sway: 6, period: 6.7, phase: .7 },
  { box: [541, 758, 202, 124], sway: 5, period: 6.4, phase: 1.3 },
  { box: [997, 730, 99, 78], sway: 4, period: 7.2, phase: 2.2 },
];

function ease(value) {
  const x = Math.max(0, Math.min(1, value));
  return x * x * (3 - 2 * x);
}

function createPatch(spec, flowers) {
  const [x, y, width, height] = spec.box;
  const source = context.getImageData(x, y, width, height).data;
  const frame = context.createImageData(width, height);
  const coverage = new Uint8Array(width * height);
  const lamps = spec.lamps ?? [];

  // Animate the foliage and a narrow ring of nearby pixels so edges don't
  // leave behind a second, stationary outline.
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      const pixel = (row * width + col) * 4;
      const r = source[pixel];
      const g = source[pixel + 1];
      const b = source[pixel + 2];
      const leaf = g > r * .84 && g > b + 21 && g > 54 && b < 147;
      const petal = flowers && r > g + 25 && r > b + 5 && r > 130 && b > 37;
      if (!leaf && !petal) continue;
      for (let dy = -3; dy <= 3; dy++) {
        const targetRow = row + dy;
        if (targetRow < 0 || targetRow >= height) continue;
        const left = Math.max(0, col - 7);
        const right = Math.min(width, col + 8);
        coverage.fill(1, targetRow * width + left, targetRow * width + right);
      }
    }
  }

  const samples = [];
  for (let row = 0; row < height; row++) {
    const bend = ease((height - row) / (height * .88));
    const vertical = ease(row / 12) * ease((height - row - 1) / 20);
    for (let col = 0; col < width; col++) {
      const index = row * width + col;
      if (!coverage[index]) continue;
      const left = x === 0 ? 1 : ease(col / 13);
      const right = x + width === canvas.width ? 1 : ease((width - col - 1) / 13);
      const softness = left * right * vertical;
      let clearOfLamps = 1;
      for (const [lampX, lampY, radiusX, radiusY] of lamps) {
        const distance = Math.hypot((x + col - lampX) / radiusX, (y + row - lampY) / radiusY);
        clearOfLamps *= ease((distance - .8) / .45);
      }
      if (softness * clearOfLamps < .01) continue;
      frame.data[index * 4 + 3] = Math.round(255 * softness * clearOfLamps);
      samples.push({ index: index * 4, row, col, movement: spec.sway * softness * clearOfLamps * bend });
    }
  }
  return {
    x, y, width, height, frame, source, samples,
    period: spec.period, phase: spec.phase,
    rowWave: new Float32Array(height),
  };
}

function drawPatch(patch, time) {
  const { x, y, width, height, frame, source, samples, phase, period, rowWave } = patch;
  const angle = time * Math.PI * 2 / period + phase;
  for (let row = 0; row < height; row++) {
    rowWave[row] = .86 * Math.sin(angle) + .14 * Math.sin(angle * 1.7 + row * .023);
  }
  for (const { index, row, col, movement } of samples) {
    const position = Math.max(0, Math.min(width - 1, col - rowWave[row] * movement));
    const left = Math.floor(position);
    const mix = position - left;
    const from = (row * width + left) * 4;
    const to = left < width - 1 ? from + 4 : from;
    for (let channel = 0; channel < 3; channel++) {
      frame.data[index + channel] = source[from + channel] * (1 - mix) + source[to + channel] * mix;
    }
  }
  context.putImageData(frame, x, y);
}

async function startBreeze() {
  await artwork.decode();
  context.drawImage(artwork, 0, 0, canvas.width, canvas.height);
  const patches = [
    ...palms.map(spec => createPatch(spec, false)),
    ...flowerBeds.map(spec => createPatch(spec, true)),
  ];
  context.clearRect(0, 0, canvas.width, canvas.height);

  let request;
  let lastFrame;
  function draw(now) {
    request = requestAnimationFrame(draw);
    if (now - lastFrame < 42) return;
    lastFrame = now;
    for (const patch of patches) drawPatch(patch, now / 1000);
  }

  function update() {
    cancelAnimationFrame(request);
    context.clearRect(0, 0, canvas.width, canvas.height);
    if (title.hidden || reducedMotion.matches) return;
    lastFrame = -Infinity;
    request = requestAnimationFrame(draw);
  }

  new MutationObserver(update).observe(title, { attributes: true, attributeFilter: ["hidden"] });
  reducedMotion.addEventListener("change", update);
  update();
}

if (context) startBreeze().catch(() => context.clearRect(0, 0, canvas.width, canvas.height));
