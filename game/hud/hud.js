const hud = document.querySelector("#game-hud");
const dayLabel = hud.querySelector(".hud-day");
const timeLabel = hud.querySelector(".hud-time");
const hourHand = hud.querySelector(".hud-hour-hand");
const minuteHand = hud.querySelector(".hud-minute-hand");
export const initialGameTime = 8 * 3600;
const locationLabel = hud.querySelector(".hud-location");
const toolbar = hud.querySelector(".hud-toolbar");
const journalButton = hud.querySelector("#hud-journal-button");
const backpackButton = hud.querySelector("#hud-bag-button");
const journalArtwork = hud.querySelector("#hud-journal-art");

export function setGameDay(day) {
  dayLabel.setAttribute("aria-label", `第 ${day} 天`);
  dayLabel.replaceChildren(...Array.from(String(day), makeDigit));
}

function makeDigit(digit) {
  const element = document.createElement("span");
  element.className = "hud-digit";
  element.style.setProperty("--digit", digit);
  return element;
}

export function setGameTime(seconds) {
  const totalMinutes = Math.floor(seconds / 60);
  const hours = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const minutes = String(totalMinutes % 60).padStart(2, "0");
  hourHand.setAttribute("transform", `rotate(${(totalMinutes % 720) / 2} 165 120)`);
  minuteHand.setAttribute("transform", `rotate(${(totalMinutes % 60) * 6} 165 120)`);
  const colon = document.createElement("span");
  colon.className = "hud-colon";
  timeLabel.replaceChildren(...Array.from(hours, makeDigit), colon, ...Array.from(minutes, makeDigit));
  timeLabel.setAttribute("aria-label", "游戏时间 " + hours + ":" + minutes);
  timeLabel.hidden = false;
}

setGameDay(0);
setGameTime(initialGameTime);

export function revealOfficeJournal() {
  if (!document.querySelector("#office-scene").hidden) journalArtwork.hidden = false;
}

export function hideHud() { hud.hidden = true; }

export function showRoomHud(location) {
  hud.classList.add("room-hud");
  locationLabel.textContent = location;
  locationLabel.hidden = false;
}

export function showHudForScene(scene) {
  hud.classList.remove("room-hud");
  hud.classList.toggle("guide-journal", scene.id === "residence-scene");
  const location = scene.dataset.location || "";
  locationLabel.textContent = location;
  locationLabel.hidden = !location;
  toolbar.hidden = !scene.hasAttribute("data-show-toolbar");
  backpackButton.disabled = toolbar.hidden || scene.id === "dorm-scene";
  journalButton.hidden = !scene.hasAttribute("data-journal");
  journalArtwork.hidden = scene.id === "office-scene" || !journalButton.hidden;
  hud.hidden = locationLabel.hidden && toolbar.hidden;
  if (hud.hidden) return;
  hud.style.setProperty("--hud-ratio", getComputedStyle(scene).getPropertyValue("--scene-ratio").trim() || "960 / 544");
}
