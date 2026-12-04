import { syncTaskXp } from "../hud/journal-tasks.js";
import { officeReady, playOffice, prepareOfficeVoices } from "../office/office.js";
import { hideHud, initialGameTime, setGameDay, setGameTime, showHudForScene } from "../hud/hud.js";
import { bindDormMoveIn, prepareDorm, preloadDorms } from "../dorm/dorm.js";
import { bindStreetEntry, closeBackpack, closeJournal, setJournalScene } from "../hud/journal.js";
import { prepareStreet, resumeStreet, startStreet, stopStreet } from "../levels/tsim-sha-tsui/street.js";

import { bindLandmarkReturn } from "../levels/tsim-sha-tsui/street-events.js";


const opening = document.querySelector("#opening-scene");
const title = document.querySelector("#title-scene");
const character = document.querySelector("#character-scene");
const office = document.querySelector("#office-scene");
const officeArt = document.querySelector("#office-art");
const dorm = document.querySelector("#dorm-scene");
const dormHeading = document.querySelector("#dorm-heading");
const residence = document.querySelector("#residence-scene");
const streetLoadError = document.querySelector("#street-load-error");
const street = document.querySelector("#tsim-sha-tsui-scene");
const arrival = document.querySelector("#office-arrival-scene");
const arrivalVideo = arrival.querySelector("video");
const arrivalPlay = arrival.querySelector("#office-arrival-play");
const arrivalSkip = arrival.querySelector("#office-arrival-skip");
const audioMenu = document.querySelector("#audio-menu");
const subway = document.querySelector("#subway-scene");
const subwayVideo = subway.querySelector("video");
const subwayPoster = "assets/video/subway-transition-poster.jpg";

const daybreak = document.querySelector("#daybreak");
const landmarkVideo = document.querySelector("#landmark-video");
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

let avatar = "female";
let currentScene = opening;
let transitioning = false;
let day = 1;
let run = 0;

async function showScene(scene, focusTarget, prepare, fadeOutgoing = true) {
  if (transitioning || scene === currentScene) return;
  transitioning = true;
  const outgoing = currentScene;
  closeJournal();
  closeBackpack();
  if (!scene.hasAttribute("data-show-toolbar") && !scene.dataset.location) hideHud();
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
  preloadDorms();
  showScene(character, avatarButtons.find(button => button.dataset.avatar === avatar));
}

enterButton.addEventListener("click", showCharacter);

function returnToMenu() {
  showScene(title, enterButton);
}

function returnFromStreet() {
  if (currentScene !== street || transitioning || daybreak.open || landmarkVideo.open
      || document.body.classList.contains("story-paused")) return;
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
  prepareOfficeVoices();
  const name = nameInput.value.trim();
  const home = residenceInput.value.trim();
  // The indoor scenes and their dialogue read the confirmed profile.
  creator.gender = avatar === "male" ? "男性" : "女性";
  await showScene(opening);
  try {
    day = 1;
    run++;
    syncTaskXp();
    setGameDay(day);
    setGameTime(initialGameTime);
    officeArt.loading = "eager";
    const artworkReady = Promise.all([officeArt.decode(), officeReady]);
    artworkReady.catch(() => {});
    arrivalVideo.src = "assets/video/office-arrival.mp4?v=3";
    arrivalVideo.load();
    await finishLoading(arrival);
    try {
      await playTransitionVideo(arrivalVideo, { manualPlay: arrivalPlay, skipButton: arrivalSkip, maxDuration: Infinity });
    } finally {
      if (audioMenu.open) audioMenu.close();
      arrivalVideo.removeAttribute("src");
      arrivalVideo.load();
    }
    await showScene(opening);
    await finishLoading(office, office, artworkReady);
    await playOffice(name);
  } catch (error) {
    console.error("办公室图片加载失败。", error);
    showCharacter();
    return;
  }
  await showScene(opening);
  const dormBackdrop = dorm.querySelector(".scene-art").decode().catch(() => {});
  await finishLoading(dorm, dormHeading, Promise.all([dormBackdrop, prepareDorm(name, home)]));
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

function playTransitionVideo(video, { signal, manualPlay, skipButton, maxDuration = 15000 } = {}) {
  return new Promise(resolve => {
    const start = performance.now();
    let lastProgress = start;
    let playhead = video.currentTime;
    let waitingForTap = false;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearInterval(watchdog);
      signal?.removeEventListener("abort", finish);
      video.removeEventListener("ended", finish);
      video.removeEventListener("error", finish);
      manualPlay?.removeEventListener("click", retry);
      skipButton?.removeEventListener("click", finish);
      if (manualPlay) manualPlay.hidden = true;
      video.pause();
      resolve();
    };
    const watchdog = setInterval(() => {
      const now = performance.now();
      if (waitingForTap) return;
      if (video.currentTime > playhead) {
        playhead = video.currentTime;
        lastProgress = now;
      }
      if (now - lastProgress >= (manualPlay ? 8000 : 4000) || now - start >= maxDuration) finish();
    }, 250);
    const retry = () => {
      video.play().then(() => {
        if (finished) return;
        waitingForTap = false;
        lastProgress = performance.now();
        manualPlay.hidden = true;
      }, finish);
    };
    video.addEventListener("ended", finish);
    video.addEventListener("error", finish);
    signal?.addEventListener("abort", finish, { once: true });
    manualPlay?.addEventListener("click", retry);
    skipButton?.addEventListener("click", finish);
    video.play().catch(error => {
      if (finished) return;
      if (manualPlay && error.name === "NotAllowedError") {
        waitingForTap = true;
        manualPlay.hidden = false;
        manualPlay.focus({ preventScroll: true });
      } else if (manualPlay) {
        finish();
      } else {
        video.muted = true;
        video.play().catch(finish);
      }
    });
  });
}

bindLandmarkReturn(async closeVideo => {
  hideHud();
  if (!motionPreference.matches) {
    const fade = landmarkVideo.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: sceneFadeDuration,
      fill: "forwards",
    });
    await fade.finished.catch(() => {});
    await showScene(opening, undefined, undefined, false);
    closeVideo();
    fade.cancel();
  } else {
    await showScene(opening, undefined, undefined, false);
    closeVideo();
  }
  await finishLoading(street, street);
  resumeStreet();
});

bindDormMoveIn(showScene);
bindStreetEntry(async () => {
  if (transitioning || daybreak.open) return;
  if (currentScene === street) {
    closeJournal();
    street.focus({ preventScroll: true });
    return;
  }
  if (currentScene !== residence) return;
  streetLoadError.hidden = true;
  subwayVideo.poster = subwayPoster;
  subwayVideo.src = "assets/video/subway-transition.mp4?v=2";
  subwayVideo.muted = false;
  await showScene(subway);
  const preparation = new AbortController();
  const deadline = setTimeout(() => preparation.abort(), 18000);
  try {
    const timeout = new Promise((_, reject) => {
      preparation.signal.addEventListener("abort", () => reject(new Error("Street loading timed out")), { once: true });
    });
    await Promise.all([playTransitionVideo(subwayVideo, { signal: preparation.signal }), Promise.race([prepareStreet(avatar, preparation.signal), timeout])]);
    await showScene(street, street);
    startStreet(beginNextDay, day, run);
  } catch (error) {
    console.error("尖沙咀街景加载失败。", error);
    preparation.abort();
    streetLoadError.hidden = false;
    await showScene(residence, residence);
  } finally {
    clearTimeout(deadline);
    preparation.abort();
    subwayVideo.pause();
    subwayVideo.removeAttribute("src");
    subwayVideo.load();
  }
});

// Always start a fresh creation form on a new page, even when the browser restores form values.
form.reset();
nameInput.value = "";
residenceInput.value = "";
try { localStorage.removeItem("hong-kong-diary:character"); } catch {}

const menuArt = title.querySelector("img");
// 顶层 await 会让打包成 IIFE 失败，改成 then 链；这是最后一句，语义等价
finishLoading(title, undefined, menuArt.decode().catch(() => {})).catch(() => {});
