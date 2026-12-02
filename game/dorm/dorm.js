const dorm = document.querySelector("#dorm-scene");
const choices = [...dorm.querySelectorAll("[data-dorm]")];
const preview = dorm.querySelector("#dorm-preview-art");
const status = dorm.querySelector("#dorm-preview-status");
const moveIn = dorm.querySelector("#dorm-move-in");
const residence = document.querySelector("#residence-scene");
const residenceArt = residence.querySelector("#residence-art");

let selected;
let selectionVersion = 0;
let residenceName;

function placeNameplate(art, area) {
  art.parentElement.dataset.area = area;
  const plate = art.parentElement.querySelector(".dorm-nameplate");
  plate.textContent = residenceName;
  plate.style.setProperty("--name-length", Array.from(residenceName).length);
}

async function selectDorm(choice) {
  const version = ++selectionVersion;
  selected = choice;
  for (const option of choices) option.setAttribute("aria-pressed", String(option === choice));
  moveIn.disabled = true;
  preview.parentElement.hidden = true;
  status.textContent = "";
  preview.alt = choice.textContent + "宿舍预览 · " + residenceName;
  preview.src = "assets/dorms/" + choice.dataset.dorm + ".png";

  try {
    await preview.decode();
    if (version !== selectionVersion) return;
    placeNameplate(preview, choice.dataset.dorm);
    preview.parentElement.hidden = false;
    moveIn.disabled = false;
  } catch {
    if (version === selectionVersion) status.textContent = "宿舍图片暂不可用";
  }
}

for (const choice of choices) {
  choice.addEventListener("click", () => selectDorm(choice));
}

export function prepareDorm(name) {
  residenceName = (name || "小黛") + "的宿舍";
  return selectDorm(choices[0]);
}

export function bindDormMoveIn(showScene) {
  moveIn.addEventListener("click", async () => {
    if (moveIn.disabled || !selected) return;
    moveIn.disabled = true;
    const area = selected.textContent;
    residence.setAttribute("aria-label", area + " · " + residenceName);
    residence.dataset.location = area;
    residenceArt.alt = area + "宿舍街景";
    residenceArt.src = preview.src;
    placeNameplate(residenceArt, selected.dataset.dorm);
    try {
      await showScene(residence, residence, () => residenceArt.decode());
    } catch {
      status.textContent = "宿舍图片暂不可用，请重试";
    } finally {
      moveIn.disabled = false;
    }
  });
}
