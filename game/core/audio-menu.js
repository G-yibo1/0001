import { getAudioSetting, playButtonSound, setAudioSetting } from "./audio.js";

const menu = document.querySelector("#audio-menu");
const triggers = document.querySelectorAll("#menu-options, #office-arrival-audio");
const close = menu.querySelector(".audio-menu-close");

for (const trigger of triggers) {
  trigger.addEventListener("click", () => {
    if (!menu.open) menu.showModal();
  });
}
close.addEventListener("click", () => menu.close());

for (const mute of menu.querySelectorAll(".audio-mute")) {
  const { channel } = mute.dataset;
  const slider = document.querySelector("#" + channel + "-volume");

  function render() {
    const setting = getAudioSetting(channel);
    const muted = setting.muted || setting.level === 0;
    const level = muted ? 0 : setting.level;
    mute.setAttribute("aria-pressed", String(muted));
    slider.value = level;
    slider.style.setProperty("--audio-level", level + "%");
  }

  mute.addEventListener("click", () => {
    const setting = getAudioSetting(channel);
    const muted = setting.muted || setting.level === 0;
    const level = setting.level || Number(slider.defaultValue);
    setAudioSetting(channel, { level, muted: !muted });
    render();
  });

  slider.addEventListener("input", () => {
    setAudioSetting(channel, { level: slider.valueAsNumber, muted: false });
    render();
  });
  if (channel === "buttons") slider.addEventListener("change", playButtonSound);
  render();
}
