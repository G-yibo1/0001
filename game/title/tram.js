import { createGameCue } from "../core/audio.js";

const title = document.querySelector("#title-scene");
const canvas = title.querySelector(".title-tram");
const context = canvas.getContext("2d");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

// Centerline of the inner track, measured against the title artwork.
const track = [
  [1460, 730], [1394, 748], [1344, 764], [1305, 776], [1263, 790],
  [1247, 803], [1241, 815], [1249, 831], [1279, 850],
  [1309, 868], [1350, 881], [1391, 894], [1434, 908],
  [1493, 927], [1531, 940], [1575, 953], [1649, 977], [1858, 1044],
];
// Foreground silhouettes in the original title artwork's coordinates.
const foreground = [
  [[1649, 411], [1380, 509], [1380, 532], [1371, 552], [1368, 579],
    [1361, 601], [1362, 647], [1391, 641], [1360, 666], [1362, 687],
    [1383, 685], [1381, 754], [1366, 765], [1357, 781], [1361, 804],
    [1372, 823], [1401, 829], [1479, 848], [1557, 852], [1649, 875]],
  [[1352, 790], [1354, 555], [1342, 567], [1333, 569], [1342, 548],
    [1326, 565], [1319, 559], [1324, 542], [1305, 557], [1307, 537],
    [1315, 519], [1310, 516], [1322, 504], [1333, 502], [1325, 493],
    [1337, 486], [1350, 497], [1357, 508], [1363, 493], [1378, 488],
    [1380, 500], [1394, 501], [1397, 512], [1382, 528], [1372, 548],
    [1360, 563], [1360, 790]],
  [[1320, 797], [1320, 613], [1313, 604], [1309, 590], [1300, 585],
    [1295, 589], [1298, 594], [1303, 598], [1302, 610], [1298, 618],
    [1291, 620], [1285, 613], [1284, 599], [1291, 590], [1297, 579],
    [1304, 579], [1315, 588], [1320, 600], [1321, 578], [1326, 573],
    [1330, 580], [1329, 599], [1338, 581], [1345, 578], [1351, 582],
    [1351, 588], [1344, 586], [1336, 602], [1332, 613], [1329, 797],
    [1333, 803], [1329, 808], [1320, 808], [1317, 803]],
];
const pixelsPerSecond = 43;
const offscreenPause = 1500;
const bell = createGameCue("assets/audio/tram-bell.mp3", { useButtonMix: true, volume: 4.1 });

function curve(a, b, c, d, t) {
  return b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d
    + t * (3 * b - 3 * c + d - a)));
}

function sampleTrack() {
  const samples = [{ x: track[0][0], y: track[0][1], distance: 0 }];
  for (let i = 0; i < track.length - 1; i++) {
    const a = track[Math.max(0, i - 1)];
    const b = track[i];
    const c = track[i + 1];
    const d = track[Math.min(track.length - 1, i + 2)];
    for (let sample = 1; sample <= 16; sample++) {
      const t = sample / 16;
      const x = curve(a[0], b[0], c[0], d[0], t);
      const y = curve(a[1], b[1], c[1], d[1], t);
      const previous = samples.at(-1);
      samples.push({ x, y, distance: previous.distance + Math.hypot(x - previous.x, y - previous.y) });
    }
  }
  return samples;
}

async function loadSprite(name) {
  const image = new Image();
  image.src = "assets/title/title-tram-" + name + ".png";
  await image.decode();
  return image;
}

function drawSide(sprite, left, right) {
  const width = right.x - left.x;
  const stripCount = Math.max(1, Math.ceil(width / 2));
  const sourceWidth = sprite.width / stripCount;
  for (let i = 0; i < stripCount; i++) {
    const t = (i + .5) / stripCount;
    const height = left.height + (right.height - left.height) * t;
    const floor = left.floor + (right.floor - left.floor) * t;
    const start = left.x + i * width / stripCount;
    const end = left.x + (i + 1) * width / stripCount;
    // Overlap neighboring strips on whole pixels so the track can't show through.
    const drawLeft = i === 0 ? start : Math.floor(start);
    const drawRight = i === stripCount - 1 ? end : Math.ceil(end);
    context.drawImage(sprite, i * sourceWidth, 0, sourceWidth, sprite.height,
      drawLeft, floor - height, drawRight - drawLeft, height);
  }
}

function drawRoof(near, far, frontWidth, direction, depth) {
  const nearEave = near.floor - near.height * .79;
  const farEave = far.floor - far.height * .79;
  const roofWidth = direction * frontWidth * .54;
  const rise = near.height * .064 * depth;
  const farRise = rise * far.height / near.height;

  // Project across the top from the visible side to the opposite eave.
  function roofPoint(along, across) {
    const edgeX = near.x + (far.x - near.x) * along;
    const edgeY = nearEave + (farEave - nearEave) * along;
    const edgeRise = rise + (farRise - rise) * along;
    const crown = 4 * across * (1 - across);
    const roofY = edgeY - edgeRise * (across * .5 + crown);
    context.lineTo(Math.round(edgeX - roofWidth * across), Math.round(roofY));
  }

  const light = context.createLinearGradient(near.x - roofWidth, nearEave - rise, near.x, nearEave);
  light.addColorStop(0, "#31583e");
  light.addColorStop(.48, "#6b925d");
  light.addColorStop(1, "#285b3d");
  context.fillStyle = light;
  context.strokeStyle = "#1e3325";
  context.lineWidth = 2;
  context.beginPath();
  roofPoint(0, .04);
  roofPoint(0, .28);
  roofPoint(.02, .53);
  roofPoint(.06, .82);
  roofPoint(.11, 1);
  roofPoint(.89, 1);
  roofPoint(.94, .82);
  roofPoint(.98, .53);
  roofPoint(1, .28);
  roofPoint(1, .04);
  context.closePath();
  context.fill();
  context.stroke();

  context.beginPath();
  roofPoint(.12, .56);
  roofPoint(.88, .56);
  context.strokeStyle = "#8cac77";
  context.lineWidth = 1;
  context.stroke();
}

function maskForeground() {
  context.globalCompositeOperation = "destination-out";
  for (const outline of foreground) {
    context.beginPath();
    for (const [x, y] of outline) context.lineTo(x, y);
    context.closePath();
    context.fill();
  }
  context.globalCompositeOperation = "source-over";
}

async function startTram() {
  const [front, side] = await Promise.all([loadSprite("front"), loadSprite("side")]);
  const samples = sampleTrack();
  const tripLength = samples.at(-1).distance;
  const tripDuration = 1000 * tripLength / pixelsPerSecond;
  const startDistance = samples[5 * 16].distance;
  const exitDistance = samples[15 * 16].distance;
  // On the first leg the tram passes behind the lamp, then returns on the foreground track.
  const foregroundDistance = samples[7 * 16].distance;
  let lastFrame = -Infinity;
  let request;
  let elapsed = 0;
  let previousTime;
  let bellCycle = -1;
  const cycleDuration = tripDuration + offscreenPause;
  const bellDistance = exitDistance - pixelsPerSecond * .95;

  function pointAt(distance) {
    const index = Math.max(1, samples.findIndex(sample => sample.distance >= distance));
    const previous = samples[Math.max(0, index - 1)];
    const next = samples[Math.max(1, index)];
    const fraction = (distance - previous.distance) / (next.distance - previous.distance);
    return {
      x: previous.x + (next.x - previous.x) * fraction,
      y: previous.y + (next.y - previous.y) * fraction,
    };
  }

  function render(distance) {
    context.clearRect(0, 0, canvas.width, canvas.height);
    if (distance > tripLength) return;
    const { x, y } = pointAt(distance);
    const depth = Math.max(-.55, Math.min(1, (distance - startDistance) / (exitDistance - startDistance)));
    const height = 89 + depth * 77;
    const frontFloor = y + height * .022;
    // The approach is farther away than the foreground track.
    const approach = Math.max(0, Math.min(1, (distance - startDistance) / 45));
    const back = pointAt(distance - height * (.70 + .28 * approach));
    const yaw = Math.atan2(x - back.x, Math.max(1, (y - back.y) * 1.55));
    const turn = Math.sin(yaw);
    const frontWidth = height * (front.width / front.height) * (.83 + .32 * Math.cos(yaw));
    const sideDirection = Math.sign(-turn);
    // The silhouettes have transparent corners. Tuck the side behind the visible
    // edge of the front so both faces meet at the body and at the wheelbase.
    const near = { x: x + sideDirection * frontWidth * .32, floor: frontFloor, height: height * 1.06 };
    const farX = back.x + sideDirection * frontWidth * .43;
    const exposedWidth = sideDirection * (farX - x) - frontWidth / 2;
    if (exposedWidth > 6) {
      const depth = Math.min(1, (exposedWidth - 6) / 32) ** 2;
      const rearOffset = Math.max(-height * .27, Math.min(height * .27, back.y - y));
      const far = {
        x: farX - sideDirection * 6 * (1 - depth),
        floor: frontFloor + rearOffset * depth,
        height: near.height - height * (.03 + .20 * Math.abs(turn)) * depth,
      };
      drawRoof(near, far, frontWidth, sideDirection, depth);
      drawSide(side, sideDirection > 0 ? near : far, sideDirection > 0 ? far : near);
    }
    context.drawImage(front, x - frontWidth / 2, frontFloor - height, frontWidth, height);
    if (distance < foregroundDistance) maskForeground();
  }

  function animate(now) {
    request = requestAnimationFrame(animate);
    if (document.hidden) { previousTime = undefined; return; }
    elapsed += Math.min(now - (previousTime ?? now), 100);
    previousTime = now;
    if (now - lastFrame < 33) return;
    lastFrame = now;
    const cycle = Math.floor(elapsed / cycleDuration);
    const distance = elapsed % cycleDuration * pixelsPerSecond / 1000;
    if (cycle !== bellCycle && distance >= bellDistance) {
      bellCycle = cycle;
      bell.play();
    }
    render(distance);
  }

  function update() {
    cancelAnimationFrame(request);
    bell.stop();
    bellCycle = -1;
    context.clearRect(0, 0, canvas.width, canvas.height);
    if (title.hidden) return;
    if (reducedMotion.matches) {
      render(startDistance);
    } else {
      elapsed = 0;
      previousTime = undefined;
      lastFrame = -Infinity;
      request = requestAnimationFrame(animate);
    }
  }

  new MutationObserver(update).observe(title, { attributes: true, attributeFilter: ["hidden"] });
  reducedMotion.addEventListener("change", update);
  update();
}

if (context) startTram().catch(() => context.clearRect(0, 0, canvas.width, canvas.height));
