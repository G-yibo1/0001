import { balloonWorldPosition, stationEntrancePosition } from "./level-config.js";
import { initialGameTime, setGameTime } from "../../hud/hud.js";
import { drawStreetMotion, prepareStreetMotion, wrap } from "./street-motion.js";

import { drawPedestrians, loadPedestrians, playerFeet, resetPedestrianRoutes } from "./street-pedestrians.js";

const scene = document.querySelector("#tsim-sha-tsui-scene");
const canvas = scene.querySelector("canvas");
const context = canvas.getContext("2d");
const balloon = scene.querySelector("#street-balloon");
const journal = document.querySelector("#journal");
const balloonHeart = balloon.querySelector(".street-balloon-heart");
const walkKeys = new Set(["KeyA", "KeyD"]);
const playerScale = .22;
// Visible standing silhouette heights on the original player sheets.
const playerSpriteHeight = { male: 414, female: 406 };
const walkSpeed = 166;
// 按住 Shift 加速（只影响街道，室内仍用 RoomEngine 自己的速度）
const sprintMultiplier = 2;
const sprintKeys = new Set(["ShiftLeft", "ShiftRight"]);
const curfewTime = 22 * 3600;
const gameSecondsPerRealSecond = 70;

// Centers and foot baselines measured on the supplied left/right walking rows.
const frameAnchors = {
  male: [[[222, 427], [225, 427], [222, 427], [225, 427]],
    [[221, 427], [221, 427], [222, 427], [222, 427]]],
  female: [[[249, 424], [250, 424], [207, 424], [207, 424]],
    [[255, 427], [215, 427], [216, 427], [182, 426]]],
};
const spriteLoads = new Map();
let streetMotion;
let people;
let returnToDorm;
let heartTimeout;

let streetWidth;
let sprite;
let avatar;
let request;
let clockStart;
let previousFrame;
let distance;
let target;
let facing;
let steps;
let shownMinute;
const held = new Set();

// 对外只暴露「玩家在街道上的位置」，供 L4 事件层判断招牌距离
// time：当前游戏时间（秒）；timeOffset：整体把时间往前拨多少秒，只给自动化测试用
export const streetLive = {
  active: false, distance: 0, streetWidth: 0, camera: 0, moving: false, facing: 1,
  time: initialGameTime, timeOffset: 0,
};

function getSprite(gender) {
  if (!spriteLoads.has(gender)) {
    const image = new Image();
    image.src = "assets/levels/tsim-sha-tsui/street-walk-" + gender + ".png";
    spriteLoads.set(gender, image.decode().then(() => image).catch(error => {
      spriteLoads.delete(gender);
      throw error;
    }));
  }
  return spriteLoads.get(gender);
}

export async function prepareStreet(gender) {
  const [sheet, motion, pedestrians] = await Promise.all([getSprite(gender), prepareStreetMotion(), loadPedestrians()]);
  people = pedestrians;
  streetMotion = motion;
  streetWidth = Math.round(motion.scenery.naturalWidth * canvas.height / motion.scenery.naturalHeight);
  sprite = sheet;
  avatar = gender;
}

function drawPlayer(moving) {
  const row = facing < 0 ? 0 : 1;
  const frame = moving ? Math.floor(steps / 19) % 4 : 1;
  const sx = Math.floor(frame * sprite.naturalWidth / 4);
  const sy = Math.floor(row * sprite.naturalHeight / 2);
  const sw = Math.floor((frame + 1) * sprite.naturalWidth / 4) - sx;
  const sh = Math.floor((row + 1) * sprite.naturalHeight / 2) - sy;
  const [anchorX, anchorY] = frameAnchors[avatar][row][frame];
  const scale = playerScale;
  context.drawImage(sprite, sx, sy, sw, sh, Math.round(canvas.width / 2 - anchorX * scale),
    Math.round(playerFeet - anchorY * scale), Math.round(sw * scale), Math.round(sh * scale));
}

function updateClock(now) {
  const elapsed = Math.floor(Math.max(0, now - clockStart) * gameSecondsPerRealSecond / 1000);
  const time = Math.min(curfewTime, initialGameTime + elapsed + streetLive.timeOffset);
  streetLive.time = time;
  const minute = Math.floor(time / 60);
  if (minute !== shownMinute) {
    shownMinute = minute;
    setGameTime(minute * 60);
  }
  return time >= curfewTime;
}

function positionBalloon(camera) {
  const balloonWorldX = balloonWorldPosition * streetWidth;
  const x = wrap(balloonWorldX - camera + 55, streetWidth) - 55;
  balloon.hidden = x > canvas.width + 55;
  if (!balloon.hidden) balloon.style.setProperty("--balloon-x", `${100 * x / canvas.width}%`);
}

balloon.addEventListener("click", () => {
  if (journal.open) return;
  balloonHeart.classList.remove("is-bouncing");
  void balloonHeart.offsetWidth;
  balloonHeart.classList.add("is-bouncing");
  clearTimeout(heartTimeout);
  heartTimeout = setTimeout(() => balloonHeart.classList.remove("is-bouncing"), 780);
});

function frame(now) {
  if (scene.hidden) return;
  if (updateClock(now)) {
    stopWalking();
    returnToDorm();
    return;
  }
  request = requestAnimationFrame(frame);
  const delta = Math.max(0, Math.min(.05, (now - previousFrame) / 1000));
  previousFrame = Math.max(now, previousFrame);
  const paused = document.body.classList.contains("story-paused");
  const keyboard = paused ? 0 : Number(held.has("KeyD")) - Number(held.has("KeyA"));
  const sprinting = !paused && (held.has("ShiftLeft") || held.has("ShiftRight"));
  const speed = sprinting ? walkSpeed * sprintMultiplier : walkSpeed;
  const remaining = target === undefined ? 0 : target - distance;
  const direction = keyboard || Math.sign(remaining);
  const travel = keyboard ? speed * delta : Math.min(speed * delta, Math.abs(remaining));
  const moving = direction !== 0 && travel > 0;
  if (moving) {
    distance = wrap(distance + direction * travel, streetWidth);
    if (target !== undefined) {
      const newRemaining = remaining - direction * travel;
      target = Math.abs(newRemaining) < .01 ? undefined : distance + newRemaining;
    }
    facing = direction;
    steps += travel;
  }
  const camera = Math.round(distance - canvas.width / 2);
  streetLive.distance = distance;
  streetLive.streetWidth = streetWidth;
  streetLive.camera = camera;
  streetLive.moving = moving;
  streetLive.facing = facing;
  const time = Math.max(0, now - clockStart);
  drawStreetMotion(context, canvas, streetMotion, camera, streetWidth, time);
  const playerHeight = Math.round(playerSpriteHeight[avatar] * playerScale);
  drawPedestrians(context, canvas, people, camera, streetWidth, time, false, playerHeight);
  drawPlayer(moving);
  drawPedestrians(context, canvas, people, camera, streetWidth, time, true, playerHeight);
  positionBalloon(camera);
}

export function startStreet(onCurfew) {
  returnToDorm = onCurfew;
  cancelAnimationFrame(request);
  distance = stationEntrancePosition * streetWidth;
  streetLive.active = true;
  streetLive.streetWidth = streetWidth;
  streetLive.distance = distance;
  target = undefined;
  facing = 1;
  steps = 0;
  resetPedestrianRoutes();
  shownMinute = undefined;
  streetLive.time = initialGameTime;
  streetLive.timeOffset = 0;
  clockStart = previousFrame = performance.now();
  updateClock(clockStart);
  frame(clockStart);
}

export function stopStreet() {
  cancelAnimationFrame(request);
  stopWalking();
  streetLive.active = false;
  window.dispatchEvent(new CustomEvent("hong-kong-diary:street-leave"));
}

// 供自动化验收脚本读取位置 / 加速游戏时间；正常游玩用不到
window.hongKongStreet = streetLive;

function stopWalking() {
  held.clear();
  target = undefined;
}

document.addEventListener("keydown", event => {
  if (scene.hidden || journal.open || event.altKey || event.ctrlKey
      || event.metaKey || document.body.classList.contains("story-paused")) return;
  // Shift 只记录，不拦截默认行为；其余键只认 A / D 与 ← / →
  if (sprintKeys.has(event.code)) {
    held.add(event.code);
    return;
  }
  if (!walkKeys.has(event.code)) return;
  event.preventDefault();
  target = undefined;
  held.add(event.code);
});
document.addEventListener("keyup", event => held.delete(event.code));
window.addEventListener("blur", stopWalking);
document.addEventListener("visibilitychange", stopWalking);
journal.addEventListener("focusin", stopWalking);

canvas.addEventListener("click", event => {
  if (journal.open) return;
  const rect = canvas.getBoundingClientRect();
  const offset = (event.clientX - rect.left) * canvas.width / rect.width - canvas.width / 2;
  target = Math.abs(offset) < 9 ? undefined : distance + offset;
});
