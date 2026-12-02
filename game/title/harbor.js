const scene = document.querySelector("#title-scene");
const water = scene.querySelector(".harbor-water");
const art = scene.querySelector(".scene-art");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const context = water.getContext("2d");

const coast = [
  [0.01, 0.429], [0.24, 0.397], [0.76, 0.397], [0.907, 0.407],
  [0.864, 0.51], [0.827, 0.598], [0.826, 0.727], [0.77, 0.735],
  [0.71, 0.748], [0.66, 0.756], [0.61, 0.772], [0.55, 0.777],
  [0.45, 0.788], [0.34, 0.796], [0.25, 0.806], [0.18, 0.806],
  [0.12, 0.799], [0.01, 0.797],
];

const harborObjects = [
  [[0, 0.40], [0.175, 0.4], [0.145, 0.56], [0.129, 0.75], [0, 0.76]],
  [[0.17, 0.408], [0.245, 0.395], [0.245, 0.491], [0.155, 0.497]],
  [[0.108, 0.565], [0.242, 0.565], [0.258, 0.733], [0.103, 0.741]],
  [[0.238, 0.39], [0.761, 0.39], [0.761, 0.54], [0.238, 0.54]],
];

function markPath(ctx, points, width, height) {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x * width, y * height);
  ctx.closePath();
  ctx.fill();
}

async function prepareWater() {
  await art.decode();
  const { width, height } = water;
  context.drawImage(art, 0, 0, width, height);
  const source = context.getImageData(0, 0, width, height);
  context.clearRect(0, 0, width, height);
  markPath(context, coast, width, height);
  context.globalCompositeOperation = "destination-out";
  for (const points of harborObjects) markPath(context, points, width, height);
  context.globalCompositeOperation = "source-over";
  const harbor = context.getImageData(0, 0, width, height).data;
  context.clearRect(0, 0, width, height);
  const frame = context.createImageData(width, height);

  const colors = source.data;
  const mask = new Uint8Array(width * height);
  for (let y = Math.floor(height * 0.397); y < Math.ceil(height * 0.855); y++) {
    for (let x = 2; x < width - 2; x++) {
      const pixel = y * width + x;
      const offset = pixel * 4;
      if (!harbor[offset + 3]) continue;
      // Isolate the harbor's saturated cyan and blue. Boats, lettering and railings stay still.
      const [red, green, blue] = [colors[offset], colors[offset + 1], colors[offset + 2]];
      if (blue < 130 || blue - red < 45 || green - red < 34 || blue - green > 125) continue;
      mask[pixel] = Math.min(225, (green - red - 28) * 3);
    }
  }

  let request;
  let previous = -Infinity;
  function draw(now) {
    request = requestAnimationFrame(draw);
    if (now - previous < 44) return;
    previous = now;
    const time = now / 1000;
    for (let y = Math.floor(height * 0.397); y < Math.ceil(height * 0.855); y++) {
      const depth = Math.min(1, (y / height - 0.397) / 0.44);
      const ripple = Math.sin(y * 0.18 - time * 2.4) * (1 + 1.9 * depth);
      for (let x = 2; x < width - 2; x++) {
        const pixel = y * width + x;
        if (!mask[pixel]) continue;
        const displacement = Math.round(ripple + Math.sin(x * 0.045 + y * 0.11 + time * 2.1) * 1.6);
        const neighbor = pixel + displacement;
        if (!mask[neighbor]) {
          frame.data[pixel * 4 + 3] = 0;
          continue;
        }
        const gleam = Math.max(0, Math.sin(x * 0.073 + y * 0.52 - time * 2.6) - 0.63)
          * (29 + 27 * depth);
        const src = neighbor * 4;
        const dst = pixel * 4;
        frame.data[dst] = colors[src] + gleam * 0.72;
        frame.data[dst + 1] = colors[src + 1] + gleam;
        frame.data[dst + 2] = colors[src + 2] + gleam * 0.65;
        frame.data[dst + 3] = mask[pixel];
      }
    }
    context.putImageData(frame, 0, 0);
  }

  function update() {
    cancelAnimationFrame(request);
    if (scene.hidden || motion.matches) {
      context.clearRect(0, 0, width, height);
      return;
    }
    previous = -Infinity;
    request = requestAnimationFrame(draw);
  }

  new MutationObserver(update).observe(scene, { attributes: true, attributeFilter: ["hidden"] });
  motion.addEventListener("change", update);
  update();
}

if (context) prepareWater().catch(() => context.clearRect(0, 0, water.width, water.height));
