import { playerFeet, walkers } from "./level-config.js";
import { wrap } from "./street-motion.js";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
export { playerFeet } from "./level-config.js";
const spriteTop = 7;
const spriteHeight = 177;

let hatDirection;
export function resetPedestrianRoutes() {
  hatDirection = Math.random() < .5 ? -1 : 1;
}

function restoreHatHair(sheet) {
  const sprite = document.createElement("canvas");
  sprite.width = sheet.naturalWidth;
  sprite.height = sheet.naturalHeight;
  const context = sprite.getContext("2d");
  const offsets = [0, 1, 0, -2, -1];
  for (const [frame, offset] of offsets.entries()) {
    context.save();
    context.translate(frame * 128 + offset, 0);

    // Close the back of the head beneath the hat and join it to the straight hair.
    context.fillStyle = "#241a1b";
    context.beginPath();
    context.moveTo(33, 41);
    context.lineTo(45, 36);
    context.lineTo(63, 37);
    context.lineTo(67, 43);
    context.lineTo(61, 61);
    context.lineTo(56, 67);
    context.lineTo(54, 88);
    context.lineTo(50, 100);
    context.lineTo(38, 104);
    context.lineTo(29, 101);
    context.lineTo(29, 91);
    context.lineTo(33, 76);
    context.lineTo(35, 61);
    context.lineTo(33, 53);
    context.closePath();
    context.fill();
    context.restore();
  }
  context.drawImage(sheet, 0, 0);
  return sprite;
}

let art;
export function loadPedestrians() {
  art ??= Promise.all(walkers.map((_, index) => {
    const image = new Image();
    image.src = "assets/levels/tsim-sha-tsui/tsim-crowd-" + index + ".webp";
    return image.decode().then(() => index === 0 ? restoreHatHair(image) : image);
  })).catch(error => {
    art = undefined;
    throw error;
  });
  return art;
}

function drawBubble(context, x, y, character) {
  context.fillStyle = "#744628";
  context.fillRect(x - 12, y - 9, 24, 18);
  context.fillRect(x - 4, y + 9, 5, 4);
  context.fillStyle = "#fff5dc";
  context.fillRect(x - 10, y - 7, 20, 14);
  context.fillRect(x - 3, y + 6, 3, 4);
  context.fillStyle = character === "♥" ? "#d82438" : "#161013";
  context.font = "bold 11px system-ui, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(character, x, y + 1);
}

export function drawPedestrians(context, canvas, sheets, camera, length, time, inFront, playerHeight) {
  const seconds = reducedMotion.matches ? 0 : time / 1000;
  for (const [index, walker] of walkers.entries()) {
    if ((walker.feet > playerFeet) !== inFront) continue;
    const speed = walker.name === "hat" ? walker.speed * hatDirection : walker.speed;
    const x = Math.round(wrap(walker.x + speed * seconds - camera + 70, length) - 70);
    if (x > canvas.width + 70) continue;
    const phase = Math.floor(seconds * (6 + Math.abs(speed) / 20) + index);
    const frame = phase % walker.frames;
    const height = playerHeight;
    const sourceWidth = walker.right - walker.left;
    const width = sourceWidth * height / spriteHeight;
    context.save();
    context.translate(x, walker.feet);
    context.scale(Math.sign(speed) * walker.artDirection, 1);
    context.drawImage(sheets[index], frame * 128 + walker.left, spriteTop, sourceWidth, spriteHeight,
      -width / 2, -height, width, height);
    context.restore();
    if (!reducedMotion.matches && (seconds + index * 3.7) % (19 + index * 1.7) > 17.5 + index * 1.7) {
      drawBubble(context, x, walker.feet - height - 14, walker.bubble);
    }
  }
}
