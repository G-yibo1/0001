import { officeReady, playOffice } from "../office/office.js";
import { initialGameTime, setGameDay, setGameTime, showHudForScene } from "../hud/hud.js";
import { bindDormMoveIn, prepareDorm } from "../dorm/dorm.js";
import { bindStreetEntry, closeJournal, setJournalScene } from "../hud/journal.js";
import { prepareStreet, startStreet, stopStreet } from "../levels/tsim-sha-tsui/street.js";

const opening = document.querySelector("#opening-scene");
const title = document.querySelector("#title-scene");
const character = document.querySelector("#character-scene");
const office = document.querySelector("#office-scene");
const officeArt = document.querySelector("#office-art");
const dorm = document.querySelector("#dorm-scene");
const dormHeading = document.querySelector("#dorm-heading");
const residence = document.querySelector("#residence-scene");
const street = document.querySelector("#tsim-sha-tsui-scene");
const daybreak = document.querySelector("#daybreak");
const daybreakMessage = daybreak.querySelector(".daybreak-message");
const exit = document.querySelector("#exit-scene");
const exitHeading = document.querySelector("#exit-heading");
const restartButton = document.querySelector("#restart-game");
const enterButton = document.querySelector("#enter-game");
const exitButton = document.querySelector("#exit-game");
const backButton = document.querySelector("#back-to-title");
const form = document.querySelector("#character-form");
const nameInput = document.querySelector("#character-name");
const residenceInput = document.querySelector("#residence-name");
const avatarButtons = [...form.querySelectorAll("[data-avatar]")];
const malePreview = document.querySelector("#male-preview");
const femalePreview = document.querySelector("#female-preview");
const loadingDuration = 2000;
const sceneFadeDuration = 180;
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const storageKey = "hong-kong-diary:character";

let avatar = "female";
let currentScene = opening;
let transitioning = false;
let day = 1;

async function showScene(scene, focusTarget, prepare, fadeOutgoing = true) {
  if (transitioning || scene === currentScene) return;
  transitioning = true;
  const outgoing = currentScene;
  closeJournal();
  outgoing.inert = true;
  try {
    if (prepare) await prepare();
    if (fadeOutgoing && !motionPreference.matches) {
      const fade = outgoing.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: sceneFadeDuration,
        easing: "ease-out",
        fill: "forwards",
      });
      await fade.finished.catch(() => {});
      outgoing.hidden = true;
      fade.cancel();
    } else {
      outgoing.hidden = true;
    }
    if (outgoing === opening) opening.dispatchEvent(new Event("openingcomplete"));
    scene.hidden = false;
    setJournalScene(scene);
    showHudForScene(scene);
    currentScene = scene;
    if (scene === opening) opening.dispatchEvent(new Event("openingstart"));
    focusTarget?.focus({ preventScroll: true });
  } finally {
    outgoing.inert = false;
    transitioning = false;
  }
}

async function finishLoading(nextScene, focusTarget, artworkReady) {
  const minimumDuration = new Promise(resolve => setTimeout(resolve, loadingDuration));
  await Promise.all([minimumDuration, artworkReady]);
  await showScene(nextScene, focusTarget);
}

function selectAvatar(nextAvatar) {
  avatar = nextAvatar;
  malePreview.hidden = avatar !== "male";
  femalePreview.hidden = avatar !== "female";
  for (const button of avatarButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.avatar === avatar));
  }
}

for (const button of avatarButtons) {
  button.addEventListener("click", () => selectAvatar(button.dataset.avatar));
}

function showCharacter() {
  showScene(character, avatarButtons.find(button => button.dataset.avatar === avatar));
}

enterButton.addEventListener("click", showCharacter);

function returnToMenu() {
  showScene(title, enterButton);
}

function returnFromStreet() {
  if (currentScene !== street || transitioning || daybreak.open) return;
  stopStreet();
  returnToMenu();
}

document.querySelector("#street-return-title").addEventListener("click", returnFromStreet);
window.addEventListener("keydown", event => {
  if ((event.key !== "F1" && event.code !== "F1") || currentScene !== street) return;
  event.preventDefault();
  returnFromStreet();
}, { capture: true });

exitButton.addEventListener("click", () => showScene(exit, exitHeading));
restartButton.addEventListener("click", returnToMenu);

backButton.addEventListener("click", returnToMenu);
character.addEventListener("keydown", event => {
  if (event.key === "Escape") returnToMenu();
});

form.addEventListener("reset", () => selectAvatar("female"));

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (transitioning || currentScene !== character) return;
  const name = nameInput.value.trim();
  const home = residenceInput.value.trim();
  try {
    localStorage.setItem(storageKey, JSON.stringify({ name, home, avatar }));
  } catch {
    // The profile can still be used during the current visit.
  }
  await showScene(opening);
  try {
    day = 1;
    setGameDay(day);
    setGameTime(initialGameTime);
    await finishLoading(office, office, Promise.all([officeArt.decode(), officeReady]));
    await playOffice(name);
  } catch (error) {
    console.error("办公室图片加载失败。", error);
    showCharacter();
    return;
  }
  await showScene(opening);
  const dormBackdrop = dorm.querySelector(".scene-art").decode().catch(() => {});
  await finishLoading(dorm, dormHeading, Promise.all([dormBackdrop, prepareDorm(name)]));
});

daybreak.addEventListener("cancel", event => event.preventDefault());
daybreak.addEventListener("keydown", event => {
  if (event.key === "Tab") {
    event.preventDefault();
    event.stopPropagation();
  }
});

async function beginNextDay() {
  closeJournal();
  daybreak.showModal();
  try {
    // Fade the old day to black before revealing the message.
    const fade = daybreak.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 1500,
      easing: "linear",
    });
    await fade.finished.catch(() => {});
    daybreakMessage.hidden = false;
    await new Promise(resolve => setTimeout(resolve, 1000));

    setGameDay(++day);
    setGameTime(initialGameTime);
    await showScene(residence, undefined, undefined, false);
  } finally {
    daybreakMessage.hidden = true;
    daybreak.close();
    residence.focus({ preventScroll: true });
  }
}

bindDormMoveIn(showScene);
bindStreetEntry(async () => {
  if (transitioning || daybreak.open) return;
  if (currentScene === street) {
    closeJournal();
    street.focus({ preventScroll: true });
    return;
  }
  if (currentScene !== residence) return;
  await showScene(opening);
  try {
    await finishLoading(street, street, prepareStreet(avatar));
    startStreet(beginNextDay);
  } catch (error) {
    console.error("尖沙咀街景加载失败。", error);
    await showScene(residence, residence);
  }
});

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved && typeof saved.name === "string" && typeof saved.home === "string") {
    nameInput.value = saved.name;
    residenceInput.value = saved.home;
    selectAvatar(saved.avatar === "male" ? "male" : "female");
  }
} catch {
  // A new draft is still usable when storage is unavailable.
}

const menuArt = title.querySelector("img");
// 顶层 await 会让打包成 IIFE 失败，改成 then 链；这是最后一句，语义等价
finishLoading(title, undefined, menuArt.decode().catch(() => {})).catch(() => {});
