// ============================================================
// 街道事件层：把 0001 的 L4 事件接到张可馨版 canvas 街道上
// - 走近招牌 → 边缘高亮 + 感叹号（沿用 0001 的视觉）
// - 按 F 进入对应事件
// - 加连威老道：街边纸团，点击拾取后进入恐怖传闻支线
// - 诈骗来电：由街道行走随机触发，不占地图标识
// ============================================================
import { balloonWorldPosition, highlightedPlaques, stationEntrancePosition } from "./level-config.js";
import { streetLive } from "./street.js";

const scene = document.querySelector("#tsim-sha-tsui-scene");
const canvas = scene?.querySelector("canvas");
const layer = document.querySelector("#streetEventLayer");
const prompt = document.querySelector("#l4Prompt");
const l4Layer = document.querySelector("#l4Layer");
const overlay = document.querySelector("#eventOverlay");
const journalDialog = document.querySelector("#journal");

const ART_W = 4403;
const ART_H = 934;
const NEAR_PAD = 74;
const DONE_KEY = "hong-kong-diary:events-done";

const EVENTS = [
  { id: "chongking", plaque: 0, label: "重慶大廈", verb: "走进重庆大厦" },
  { id: "tea", plaque: 1, label: "紅茶餐廳", verb: "进入红茶冰室" },
  { id: "harbour", plaque: 2, label: "海港城", verb: "进入海港城" },
];

// 突发事件状态每次重新打开页面都归零（用户要求：不跨会话记忆）
const done = new Set();
try {
  localStorage.removeItem(DONE_KEY);
} catch {
  // 存储不可用时本来也不会留下记录
}

let near = null;
let busy = false;
let oldStreet = false;
// 取消过支线后先解除触发，等玩家走远再重新生效，否则一关掉就又被弹出来
let kalingArmed = true;
// ---------- 诈骗来电：固定在游戏时间 10:30 响一次 ----------
const SCAM_TIME = 10 * 3600 + 30 * 60;  // 上午 10:30
const SCAM_WALK_AFTER = 2;        // 若当时正在别的事件里，结束后还要走 2 秒才响
let scamFired = false;            // 整局只响一次（接听、拒绝、中途退出都算响过）
let scamPending = false;          // 10:30 到点时正卡在别的事件里
let scamWalk = 0;                 // 事件结束后累计的行走秒数
let lastTick = 0;

// ---------- 招牌标记 ----------
const marks = EVENTS.map(item => {
  const bounds = highlightedPlaques[item.plaque];
  const el = document.createElement("div");
  el.className = "l4-sign";
  el.dataset.event = item.id;
  el.innerHTML = '<i class="l4-sign-alert" aria-hidden="true"></i>';
  el.setAttribute("role", "presentation");
  layer?.appendChild(el);
  return { ...item, bounds, el };
});

// ---------- 街口气球（加连威老道支线） ----------
// 圣安德烈堂侧门外系的这只美人鱼气球就是支线地标：走到它旁边会自动触发，
// 不再需要点地上的纸团。
// 距离全部按「占街宽的比例」算，换画布尺寸也不会跑偏。
const BALLOON_ZONE = 0.05;      // 走进这个范围先起灰雾 + 出提示
const BALLOON_TRIGGER = 0.034;  // 再靠近就触发事件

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
  if (canvas) canvas.style.filter = on ? "saturate(.45) contrast(.96) brightness(.93)" : "";
}

function setPrompt(text) {
  if (!prompt) return;
  if (text) {
    prompt.innerHTML = text;
    prompt.classList.add("is-on");
  } else {
    prompt.classList.remove("is-on");
  }
}

function paintMark(mark, camera, scale, width) {
  // canvas 内部像素 → CSS 像素的比例（场景按 aspect-ratio 缩放显示）
  const k = canvas.clientWidth / canvas.width;
  const [left, top, right, bottom] = mark.bounds;
  const worldLeft = left * scale;
  const w = (right - left) * scale;
  const h = (bottom - top) * scale;
  let x = ((worldLeft - camera) % width + width) % width;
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
    const hit = gap <= reach && sx !== null;
    mark.el.classList.toggle("is-near", hit && !busy);
    mark.el.classList.toggle("is-done", done.has(mark.id) && !hit);
    if (hit && (!best || gap < best.gap)) best = { mark, gap };
  }
  return best;
}

// ---------- 街道每帧 ----------
function tick() {
  requestAnimationFrame(tick);
  if (!scene || scene.hidden) {
    setPrompt("");
    return;
  }

  const now = performance.now();
  const dt = lastTick ? Math.min(.08, (now - lastTick) / 1000) : 0;
  lastTick = now;

  // 10:30 到了但还没响过 —— 正在事件里就记一笔，等事件结束再补
  const scamDue = !scamFired && streetLive.time >= SCAM_TIME;
  if (busy) {
    if (scamDue && !scamPending) {
      scamPending = true;
      scamWalk = 0;
    }
    return;
  }
  // 手账打开时，招牌高亮与提示条都收起来，手账在最上层（来电也等关了再说）
  if (journalDialog?.open) {
    setPrompt("");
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

  const best = nearest();
  near = best ? best.mark : null;

  // 美人鱼气球：只有真正走到它旁边才起灰雾，然后自动触发加连威老道支线。
  // 以前用固定 320px 判「近」，站在海港城牌匾上就已经算近了，
  // 所以刚做完上一个事件画面就灰掉 —— 现在改成按街宽的比例算，必须贴身才起雾。
  let balloonNear = false;
  if (streetLive.streetWidth > 0 && !done.has("kaling")) {
    const width = streetLive.streetWidth;
    const gap = wrapDistance(streetLive.distance, balloonWorldX(), width);
    // 取消过支线就先解除触发，走远出一段才重新武装
    if (!kalingArmed && gap > width * BALLOON_ZONE * 1.8) kalingArmed = true;
    balloonNear = kalingArmed && gap < width * BALLOON_ZONE;
    // 站在海港城/红茶招牌判定区里时不起雾，避免「刚做完上一个事件天就阴了」
    setGloom(balloonNear && !near);
    if (kalingArmed && gap < width * BALLOON_TRIGGER) {
      openEvent("kaling");
      return;
    }
  } else {
    // 事件已经看过（或还没进街道）：不保留任何灰雾
    setGloom(false);
  }

  if (near) {
    const state = done.has(near.id) ? "已记录在手帐" : `<kbd>F</kbd> ${near.verb}`;
    setPrompt(`已到达 ${near.label} · ${state}`);
  } else if (balloonNear && !busy) {
    setPrompt("加连威老道街口 · 美人鱼气球下面好像压着什么");
  } else {
    setPrompt("");
  }
}

// ---------- 进入事件 ----------
function enterRoom(id) {
  if (!window.RoomEngine || !l4Layer) return;
  l4Layer.classList.add("active");
  window.RoomEngine.enter(id);
}

function leaveRoom() {
  window.RoomEngine?.exit();
  const viewport = document.querySelector("#adventureViewport");
  if (viewport) viewport.innerHTML = "";
  l4Layer?.classList.remove("active");
}

function openEvent(id) {
  if (busy) return;
  if (done.has(id)) {
    setPrompt("这段事件已经记入手帐");
    setTimeout(() => { if (!busy) setPrompt(""); }, 1400);
    return;
  }
  if (!window.StoryEngine) return;
  busy = true;
  document.body.classList.add("story-paused");
  setPrompt("");
  if (id === "tea" || id === "harbour") enterRoom(id);
  window.StoryEngine.start(id, {
    onFinish: result => {
      done.add(id);
      leaveRoom();
      busy = false;
      setGloom(false);   // 事件结束，天气恢复原样
      document.body.classList.remove("story-paused");
      if (overlay) overlay.classList.remove("open");
      const land = result?.title ? `事件完成 · ${result.title}` : "事件完成";
      setPrompt(land);
      setTimeout(() => { if (!busy) setPrompt(""); }, 2200);
    },
    onCancel: () => {
      leaveRoom();
      busy = false;
      if (id === "kaling") kalingArmed = false;
      setGloom(false);   // 中途退出也一样恢复
      document.body.classList.remove("story-paused");
      if (overlay) overlay.classList.remove("open");
    }
  });
}

// ---------- 按键与浮层按钮 ----------
document.addEventListener("keydown", event => {
  if (busy || scene?.hidden) return;
  if (event.key === "f" || event.key === "F") {
    if (near && !done.has(near.id)) {
      event.preventDefault();
      openEvent(near.id);
    }
  }
});

document.querySelector("#eventClose")?.addEventListener("click", () => {
  if (!busy) return;
  window.StoryEngine?.cancel();
  leaveRoom();
  busy = false;
  setGloom(false);
  document.body.classList.remove("story-paused");
  overlay?.classList.remove("open");
});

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
  setPrompt("");
  setGloom(false);
});

requestAnimationFrame(tick);

void stationEntrancePosition;
