import { artWidth, artHeight, layerHeight, fleet, wakeBottoms, panoramaFile } from "./level-config.js";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function loadStreetArt(file) {
  const image = new Image();
  image.src = "assets/levels/tsim-sha-tsui/" + file;
  return image.decode().then(() => image);
}

export function wrap(value, length) {
  return ((value % length) + length) % length;
}

function layer(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

// Outlines in the original panorama. Sample clean water at the same latitude
// to fill each boat's berth before animating its extracted artwork.

function trace(context, points, scale, x = 0, y = 0) {
  context.beginPath();
  for (const [px, py] of points) context.lineTo(px * scale - x, py * scale - y);
  context.closePath();
}

function extractBoat(base, source, boat, scale, wakeBottom) {
  const minX = Math.floor(Math.min(...boat.points.map(point => point[0])) * scale);
  const minY = Math.floor(Math.min(...boat.points.map(point => point[1])) * scale);
  const width = Math.ceil(Math.max(...boat.points.map(point => point[0])) * scale) - minX;
  const height = Math.ceil(Math.max(...boat.points.map(point => point[1])) * scale) - minY;
  const sprite = layer(width, height);
  const context = sprite.getContext("2d");
  trace(context, boat.points, scale, minX, minY);
  context.clip();
  context.drawImage(source, -minX, -minY);

  base.save();
  trace(base, boat.points, scale);
  base.clip();
  const waterX = Math.min(source.width - width, Math.round(boat.waterX * scale));
  base.drawImage(source, waterX, minY, width, height, minX, minY, width, height);
  base.restore();

  // Clean beyond the cutout to cover thin rigging, reflection and the old wake.
  // Feather only the margins so neighboring water blends into the repaired area.
  const left = Math.max(0, minX - Math.round(19 * scale));
  const right = Math.min(source.width, minX + width + Math.round(21 * scale));
  const top = Math.max(minY, Math.round(408 * scale));
  const bottom = Math.round(wakeBottom * scale);
  const patch = base.getImageData(left, top, right - left, bottom - top);
  const donorWidth = Math.round(75 * scale);
  const donor = base.getImageData(Math.round(503 * scale), top, donorWidth, patch.height).data;
  for (let y = 0; y < patch.height; y++) {
    for (let x = 0; x < patch.width; x++) {
      const edge = Math.min(x, patch.width - 1 - x, y, patch.height - 1 - y);
      const alpha = Math.max(0, Math.min(1, edge / 6));
      const phase = (x + Math.floor(minX / 3)) % (2 * donorWidth);
      const sampleX = phase < donorWidth ? phase : 2 * donorWidth - phase - 1;
      const target = (y * patch.width + x) * 4;
      const sample = (y * donorWidth + sampleX) * 4;
      for (let channel = 0; channel < 3; channel++) {
        patch.data[target + channel] += (donor[sample + channel] - patch.data[target + channel]) * alpha;
      }
    }
  }
  base.putImageData(patch, left, top);
  return { sprite, x: minX, y: minY, speed: boat.speed };
}

// Only foreground silhouettes that intersect the height of passing boats.
const foregroundOutlines = [
  [[1334, 505], [1341, 486], [1347, 479], [1364, 482], [1387, 486], [1387, 462], [1398, 460], [1401, 443], [1407, 443], [1409, 460], [1435, 460], [1435, 484], [1476, 492], [1479, 505], [1479, 535], [1334, 535]],
  [[3032, 535], [3037, 510], [3048, 485], [3058, 465], [3058, 422], [3063, 418], [3065, 466], [3075, 486], [3087, 510], [3091, 535]],
  [[3179, 535], [3179, 478], [3184, 473], [3187, 420], [3192, 416], [3193, 475], [3207, 474], [3219, 458], [3223, 450], [3228, 458], [3242, 474], [3247, 474], [3248, 414], [3253, 414], [3255, 475], [3261, 478], [3260, 535]],
  [[4190, 535], [4190, 485], [4202, 471], [4216, 470], [4228, 445], [4237, 440], [4244, 412], [4250, 411], [4254, 440], [4266, 447], [4264, 470], [4278, 470], [4278, 449], [4285, 436], [4301, 434], [4304, 425], [4309, 425], [4311, 434], [4323, 436], [4328, 448], [4328, 471], [4336, 471], [4336, 444], [4344, 434], [4357, 434], [4359, 424], [4365, 424], [4368, 434], [4382, 436], [4386, 449], [4386, 472], [4390, 482], [4390, 535]],
];

function prepareLayers(scenery) {
  const scale = layerHeight / artHeight;
  const width = Math.round(artWidth * scale);
  const source = layer(width, layerHeight);
  const sourceContext = source.getContext("2d", { willReadFrequently: true });
  sourceContext.drawImage(scenery, 0, 0, width, layerHeight);
  const base = layer(width, layerHeight);
  const baseContext = base.getContext("2d");
  baseContext.drawImage(source, 0, 0);
  const pixels = sourceContext.getImageData(0, 0, width, layerHeight).data;

  const skyHeight = Math.round(313 * scale);
  const clouds = layer(width, skyHeight);
  const cloudContext = clouds.getContext("2d");
  const cloudPixels = cloudContext.createImageData(width, skyHeight);
  const sky = baseContext.getImageData(0, 0, width, skyHeight);
  for (let y = 0; y < skyHeight; y++) {
    const row = y * width * 4;
    const clearSamples = [];
    for (let x = 0; x < width; x += 8) {
      const i = row + x * 4;
      const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
      if (r < 116 && g > 125 && b > 213 && b - r > 115) clearSamples.push(i);
    }
    if (!clearSamples.length) continue;
    for (let x = 0, sample = 0; x < width; x++) {
      const i = row + x * 4;
      const towerX = x / scale;
      if (towerX > 2120 && towerX < 2190 && y / scale > 125) continue;
      const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
      if (r < 78 || g < 140 || b < 190) continue;
      while (sample + 1 < clearSamples.length && clearSamples[sample + 1] <= i) sample++;
      const left = clearSamples[sample];
      const right = clearSamples[sample + 1] ?? left;
      const blend = right === left ? 0 : Math.max(0, Math.min(1, (i - left) / (right - left)));
      const clear = [0, 1, 2].map(channel =>
        pixels[left + channel] + (pixels[right + channel] - pixels[left + channel]) * blend);
      const excess = r - clear[0];
      if (excess < 8 || b - r > 132) continue;
      // Keep the faint blue edge with the moving cloud and restore clear sky beneath it.
      const alpha = Math.min(1, (excess - 4) / 93);
      for (let channel = 0; channel < 3; channel++) {
        sky.data[i + channel] = clear[channel];
        cloudPixels.data[i + channel] = clear[channel] + (pixels[i + channel] - clear[channel]) / alpha;
      }
      cloudPixels.data[i + 3] = Math.round(alpha * 255);
    }
  }
  baseContext.putImageData(sky, 0, 0);
  cloudContext.putImageData(cloudPixels, 0, 0);
  const boats = fleet.map((boat, index) => extractBoat(baseContext, source, boat, scale, wakeBottoms[index]));
  const boatWater = new Path2D();
  boatWater.rect(0, 0, width, layerHeight);
  // Polygon holes follow the visible outlines in the boat lane.
  for (const points of foregroundOutlines) {
    points.forEach(([x, y], index) => {
      if (index === 0) boatWater.moveTo(x * scale, y * scale);
      else boatWater.lineTo(x * scale, y * scale);
    });
    boatWater.closePath();
  }
  const water = baseContext.getImageData(0, 0, width, layerHeight).data;
  const ripples = [];
  const isWater = (x, y) => {
    const i = (y * width + x) * 4;
    return water[i] < 125 && water[i + 2] > 170 && water[i + 2] - water[i + 1] > 22;
  };
  for (let y = Math.round(410 * scale); y < 584 * scale; y += 6) {
    for (let x = 12 + y % 17; x < width - 20; x += 22) {
      if ([x - 3, x + 4, x + 12].every(px => isWater(px, y) && isWater(px, y + 2))) {
        ripples.push({ x, y, phase: (x + y * 1.9) * .14, width: 5 + (x + y) % 8 });
      }
    }
  }

  // Isolate small leaf and petal groups. Moving only those pixels keeps
  // paving, tree trunks, planter boxes and building edges stable.
  const foliage = [];
  const tileWidth = 40;
  const tileHeight = 26;
  for (let top = Math.round(476 * scale); top < layerHeight - 8; top += tileHeight) {
    for (let left = 0; left < width; left += tileWidth) {
      const w = Math.min(tileWidth, width - left);
      const h = Math.min(tileHeight, layerHeight - top);
      const art = sourceContext.getImageData(left, top, w, h);
      let count = 0;
      for (let i = 0; i < art.data.length; i += 4) {
        const [r, g, b] = [art.data[i], art.data[i + 1], art.data[i + 2]];
        const green = g > 65 && g > r * 1.15 && g > b * 1.42;
        const petal = top > layerHeight * .88 && r > 155 && g < r * .7 && b > g * 1.06;
        art.data[i + 3] = green || petal ? 240 : 0;
        if (art.data[i + 3]) count++;
      }
      if (count < 36) continue;
      const sprite = layer(w, h);
      sprite.getContext("2d").putImageData(art, 0, 0);
      foliage.push({ sprite, x: left, y: top, phase: left * .025 + top * .045 });
    }
  }
  return { scenery, still: source, base, clouds, boatWater, boats, ripples, foliage };
}

// 双击 file:// 打开网页时，本地图片会被浏览器当成跨源资源，画进 canvas 后整块被标记为
// tainted，任何 getImageData 都会抛 SecurityError。此时放弃云 / 船 / 涟漪 / 树叶的像素级
// 动画，退回静态全景图 —— 街道照样能走、能触发事件，只是少了环境动效。
function prepareStaticOnly(scenery) {
  return { scenery, still: scenery, base: scenery, clouds: null, boats: [], ripples: [], foliage: [], flat: true };
}

let loaded;
export function prepareStreetMotion() {
  loaded ??= loadStreetArt(panoramaFile).then(scenery => {
    try {
      return prepareLayers(scenery);
    } catch (error) {
      console.warn("街景像素动画不可用，本页改用静态全景图：", error && error.message);
      return prepareStaticOnly(scenery);
    }
  }).catch(error => {
    loaded = undefined;
    throw error;
  });
  return loaded;
}

function drawWrapped(context, viewportWidth, worldWidth, image, x, y, width, height) {
  for (let left = wrap(x, worldWidth) - worldWidth; left < viewportWidth; left += worldWidth) {
    if (left + width > 0) context.drawImage(image, Math.round(left), y, width, height);
  }
}

export function drawStreetMotion(context, canvas, motion, camera, worldWidth, elapsed) {
  const { still, base, clouds, boatWater, boats = [], ripples = [], foliage = [], flat } = motion;
  const scale = canvas.height / base.height;
  const time = elapsed / 1000;
  drawWrapped(context, canvas.width, worldWidth, reducedMotion.matches || flat ? still : base,
    -camera, 0, worldWidth, canvas.height);
  if (reducedMotion.matches) return;
  drawFountain(context, canvas, camera, worldWidth, time);
  if (flat || !clouds) return;

  drawWrapped(context, canvas.width, worldWidth, clouds,
    time * 5 - camera, 0, worldWidth, Math.round(clouds.height * scale));

  for (const { x, y, phase, width } of ripples) {
    const wobble = Math.sin(time * 1.6 + phase);
    const point = wrap(x * scale - camera + 3 * wobble, worldWidth);
    context.globalAlpha = .09 + .13 * (1 + Math.sin(time * 2.3 + phase));
    context.fillStyle = wobble > 0 ? "#e6f7ff" : "#126db9";
    for (let left = point - worldWidth; left < canvas.width; left += worldWidth) {
      if (left + width <= 0) continue;
      const height = Math.round(y * scale);
      const displacement = Math.round(wobble * 2);
      if (displacement) {
        context.drawImage(base, x + displacement, y, width, 1,
          Math.round(left), height, Math.round(width * scale), 1);
      }
      context.fillRect(Math.round(left), Math.round(height + wobble), width, 1);
    }
  }
  context.globalAlpha = 1;

  // Draw each visible world repeat through its own stationary harbor mask.
  for (let left = wrap(-camera, worldWidth) - worldWidth; left < canvas.width; left += worldWidth) {
    if (left + worldWidth <= 0) continue;
    context.save();
    context.translate(Math.round(left), 0);
    context.scale(worldWidth / base.width, scale);
    context.clip(boatWater, "evenodd");
    for (const { sprite, x, y, speed } of boats) {
      drawWrapped(context, base.width, base.width, sprite, x - time * speed,
        Math.round(y + Math.sin(time * 1.2 + x) * 1.2), sprite.width, sprite.height);
    }
    context.restore();
  }

  for (const { sprite, x, y, phase } of foliage) {
    const sway = Math.round(Math.sin(time * 1.55 + phase) * 1.35);
    if (!sway) continue;
    drawWrapped(context, canvas.width, worldWidth, sprite, x * scale - camera + sway,
      Math.round(y * scale), Math.round(sprite.width * scale), Math.round(sprite.height * scale));
  }
}


function drawFountain(context, canvas, camera, worldWidth, time) {
  const size = canvas.height / artHeight;
  const center = wrap(573 * size - camera, worldWidth);
  for (let x = center - worldWidth; x < canvas.width + 105 * size; x += worldWidth) {
    if (x < -105 * size) continue;
    context.save();
    context.translate(x, 767 * size);
    context.scale(size, size);
    for (let i = 0; i < 42; i++) {
      const t = (time * (i < 18 ? .96 : .81) + i * .149) % 1;
      const side = i % 2 ? 1 : -1;
      const central = i < 18;
      const reach = central ? 12 : 58 + 6 * (i % 6);
      const height = central ? 108 : 48 + 5 * (i % 4);
      const dx = side * reach * t;
      const dy = -4 * height * t * (1 - t);
      context.globalAlpha = .22 + Math.sin(Math.PI * t) * .57;
      context.fillStyle = i % 3 ? "#e6ffff" : "#77d8ff";
      context.fillRect(Math.round(dx), Math.round(dy), central ? 3 : 2, central ? 5 : 3);
    }
    context.restore();
  }
}
