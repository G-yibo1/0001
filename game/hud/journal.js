import { flyInventoryItem } from "./item-flight.js";
import { listTasks, preferredTask, rememberTask, taskDefinitions } from "./journal-tasks.js";
import { drawMapPlaques } from "./map-plaques.js";

const journal = document.querySelector("#journal");
const landmarkVideo = document.querySelector("#landmark-video");
const book = journal.querySelector(".journal-book");
const toggle = document.querySelector("#hud-journal-button");
const close = journal.querySelector(".journal-close");
const tabs = [...journal.querySelectorAll("[data-journal-tab]")];
const status = journal.querySelector(".journal-status");
const map = journal.querySelector("#journal-map-page");
const overview = map.querySelector("#journal-overview");
const overviewImage = overview.querySelector(".map-base");
const overviewCanvas = overview.querySelector("canvas");
const region = map.querySelector("#journal-region");
const regionImage = region.querySelector(".map-base");
const regionLocked = region.querySelector(".map-locked");
const regionCanvas = region.querySelector("canvas");
const regionBack = region.querySelector(".map-back-button");
const tsimShaTsui = region.querySelector("#enter-tsim-sha-tsui");
const tasks = journal.querySelector("#journal-tasks-page");
const questPlaceholder = tasks.querySelector(".journal-quest-placeholder");
const taskList = tasks.querySelector(".journal-task-list");
const taskDetail = tasks.querySelector(".journal-task-detail");
let displayedQuest;
const backpack = document.querySelector("#backpack");
const backpackToggle = document.querySelector("#hud-bag-button");
const octopus = backpack.querySelector("#backpack-octopus");
const tip = backpack.querySelector("#backpack-tip");
const itemInfo = {
  receipt: "模糊的小票.....来自美味的红茶餐厅...",
  photo: "....神秘的照片",
};
const itemSlots = Object.fromEntries([...backpack.querySelectorAll("[data-pickup]")].map(button => [button.dataset.pickup, button]));
const collected = new Set();
let tipOwner;

export function receiveBackpackItem(id) {
  const button = itemSlots[id];
  if (!button || collected.has(id)) return;
  collected.add(id);
  const player = document.querySelector("#roomPlayer");
  const stage = document.querySelector("#adventureViewport").getBoundingClientRect();
  const character = player?.getBoundingClientRect() ?? {
    right: stage.left + stage.width * .51,
    top: stage.top + stage.height * .43,
    width: Math.min(95, stage.width * .11),
  };
  flyInventoryItem(button.querySelector("img").src, character, backpackToggle, () => {
    button.hidden = false;
  }, "office-journal-flight l4-pickup-flight");
}
function renderTasks(preferredId) {
  const records = listTasks();
  const selected = records.find(task => task.id === preferredId) ?? preferredTask();
  displayedQuest = selected?.id;
  questPlaceholder.hidden = Boolean(selected);
  taskList.hidden = !selected;
  taskDetail.hidden = !selected;
  if (!selected) return;
  const buttons = records.map(task => {
    const def = taskDefinitions[task.id];
    const button = document.createElement("button");
    button.type = "button";
    button.className = "journal-task-item";
    button.dataset.quest = task.id;
    button.toggleAttribute("data-complete", Boolean(task.completedAt));
    button.setAttribute("aria-pressed", String(task === selected));
    const check = document.createElement("span");
    check.className = "journal-task-check";
    check.setAttribute("aria-label", task.completedAt ? "已完成" : "未完成");
    check.textContent = task.completedAt ? "✓" : "";
    const icon = document.createElement("img");
    icon.src = "assets/ui/quest-icon-" + task.id + ".webp";
    icon.alt = "";
    const title = document.createElement("span");
    title.textContent = def.name;
    const arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "›";
    button.append(check, icon, title, arrow);
    return button;
  });
  taskList.replaceChildren(...buttons);
  const def = taskDefinitions[selected.id];
  const heading = taskDetail.querySelector(".journal-task-heading");
  heading.querySelector("img").src = "assets/ui/quest-icon-" + selected.id + ".webp";
  heading.querySelector("h3").textContent = def.name;
  heading.querySelector("span").textContent = selected.completedAt ? "已完成" : "当前任务";
  taskDetail.querySelector(".journal-task-category").textContent = def.category + "线任务";
  taskDetail.querySelector(".journal-task-description").textContent = def.description;
  taskDetail.querySelector("ul").replaceChildren(...def.goals.map((goal, index) => {
    const item = document.createElement("li");
    item.textContent = (selected.goals?.[index] ? "☑ " : "☐ ") + goal;
    return item;
  }));
  taskDetail.querySelector(".journal-task-reward").textContent = `${def.category} XP +${def.xp}`;
}

taskList.addEventListener("click", event => {
  const button = event.target.closest("[data-quest]");
  if (!button) return;
  rememberTask(button.dataset.quest);
  const scrollTop = taskList.scrollTop;
  renderTasks(button.dataset.quest);
  taskList.scrollTop = scrollTop;
  taskList.querySelector("[aria-pressed='true']")?.focus({ preventScroll: true });
});

// Existing Kowloon plaques in the source map's 850 × 478 reference coordinates.
const unavailablePlaques = [
  ["深水埗", 107.3, 119.8, 202.1, 155.7],
  ["九龙塘", 360, 60.9, 454.2, 97.4],
  ["黄大仙", 636.8, 72.3, 729.7, 107.4],
  ["旺角", 335.2, 179.4, 409.9, 215.2],
  ["九龙城", 522.2, 200.2, 614.4, 236],
  ["油麻地", 181.7, 227.6, 267.8, 262.8],
  ["观塘", 720.6, 247, 796, 282.9],
  ["佐敦", 127.4, 295.2, 196.7, 331.1],
].map(([name, left, top, right, bottom]) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "art-button map-unavailable";
  button.setAttribute("aria-label", name);
  button.style.setProperty("--x", `${left / 850 * 100}%`);
  button.style.setProperty("--y", `${top / 478 * 100}%`);
  button.style.setProperty("--w", `${(right - left) / 850 * 100}%`);
  button.style.setProperty("--h", `${(bottom - top) / 478 * 100}%`);
  button.hidden = true;
  button.addEventListener("click", () => {
    regionLocked.hidden = false;
    clearTimeout(lockedNotice);
    lockedNotice = setTimeout(() => { regionLocked.hidden = true; }, 2100);
  });
  region.insertBefore(button, regionBack);
  return button;
});
let lockedNotice;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

let activeRegion;
let mapRequest = 0;
let overviewReady;
let onIntroDismiss;

function selectPage(page, taskId = displayedQuest) {
  if (page === "tasks") renderTasks(taskId);
  book.dataset.page = page;
  map.hidden = page !== "map";
  tasks.hidden = page !== "tasks";
  status.textContent = "";
  for (const tab of tabs.slice(0, 2)) {
    tab.setAttribute("aria-pressed", String(tab.dataset.journalTab === page));
  }

}

for (const tab of tabs) {
  tab.addEventListener("click", () => {
    const page = tab.dataset.journalTab;
    if (page === "map" || page === "tasks") {
      selectPage(page);
    } else {
      status.textContent = tab.getAttribute("aria-label") + "尚未开放";
    }
  });
}

function resetMap() {
  mapRequest++;
  overview.hidden = false;
  region.hidden = true;
}

export function closeJournal(restoreFocus = false) {
  if (!journal.open) return;
  const onDismiss = onIntroDismiss;
  onIntroDismiss = undefined;
  resetMap();
  journal.close();
  toggle.setAttribute("aria-expanded", "false");
  if (restoreFocus) {
    if (onDismiss) onDismiss();
    else toggle.focus({ preventScroll: true });
  }
}

export function setJournalScene(scene) {
  if (scene.id === "dorm-scene") prepareJournalArtwork();
  if (scene.hasAttribute("data-journal") || scene.id === "office-scene") scene.append(journal);
}

export function setJournalRoom(inRoom, roomParent = document.body) {
  closeJournal();
  journal.classList.toggle("room-journal", inRoom);
  const parent = inRoom ? roomParent : document.querySelector("#tsim-sha-tsui-scene");
  parent.append(journal);
}

export function bindStreetEntry(enterStreet) {
  tsimShaTsui.addEventListener("click", enterStreet);
}

function prepareJournalArtwork() {
  if (!overviewReady) {
    overviewImage.loading = "eager";
    const bookArt = ["journal-map-reference.webp", "journal-task-reference.webp?v=2"].map(file => {
      const image = new Image();
      image.src = "assets/ui/" + file;
      return image.decode();
    });
    overviewReady = Promise.all([
      ...bookArt,
      overviewImage.decode().then(() => drawMapPlaques(overviewCanvas, overviewImage, "hong-kong")),
    ]).catch(() => { overviewReady = undefined; });
  }
  return overviewReady;
}

export async function openJournal(page = "tasks", fromBackpack = false, onDismiss, taskId) {
  const originalParent = journal.parentElement;
  await prepareJournalArtwork();
  if (journal.parentElement !== originalParent || originalParent.hidden || backpack.open
      || (fromBackpack ? backpackToggle.disabled : toggle.hidden)) return;
  displayedQuest = taskId ?? preferredTask()?.id;
  selectPage(page, displayedQuest);
  onIntroDismiss = onDismiss;
  if (journal.open) return true;
  resetMap();
  journal.show();
  toggle.setAttribute("aria-expanded", "true");
  if (page === "tasks") taskList.querySelector("[aria-pressed='true']")?.scrollIntoView({ block: "nearest" });
  const focusTarget = onDismiss ? close : tabs.find(tab => tab.dataset.journalTab === page);
  focusTarget?.focus({ preventScroll: true });
  return true;
}

toggle.addEventListener("click", () => {
  if (journal.open) closeJournal(true);
  else openJournal();
});
close.addEventListener("click", () => closeJournal(true));
document.addEventListener("click", event => {
  if (journal.open && !book.contains(event.target) && !toggle.contains(event.target) && !backpack.contains(event.target)) {
    if (onIntroDismiss) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    closeJournal(true);
  }
}, { capture: true });

async function fade(panel) {
  if (reducedMotion.matches) return;
  const animation = panel.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: 150,
    fill: "forwards",
    easing: "ease-out",
  });
  await animation.finished.catch(() => {});
  animation.cancel();
}

async function returnToOverview() {
  const request = ++mapRequest;
  await fade(region);
  if (request !== mapRequest) return;
  resetMap();
  activeRegion?.focus({ preventScroll: true });
}

for (const button of overview.querySelectorAll("[data-region]")) {
  button.addEventListener("click", async () => {
    const request = ++mapRequest;
    const regionKey = button.dataset.region;
    const developed = regionKey === "kowloon";
    regionImage.alt = button.getAttribute("aria-label") + "地图";
    regionImage.src = "assets/maps/" + regionKey + ".png";
    try {
      await regionImage.decode();
    } catch {
      if (request === mapRequest) status.textContent = "地区地图暂不可用";
      return;
    }
    if (request !== mapRequest) return;
    // 地图标题贴图靠读像素绘制；file:// 下 canvas 被 taint 会抛错，贴图退化为原图即可，
    // 但绝不能因此卡住“地区地图 → 进入尖沙咀”的流程。
    try {
      drawMapPlaques(regionCanvas, regionImage, regionKey);
    } catch {
      regionCanvas.getContext("2d").clearRect(0, 0, regionCanvas.width, regionCanvas.height);
    }
    await fade(overview);
    if (request !== mapRequest) return;
    activeRegion = button;
    overview.hidden = true;
    clearTimeout(lockedNotice);
    regionLocked.hidden = developed;
    tsimShaTsui.hidden = !developed;
    for (const plaque of unavailablePlaques) plaque.hidden = !developed;
    region.hidden = false;
    if (!map.hidden) regionBack.focus({ preventScroll: true });
  });
}

regionBack.addEventListener("click", returnToOverview);
document.addEventListener("keydown", event => {
  if (event.key === "Tab" && !event.shiftKey && !event.altKey && !event.metaKey
      && !backpack.open && !event.ctrlKey && !event.repeat && !toggle.hidden && !journal.open && !landmarkVideo.open) {
    event.preventDefault();
    toggle.click();
    return;
  }
  if (event.key !== "Escape" || !journal.open || backpack.open) return;
  event.preventDefault();
  if (!map.hidden && !region.hidden) returnToOverview();
  else closeJournal(true);
});


function showBackpackTip(button, text) {
  const visible = Boolean(button && (button !== tipOwner || tip.hidden));
  tipOwner?.setAttribute("aria-expanded", "false");
  tipOwner = visible ? button : undefined;
  tip.hidden = !visible;
  if (!visible) return;
  button.setAttribute("aria-expanded", "true");
  tip.textContent = text;
  if (button === octopus) {
    tip.style.removeProperty("left");
    tip.style.removeProperty("top");
    tip.style.removeProperty("right");
  } else {
    const panel = backpack.getBoundingClientRect();
    const slot = button.getBoundingClientRect();
    tip.style.left = `${Math.min(72, (slot.right - panel.left) / panel.width * 100 + 2)}%`;
    tip.style.right = "2%";
    tip.style.top = `${(slot.top - panel.top) / panel.height * 100 + 5}%`;
  }
}

export function closeBackpack() {
  if (!backpack.open) return;
  if (typeof backpack.close === "function") backpack.close();
  else backpack.removeAttribute("open");
  backpackToggle.setAttribute("aria-expanded", "false");
}

backpackToggle.addEventListener("click", () => {
  if (backpackToggle.disabled || backpack.open || onIntroDismiss) return;
  closeJournal();
  showBackpackTip();
  for (const id of collected) itemSlots[id].hidden = false;
  if (typeof backpack.showModal === "function") backpack.showModal();
  else {
    backpack.setAttribute("open", "");
    backpack.querySelector(".backpack-close").focus();
  }
  backpackToggle.setAttribute("aria-expanded", "true");
});
backpack.addEventListener("close", () => backpackToggle.setAttribute("aria-expanded", "false"));
backpack.querySelector(".backpack-close").addEventListener("click", closeBackpack);
backpack.addEventListener("click", event => {
  if (event.target !== backpack) return;
  const bounds = backpack.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right
      || event.clientY < bounds.top || event.clientY > bounds.bottom) closeBackpack();
});
octopus.addEventListener("click", () => showBackpackTip(octopus, "使用学生八达通坐港铁有优惠哦～"));
for (const [id, button] of Object.entries(itemSlots)) {
  button.addEventListener("click", () => showBackpackTip(button, itemInfo[id]));
}
backpack.querySelector("#backpack-journal").addEventListener("click", () => {
  closeBackpack();
  openJournal("tasks", true);
});
