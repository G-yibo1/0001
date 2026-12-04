// Bounds are marked on the map artwork at a common reference size of 850 × 478.
const titleBounds = {
  "hong-kong": [7, 7, 244, 94],
  "new-territories-east": [6, 5, 237, 81],
  "new-territories-west": [6, 5, 237, 82],
  "lantau-and-outlying-islands": [6, 5, 272, 78],
  "hong-kong-island": [7, 5, 251, 82],
  "kowloon": [7, 6, 253, 87],
};

const plaqueScale = .74;
const pixelRatio = 2;

function fillSurroundingArt(context, x, y, width, height, isOverview) {
  const right = x + width;
  const bottom = y + height;
  const source = context.getImageData(0, 0, right + 300, bottom + 45);
  const fill = context.createImageData(width, height);
  const blue = index => source.data[index] < 36 && source.data[index + 1] > 103
    && source.data[index + 2] > 164 && source.data[index + 2] > source.data[index] + 58
    && source.data[index + 2] > source.data[index + 1] + 18;

  const palette = [];
  for (let row = 0; row < height; row += 8) {
    const samples = [[], [], []];
    for (let dy = -12; dy <= 12; dy += 4) {
      const sourceY = Math.max(10, y + row + dy);
      for (let col = right + 30; col < source.width; col += 4) {
        const index = (sourceY * source.width + col) * 4;
        if (blue(index)) {
          for (let channel = 0; channel < 3; channel++) samples[channel].push(source.data[index + channel]);
        }
      }
    }
    palette.push(samples.map((values, channel) => {
      values.sort((a, b) => a - b);
      return values[Math.floor(values.length / 2)] ?? [3, 131, 202][channel];
    }));
  }
  for (let row = 0; row < height; row++) {
    const sourceY = y + row;
    const rowIndex = Math.floor(row / 8);
    const current = palette[rowIndex];
    const next = palette[rowIndex + 1] ?? current;
    for (let col = 0; col < width; col++) {
      const grain = 2 * Math.sin(col * .062 + row * .16) + 1.5 * Math.sin(col * .28 - row * .34);
      const fromRight = width - col;
      const fromBottom = height - row;
      const edge = fromBottom < fromRight
        ? ((bottom + 2) * source.width + x + col) * 4
        : (sourceY * source.width + right + 2) * 4;
      const edgeWidth = isOverview ? 52 : 23;
      const blend = blue(edge) ? Math.max(0, 1 - Math.min(fromBottom, fromRight) / edgeWidth) * .93 : 0;
      // Use the overview map's own open-water texture around its smaller title.
      const water = ((206 + row % 25) * source.width + 177 + col % 62) * 4;
      const texture = isOverview && blue(water) ? .62 : 0;
      const dest = (row * width + col) * 4;
      for (let channel = 0; channel < 3; channel++) {
        const background = current[channel] + (next[channel] - current[channel]) * (row % 8 / 8) + grain;
        const scenery = background * (1 - texture) + (source.data[water + channel] ?? background) * texture;
        fill.data[dest + channel] = scenery * (1 - blend) + source.data[edge + channel] * blend;
      }
      fill.data[dest + 3] = 255;
    }
  }
  context.putImageData(fill, x, y);
}

function paintPlaque(context, image, bounds, imageScaleX, imageScaleY, isOverview) {
  const [left, top, right, bottom] = bounds.map(value => value * pixelRatio);
  const width = right - left;
  const height = bottom - top;
  fillSurroundingArt(context, left, top, width + 5, height + 3, isOverview);
  context.save();
  context.drawImage(image, left * imageScaleX, top * imageScaleY,
    width * imageScaleX, height * imageScaleY,
    left, top, width * plaqueScale, height * plaqueScale);
  context.restore();
}

// 左上角标题牌匾：要把图上原有的小标题抠掉换成完整牌匾，必须读像素。
// file:// 下 canvas 被浏览器标记为 taint，这里会抛 SecurityError —— 由调用方兜住，保持原图即可。
function redrawTitlePlaque(context, canvas, image, map) {
  const [left, top, right, bottom] = titleBounds[map].map(value => value * pixelRatio);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  paintPlaque(context, image, titleBounds[map], image.naturalWidth / canvas.width,
    image.naturalHeight / canvas.height, map === "hong-kong");
  // Keep the original full-resolution map image visible everywhere else.
  context.clearRect(0, 0, canvas.width, top);
  context.clearRect(0, top, left, bottom + 3 - top);
  context.clearRect(right + 5, top, canvas.width - right - 5, bottom + 3 - top);
  context.clearRect(0, bottom + 3, canvas.width, canvas.height - bottom - 3);
}

export function drawMapPlaques(canvas, image, map) {
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return;
  context.clearRect(0, 0, canvas.width, canvas.height);
  try {
    redrawTitlePlaque(context, canvas, image, map);
  } catch {
    // file:// 下读不了像素时保留原图。
    context.clearRect(0, 0, canvas.width, canvas.height);
  }
  canvas.hidden = false;
}
