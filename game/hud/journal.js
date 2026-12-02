import { drawMapPlaques } from "./map-plaques.js";

const journal = document.querySelector("#journal");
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
const taskButtons = [...tasks.querySelectorAll("[data-task]")];
const taskTitle = tasks.querySelector("#journal-task-title");
const taskDescription = tasks.querySelector("#journal-task-description");
const taskGoal = tasks.querySelector("#journal-task-goal");
const taskReward = tasks.querySelector("#journal-task-reward");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

const taskDetails = {
  office: ["到学校办公室向 Mr. 马报到。", "完成办公室对话", "新生手帐"],
  dorm: ["挑选喜欢的宿舍，安顿下来。", "点击「领包入住」", ""],
  journal: ["打开右侧工具栏里的手帐。", "打开手帐弹窗", ""],
  map: ["从香港地图选一个地区，看看那里有什么。", "查看任意一张地区地图", ""],
};

let activeRegion;
let mapRequest = 0;
let viewedRegion = false;
let overviewReady;

function selectTask(button) {
  for (const item of taskButtons) {
    item.setAttribute("aria-pressed", String(item === button));
  }
  const [description, goal, reward] = taskDetails[button.dataset.task];
  const complete = button.dataset.task !== "map" || viewedRegion;
  taskTitle.textContent = button.querySelector(".journal-task-name").textContent;
  taskDescription.textContent = description;
  taskGoal.textContent = (complete ? "已完成 · " : "待完成 · ") + goal;
  taskReward.textContent = reward || "暂无奖励";
}

for (const button of taskButtons) {
  button.addEventListener("click", () => selectTask(button));
}

function selectPage(page) {
  book.dataset.page = page;
  map.hidden = page !== "map";
  tasks.hidden = page !== "tasks";
  status.textContent = "";
  for (const tab of tabs.slice(0, 2)) {
    tab.setAttribute("aria-pressed", String(tab.dataset.journalTab === page));
  }
  if (page === "tasks") {
    selectTask(tasks.querySelector('[aria-pressed="true"]'));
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
  resetMap();
  journal.close();
  toggle.setAttribute("aria-expanded", "false");
  if (restoreFocus) toggle.focus({ preventScroll: true });
}

export function setJournalScene(scene) {
  if (scene.hasAttribute("data-journal")) scene.append(journal);
}

export function bindStreetEntry(enterStreet) {
  tsimShaTsui.addEventListener("click", enterStreet);
}

function openJournal() {
  overviewReady ??= overviewImage.decode()
    .then(() => drawMapPlaques(overviewCanvas, overviewImage, "hong-kong"))
    .catch(() => { overviewReady = undefined; });
  selectPage("map");
  resetMap();
  journal.show();
  toggle.setAttribute("aria-expanded", "true");
  tabs[0].focus({ preventScroll: true });
}

toggle.addEventListener("click", () => {
  if (journal.open) closeJournal(true);
  else openJournal();
});
close.addEventListener("click", () => closeJournal(true));
document.addEventListener("click", event => {
  if (journal.open && !book.contains(event.target) && !toggle.contains(event.target)) {
    closeJournal(true);
  }
});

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
    // 地图本身保持原色；只有没开发地区的牌匾（标题 + 各地名）压成灰色，
    // 让玩家一眼看出这块还没开放。灰度做在 canvas 重绘的那几块上，底图不动。
    const developed = regionKey === "kowloon";
    regionImage.alt = button.getAttribute("aria-label") + "地图";
    regionImage.src = "assets/maps/" + regionKey + ".png";
    regionLocked.hidden = developed;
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
      drawMapPlaques(regionCanvas, regionImage, regionKey, { muteTitle: !developed });
    } catch {
      regionCanvas.getContext("2d").clearRect(0, 0, regionCanvas.width, regionCanvas.height);
    }
    await fade(overview);
    if (request !== mapRequest) return;
    activeRegion = button;
    overview.hidden = true;
    tsimShaTsui.hidden = !developed;
    region.hidden = false;
    viewedRegion = true;
    tasks.querySelector('[data-task="map"] .journal-check').textContent = "✓";
    if (!map.hidden) regionBack.focus({ preventScroll: true });
  });
}

regionBack.addEventListener("click", returnToOverview);
document.addEventListener("keydown", event => {
  if (event.key === "Tab" && !event.shiftKey && !event.altKey && !event.metaKey
      && !event.ctrlKey && !event.repeat && !toggle.hidden && !journal.open) {
    event.preventDefault();
    openJournal();
    return;
  }
  if (event.key !== "Escape" || !journal.open) return;
  event.preventDefault();
  if (!map.hidden && !region.hidden) returnToOverview();
  else closeJournal(true);
});
