import { claimTask, completeTask, getTask, saveTaskProgress, taskCompleted, taskDefinitions } from "../../hud/journal-tasks.js";
import { showHudForScene, showRoomHud } from "../../hud/hud.js";
import { openJournal, setJournalRoom, closeJournal, receiveBackpackItem } from "../../hud/journal.js";
import { createGameCue, createDialogueVoice, getAudioSetting } from "../../core/audio.js";
// ============================================================
// 街道事件层：把 0001 的 L4 事件接到张可馨版 canvas 街道上
// - 走近招牌 → 边缘高亮 + 感叹号（沿用 0001 的视觉）
// - 点击招牌进入事件
// - 加连威老道：街边纸团，点击拾取后进入恐怖传闻支线
// - 诈骗来电：由街道行走随机触发，不占地图标识
// ============================================================
import { balloonWorldPosition, highlightedPlaques, videoLandmarks } from "./level-config.js";
import { returnToLandmark, streetLive } from "./street.js";

const scene = document.querySelector("#tsim-sha-tsui-scene");
const canvas = scene?.querySelector("canvas");
const balloon = scene.querySelector("#street-balloon");
const streetNews = document.querySelector("#street-news");
const layer = document.querySelector("#streetEventLayer");
const l4Layer = document.querySelector("#l4Layer");
const overlay = document.querySelector("#eventOverlay");
const backpack = document.querySelector("#backpack");
const journalDialog = document.querySelector("#journal");
const phone = document.querySelector("#eventPhone");
const sceneMusic = Object.fromEntries(Object.keys(taskDefinitions).map(id => [
  id, createGameCue(`assets/audio/l4-${id}.mp3`, { loop: true, volume: .24, useMusicMix: true }),
]));
const dialogueVoices = {
  female: createDialogueVoice("girl", .72),
  male: createDialogueVoice("boy", .72),
};
let activeMusic;
const teaAmbience = document.createElement("audio");
teaAmbience.id = "tea-restaurant-ambience";
teaAmbience.src = "assets/audio/l4-tea-ambience.mp3";
teaAmbience.loop = true;
teaAmbience.preload = "auto";
document.body.append(teaAmbience);

function syncTeaAmbienceVolume() {
  const { level, muted } = getAudioSetting("music");
  teaAmbience.volume = muted ? 0 : 0.28 * Math.sqrt(level / 100);
}
document.addEventListener("input", syncTeaAmbienceVolume);
document.addEventListener("click", syncTeaAmbienceVolume);
const callerVoice = createDialogueVoice("girl");
const ringtone = createGameCue("assets/audio/phone-ring.m4a", { loop: true, volume: .43 });
new MutationObserver(() => {
  if (phone.classList.contains("is-ringing")) ringtone.play();
  else ringtone.stop();
}).observe(phone, { attributeFilter: ["class"] });

const ART_W = 4403;
const ART_H = 934;
const NEAR_PAD = 74;
const EVENTS = [
  { id: "chongking", plaque: 0, label: "重慶大廈", verb: "走进重庆大厦" },
  { id: "tea", plaque: 1, label: "紅茶餐廳", verb: "进入红茶冰室" },
  { id: "harbour", plaque: 2, label: "海港城", verb: "进入海港城" },
];

let near = null;
let busy = false;
let hudPromoted = false;
let oldStreet = false;
// 取消过支线后先解除触发，等玩家走远再重新生效，否则一关掉就又被弹出来
let kalingArmed = true;
// ---------- 诈骗来电：固定在游戏时间 10:30 响一次 ----------
const SCAM_TIME = 10 * 3600 + 30 * 60;  // 上午 10:30
const SCAM_WALK_AFTER = 2;        // 若当时正在别的事件里，结束后还要走 2 秒才响
let scamRun = -1;
let scamDay = -1;
let scamFired = false;
let scamBlocked = false;
let scamPending = false;          // 10:30 到点时正卡在别的事件里
let scamWalk = 0;                 // 事件结束后累计的行走秒数
let lastTick = 0;

const videoDialog = document.querySelector("#landmark-video");
const video = videoDialog.querySelector("video");
const avenueOutline = `<svg aria-hidden="true" class="avenue-outline" viewBox="3590 593 569 217">
  <g transform="translate(3590 560)">
    <path d="M27 147H366Q373 147 378 165L377 171 371 177H24Q14 177 16 167Z
      M24 178H41V234L46 240 43 246H23L20 241 25 234Z
      M134 178H152V236L157 240 155 246H133L130 241 135 235Z
      M239 178H257V236L262 240 259 246H237L235 242 240 236Z
      M350 178H369V234L374 240 372 246H351L348 242 352 236Z
      M41 188H134V192H41ZM152 188H239V192H152ZM257 188H350V192H257Z
      M41 205H134V209H41ZM152 205H239V209H152ZM257 205H350V209H257Z
      M41 221H134V225H41ZM152 221H239V225H152ZM257 221H350V225H257Z"/>
    <path d="M399 235H410L412 228 405 220 406 215Q394 211 394 202L393 187 399 182 409 180 418 179 425 175 431 177 435 184 436 195 441 192 447 191 449 198 443 208 436 214 432 219 431 232 444 235V242L438 245H404L399 242Z"/>
    <path d="M475 230 485 226 486 219 491 209 486 193 482 181 482 170 487 158 492 147 497 137 496 122 493 111 489 124 482 137 480 146 474 153 468 157 469 151 476 144 480 130 486 116 490 104 485 100 481 94 485 88 487 80 492 76 500 74 506 80 507 89 503 93 512 92 517 83 521 69 522 61 518 55 518 46 523 40 529 39 535 42 537 49 533 56 527 62 524 76 520 88 516 99 519 106 517 122 519 130 525 140 525 148 519 154 516 167 510 183 509 200 511 208 518 204 521 205 521 212 516 223 530 228 532 241 525 245H483L475 241Z"/>
  </g>
</svg>`;
const landmarkMusic = createGameCue("assets/audio/landmark-dusk.mp3", { loop: true, volume: .42, useMusicMix: true });
const fountain = createGameCue("assets/audio/landmark-fountain.mp3", { loop: true, volume: .29 });
const waves = createGameCue("assets/audio/landmark-waves.mp3", { loop: true, volume: .23 });
const horn = createGameCue("assets/audio/landmark-horn.mp3", { volume: .13 });
const videoPosters = new Map();
const gameHud = document.querySelector("#game-hud");
const hudHome = gameHud.parentElement;
const hudNextSibling = gameHud.nextSibling;
let activeLandmark;
let returnWithLoading;
let videoEnding = false;
let landmarkAudioStarted = false;

function stopLandmarkAudio() {
  landmarkMusic.stop();
  fountain.stop();
  waves.stop();
  horn.stop();
  landmarkAudioStarted = false;
}

video.addEventListener("playing", () => {
  if (!activeLandmark || videoEnding || landmarkAudioStarted) return;
  landmarkAudioStarted = true;
  landmarkMusic.play();
  if (activeLandmark.file === "kowloon-park.mp4") {
    fountain.play();
  } else {
    waves.play();
    horn.play();
  }
});

export function bindLandmarkReturn(callback) {
  returnWithLoading = callback;
}
const landmarkButtons = videoLandmarks.map(landmark => {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "street-landmark";
  if (landmark.file === "kowloon-park.mp4") {
    el.classList.add("kowloon-park-landmark");
  } else {
    el.classList.add("avenue-landmark");
    el.innerHTML = avenueOutline;
  }
  el.setAttribute("aria-label", `观看${landmark.label}短片`);
  el.hidden = true;
  el.addEventListener("click", () => {
    if (busy || backpack.open || journalDialog?.open || !streetLive.active) return;
    activeLandmark = landmark;
    busy = true;
    document.body.classList.add("story-paused");
    videoDialog.setAttribute("aria-label", landmark.label);
    video.poster = "assets/video/" + landmark.file.replace(".mp4", "-poster.jpg");
    video.muted = true;
    video.src = "assets/video/" + landmark.file + "?v=2";
    videoDialog.append(gameHud);
    setJournalRoom(true, videoDialog);
    showRoomHud(landmark.label);
    videoDialog.showModal();
    video.play().catch(() => {
      if (activeLandmark !== landmark) return;
      video.muted = true;
      video.play().catch(() => {});
    });
  });
  layer.appendChild(el);
  return { ...landmark, el };
});

function closeLandmark(restorePosition = true, releaseStreet = true) {
  if (!activeLandmark) return;
  const landmark = activeLandmark;
  activeLandmark = undefined;
  stopLandmarkAudio();
  video.pause();
  video.removeAttribute("src");
  video.load();
  setJournalRoom(false);
  hudHome.insertBefore(gameHud, hudNextSibling);
  if (!scene.hidden) showHudForScene(scene);
  videoDialog.close();
  if (releaseStreet) releaseLandmark();
  if (restorePosition && streetLive.active) returnToLandmark(landmark.returnAt, ART_W);
}

function releaseLandmark() {
  busy = false;
  document.body.classList.remove("story-paused");
}

videoDialog.addEventListener("click", event => {
  if (videoEnding || gameHud.contains(event.target) || journalDialog.contains(event.target)) return;
  closeLandmark();
});
videoDialog.addEventListener("cancel", event => {
  event.preventDefault();
  if (!videoEnding) closeLandmark();
});
video.addEventListener("error", () => { if (!videoEnding) closeLandmark(); });
video.addEventListener("ended", async () => {
  if (!activeLandmark || videoEnding) return;
  videoEnding = true;
  stopLandmarkAudio();
  try {
    await returnWithLoading(() => closeLandmark(true, false));
  } finally {
    closeLandmark();
    videoEnding = false;
    releaseLandmark();
  }
});

// ---------- 招牌标记 ----------
const marks = EVENTS.map(item => {
  const bounds = highlightedPlaques[item.plaque];
  const el = document.createElement("button");
  el.className = "l4-sign";
  el.type = "button";
  el.hidden = true;
  el.setAttribute("aria-label", item.verb);
  el.addEventListener("click", () => {
    if (!scene.hidden && streetLive.active && !journalDialog?.open) openEvent(item.id);
  });
  el.dataset.event = item.id;
  el.innerHTML = '<i class="l4-sign-alert" aria-hidden="true"></i>';
  layer?.appendChild(el);
  return { ...item, bounds, el };
});

// ---------- 街口气球（加连威老道支线） ----------
// 圣安德烈堂侧门外系的这只美人鱼气球就是支线地标：点击气球进入支线。
// 距离全部按「占街宽的比例」算，换画布尺寸也不会跑偏。
const BALLOON_ZONE = 0.05;      // 走进这个范围先起灰雾 + 出提示

function balloonWorldX() {
  return balloonWorldPosition * streetLive.streetWidth;
}

function wrapDistance(a, b, width) {
  if (!width) return Infinity;
  const raw = Math.abs(a - b) % width;
  return Math.min(raw, width - raw);
}

// 灰雾只在这一段老街口生效；事件一结束立刻恢复原样。
function setGloom(on) {
  if (oldStreet === on) return;
  oldStreet = on;
  balloon.classList.toggle("show-guide", on);
  if (canvas) canvas.style.filter = on ? "saturate(.45) contrast(.96) brightness(.93)" : "";
}


function paintMark(mark, camera, scale, width) {
  // canvas 内部像素 → CSS 像素的比例（场景按 aspect-ratio 缩放显示）
  const k = canvas.clientWidth / canvas.width;
  const [left, top, right, bottom] = mark.bounds;
  const worldLeft = left * scale;
  const w = (right - left) * scale;
  const h = (bottom - top) * scale;
  let x = ((worldLeft - camera) % width + width) % width;
  if (x > width - w) x -= width;
  const onScreen = x < canvas.width;
  mark.el.style.width = `${w * k}px`;
  mark.el.style.height = `${h * k}px`;
  mark.el.style.top = `${top * scale * k}px`;
  if (!onScreen) {
    mark.el.style.left = "-9999px";
    return null;
  }
  mark.el.style.left = `${x * k}px`;
  return x;
}

function nearest() {
  if (!streetLive.active || streetLive.streetWidth <= 0) return null;
  const scale = canvas.height / ART_H;
  const width = streetLive.streetWidth;
  const camera = streetLive.camera;
  let best = null;
  for (const mark of marks) {
    const [left, , right] = mark.bounds;
    const center = ((left + right) / 2) * scale;
    const gap = wrapDistance(streetLive.distance, center, width);
    const reach = ((right - left) / 2) * scale + NEAR_PAD;
    const sx = paintMark(mark, camera, scale, width);
    mark.el.hidden = sx === null;
    const hit = gap <= reach && sx !== null;
    mark.el.classList.toggle("is-near", hit && !busy);
    mark.el.classList.toggle("is-done", taskCompleted(mark.id) && !hit);
    if (hit && (!best || gap < best.gap)) best = { mark, gap };
  }
  return best;
}

// ---------- 街道每帧 ----------
function tick() {
  requestAnimationFrame(tick);
  if (!scene || scene.hidden) {
    return;
  }

  if (!videoPosters.size) {
    for (const { file } of videoLandmarks) {
      const poster = new Image();
      poster.src = "assets/video/" + file.replace(".mp4", "-poster.jpg");
      videoPosters.set(file, poster);
    }
  }
  const now = performance.now();
  const dt = lastTick ? Math.min(.08, (now - lastTick) / 1000) : 0;
  lastTick = now;

  // 10:30 到了但还没响过 —— 正在事件里就记一笔，等事件结束再补
  if (scamRun !== streetLive.run) {
    kalingArmed = true;
    scamRun = streetLive.run;
    scamDay = -1;
    scamBlocked = false;
  }
  if (scamDay !== streetLive.day) {
    scamDay = streetLive.day;
    scamFired = false;
    scamPending = false;
    scamWalk = 0;
  }
  const scamDue = !scamBlocked && !scamFired && streetLive.time >= SCAM_TIME;
  if (busy) {
    if (scamDue && !scamPending) {
      scamPending = true;
      scamWalk = 0;
    }
    return;
  }
  // 手账打开时，招牌高亮与提示条都收起来，手账在最上层（来电也等关了再说）
  if (journalDialog?.open || backpack.open || streetNews.open) {
    for (const mark of marks) mark.el.classList.remove("is-near");
    return;
  }

  if (scamDue) {
    if (scamPending) {
      // 事件已经结束：人物再走满两秒才响
      if (streetLive.moving) scamWalk += dt;
      if (scamWalk >= SCAM_WALK_AFTER) {
        scamFired = true;
        scamPending = false;
        openEvent("scam");
        return;
      }
    } else {
      // 10:30 到点时人就在街上 —— 立即响
      scamFired = true;
      openEvent("scam");
      return;
    }
  }

  for (const landmark of landmarkButtons) {
    landmark.el.hidden = !streetLive.active
      || paintMark(landmark, streetLive.camera, canvas.height / ART_H, streetLive.streetWidth) === null;
  }
  const best = nearest();
  near = best ? best.mark : null;

  // 美人鱼气球：只有真正走到它旁边才起灰雾，点击气球进入加连威老道支线。
  // 以前用固定 320px 判「近」，站在海港城牌匾上就已经算近了，
  // 所以刚做完上一个事件画面就灰掉 —— 现在改成按街宽的比例算，必须贴身才起雾。
  let balloonNear = false;
  if (streetLive.streetWidth > 0) {
    const width = streetLive.streetWidth;
    const gap = wrapDistance(streetLive.distance, balloonWorldX(), width);
    // 取消过支线就先解除触发，走远出一段才重新武装
    if (!kalingArmed && gap > width * BALLOON_ZONE * 1.8) kalingArmed = true;
    balloonNear = kalingArmed && gap < width * BALLOON_ZONE;
    // 站在海港城/红茶招牌判定区里时不起雾，避免「刚做完上一个事件天就阴了」
    setGloom(balloonNear);
  } else {
    // 街道没有加载时不保留灰雾
    setGloom(false);
  }

}

// ---------- 进入事件 ----------
function enterRoom(id) {
  if (!window.RoomEngine || !l4Layer) return;
  l4Layer.classList.add("active");
  window.RoomEngine.enter(id);
}

function leaveRoom() {
  activeMusic?.stop();
  teaAmbience.pause();
  teaAmbience.currentTime = 0;
  activeMusic = undefined;
  closeJournal();
  if (hudPromoted) {
    setJournalRoom(false);
    showHudForScene(scene);
    hudPromoted = false;
  }
  window.RoomEngine?.exit();
  const viewport = document.querySelector("#adventureViewport");
  if (viewport) viewport.innerHTML = "";
  l4Layer?.classList.remove("active");
}

function openEvent(id) {
  if (busy) return;
  const replay = taskCompleted(id);
  if (!window.StoryEngine) return;
  busy = true;
  document.body.classList.add("story-paused");
  const usesRoom = id === "tea" || id === "harbour";
  if (usesRoom) enterRoom(id);
  const introArt = window.StoryEngine.introArt?.(id);
  let backdropReady;
  if (introArt) {
    const backdrop = new Image();
    backdrop.className = "l4-intro-backdrop";
    backdrop.alt = "";
    backdrop.src = introArt;
    document.querySelector("#adventureViewport").replaceChildren(backdrop);
    l4Layer.classList.add("active");
    backdropReady = backdrop.decode().catch(() => {});
  } else if (usesRoom) {
    backdropReady = document.querySelector("#adventureViewport .room-background")?.decode().catch(() => {});
  }
  if (["tea", "harbour", "chongking", "scam", "kaling"].includes(id)) {
    hudPromoted = true;
    setJournalRoom(true);
    showRoomHud({ tea: "红茶餐厅", harbour: "海港城", chongking: "重庆大厦", kaling: "加连威老道", scam: "尖沙咀" }[id]);
  }
  const task = taskDefinitions[id];
  activeMusic = sceneMusic[id];
  activeMusic?.play();
  if (id === "tea") {
    syncTeaAmbienceVolume();
    teaAmbience.play().catch(error => console.warn("Red Tea Restaurant ambience:", error));
  }
  const callbacks = {
    onCallerVoice: speaking => speaking ? callerVoice.play() : callerVoice.stop(),
    replay,
    onProgress: progress => saveTaskProgress(id, progress),
    onPickup: receiveBackpackItem,
    onVoice: voice => {
      dialogueVoices.female.stop();
      dialogueVoices.male.stop();
      dialogueVoices[voice]?.play();
    },
    onSettle: result => { if (task && result.pass !== false && !replay) completeTask(id); },
    onIncomingResponse: response => {
      if (response === "decline") scamBlocked = true;
    },
    onFinish: () => {
      leaveRoom();
      busy = false;
      setGloom(false);   // 事件结束，天气恢复原样
      document.body.classList.remove("story-paused");
      if (overlay) overlay.classList.remove("open");
    },
    onCancel: () => {
      leaveRoom();
      busy = false;
      if (id === "kaling") kalingArmed = false;
      setGloom(false);   // 中途退出也一样恢复
      document.body.classList.remove("story-paused");
      if (overlay) overlay.classList.remove("open");
    }
  };
  const startDialogue = () => {
    if (busy && streetLive.active && (!usesRoom || window.RoomEngine?.active)) {
      window.StoryEngine.start(id, callbacks);
    }
  };
  const enterQuest = () => {
    if (!busy || !streetLive.active) return;
    const existingTask = getTask(id);
    if (!task || existingTask) {
      if (existingTask && !replay) callbacks.progress = existingTask.progress;
      startDialogue();
      return;
    }
    callbacks.progress = claimTask(id).progress;
    openJournal("tasks", false, startDialogue, id).then(opened => {
      if (!opened) startDialogue();
    });
  };
  if (backdropReady) backdropReady.then(enterQuest);
  else enterQuest();
}

// ---------- 按键与浮层按钮 ----------
balloon.addEventListener("click", () => {
  if (streetLive.active && oldStreet && !journalDialog?.open && !streetNews.open) openEvent("kaling");
});

function closeStreetEvent() {
  if (!busy) return;
  if (phone.classList.contains("is-ringing")) {
    document.querySelector("#phone-decline").click();
    return;
  }
  window.StoryEngine?.cancel();
  leaveRoom();
  busy = false;
  setGloom(false);
  document.body.classList.remove("story-paused");
  overlay?.classList.remove("open");
}

for (const button of document.querySelectorAll("#eventClose, #chongking-close, #phone-close")) {
  button.addEventListener("click", closeStreetEvent);
}

const drawer = document.querySelector("#eventReferenceDrawer");
document.querySelector("#eventReferenceToggle")?.addEventListener("click", () => {
  if (!drawer) return;
  drawer.hidden = !drawer.hidden;
  const frame = document.querySelector("#eventReferenceFrame");
  if (!drawer.hidden && frame && frame.dataset.referenceSrc && !frame.src) {
    frame.src = frame.dataset.referenceSrc;
  }
});
document.querySelector("#eventReferenceClose")?.addEventListener("click", () => {
  if (drawer) drawer.hidden = true;
});

// 离开街道时清掉状态
window.addEventListener("hong-kong-diary:street-leave", () => {
  closeLandmark(false);
  if (busy) closeStreetEvent();
  setGloom(false);
});

requestAnimationFrame(tick);
