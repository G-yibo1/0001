import { voiceBanks } from "./voice-banks.js";
const backgroundMusic = new Audio();
backgroundMusic.preload = "auto";
backgroundMusic.autoplay = true;
backgroundMusic.loop = true;
const musicFile = "assets/audio/background-master.mp3";
const backgroundMusicTrim = .8;
backgroundMusic.src = musicFile;
const musicAsset = fetch(musicFile).then(response => {
  if (!response.ok) throw new Error("Background music unavailable");
  return response.arrayBuffer();
}).catch(() => undefined);

const eventOverlay = document.querySelector("#eventOverlay");
const eventRoom = document.querySelector("#l4Layer");
const landmarkVideo = document.querySelector("#landmark-video");
const exit = document.querySelector("#exit-scene");
const street = document.querySelector("#tsim-sha-tsui-scene");
const opening = document.querySelector("#opening-scene");
const title = document.querySelector("#title-scene");
const nativeClick = new Audio("assets/audio/button-click-fallback.mp3");
nativeClick.preload = "auto";
const clickAsset = fetch("assets/audio/button-click.mp3")
  .then(response => response.ok ? response.arrayBuffer() : undefined)
  .catch(() => undefined);

const storageKey = "hong-kong-diary:audio";
const defaultLevels = { music: 35, buttons: 40 };
const settings = {
  music: { level: defaultLevels.music, muted: false },
  buttons: { level: defaultLevels.buttons, muted: false },
};
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  for (const channel of Object.keys(settings)) {
    const value = saved?.[channel];
    if (Number.isFinite(value?.level)) settings[channel].level = Math.max(0, Math.min(100, value.level));
    settings[channel].muted = value?.muted === true;
  }
} catch {
  // Defaults work when local storage is unavailable.
}

let context;
let buttonGain;
let musicGain;
let backgroundGain;
let musicClip;
let musicBuffer;
let musicSource;
let musicStart = 0;
let musicOffset = 0;
let clickClip;
let clickSound;
let clickBuffer;

export function getAudioSetting(channel) {
  return { ...settings[channel] };
}

export function setAudioSetting(channel, setting) {
  Object.assign(settings[channel], setting);
  applyAudioLevels();
  if (channel === "music") updateBackgroundMusic();
  try {
    localStorage.setItem(storageKey, JSON.stringify(settings));
  } catch {
    // The current session can still adjust its mix.
  }
}

function audibleLevel(channel) {
  return settings[channel].muted ? 0 : settings[channel].level;
}

function applyAudioLevels() {
  const music = audibleLevel("music");
  backgroundMusic.muted = music === 0;
  const musicVolume = 0.85 * Math.sqrt(music / 100);
  backgroundMusic.volume = musicVolume * backgroundMusicTrim;
  if (musicGain) musicGain.gain.value = musicVolume;
  const buttons = audibleLevel("buttons");
  nativeClick.muted = buttons === 0;
  nativeClick.volume = Math.min(1, buttons / defaultLevels.buttons);
  if (buttonGain) buttonGain.gain.value = audibleLevel("buttons") * .0055;
}

export function enableGameAudio() {
  const AudioContextType = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextType) return;
  if (!context) {
    context = new AudioContextType();
    buttonGain = context.createGain();
    buttonGain.connect(context.destination);
    musicGain = context.createGain();
    musicGain.connect(context.destination);
    backgroundGain = context.createGain();
    backgroundGain.gain.value = backgroundMusicTrim;
    backgroundGain.connect(musicGain);
    applyAudioLevels();
  }
  if (context.state !== "running") context.resume().then(updateBackgroundMusic, () => {});
  return context;
}

function updateBackgroundMusic() {
  const silentScene = eventOverlay.classList.contains("open")
    || eventRoom.classList.contains("active") || landmarkVideo.open || !exit.hidden;
  if (silentScene || backgroundMusic.muted) {
    backgroundMusic.pause();
    if (musicSource) {
      musicOffset = (musicOffset + context.currentTime - musicStart) % musicBuffer.duration;
      musicSource.stop();
      musicSource.disconnect();
      musicSource = undefined;
    }
    return;
  }

  if (context?.state === "running") {
    if (musicBuffer) {
      if (musicSource) return;
      if (!backgroundMusic.paused) musicOffset = backgroundMusic.currentTime % musicBuffer.duration;
      backgroundMusic.pause();
      musicSource = context.createBufferSource();
      musicSource.buffer = musicBuffer;
      musicSource.loop = true;
      musicSource.connect(backgroundGain);
      musicStart = context.currentTime;
      musicSource.start(0, musicOffset);
      return;
    }
    musicClip ??= musicAsset.then(data => data && context.decodeAudioData(data)).then(buffer => {
      musicBuffer = buffer;
      if (buffer) updateBackgroundMusic();
    }).catch(() => {});
  }
  if (backgroundMusic.paused) backgroundMusic.play().catch(() => {});
}

const musicObserver = new MutationObserver(updateBackgroundMusic);
for (const element of [eventOverlay, eventRoom]) {
  musicObserver.observe(element, { attributeFilter: ["class", "hidden"] });
}
musicObserver.observe(landmarkVideo, { attributeFilter: ["open"] });
musicObserver.observe(exit, { attributeFilter: ["hidden"] });
musicObserver.observe(title, { attributeFilter: ["hidden"] });
musicObserver.observe(street, { attributeFilter: ["hidden"] });
musicObserver.observe(opening, { attributeFilter: ["hidden"] });
window.addEventListener("pageshow", updateBackgroundMusic);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) updateBackgroundMusic();
});

// If the browser blocks opening audio, retry during the first game gesture.
applyAudioLevels();
updateBackgroundMusic();
function activateAudio() {
  enableGameAudio();
  updateBackgroundMusic();
}
document.addEventListener("pointerdown", activateAudio, { capture: true, passive: true });
document.addEventListener("keydown", activateAudio, { capture: true });
// Safari can grant audio playback on the completed tap instead of pointerdown.
document.addEventListener("click", activateAudio, { capture: true });

export function playButtonSound() {
  if (audibleLevel("buttons") === 0) return;
  const audio = enableGameAudio();
  if (audio) {
    clickClip ??= clickAsset.then(data => data && audio.decodeAudioData(data)).then(buffer => {
      clickBuffer = buffer;
    }).catch(() => {});
  }
  if (audio?.state !== "running" || !clickBuffer) {
    nativeClick.currentTime = 0;
    nativeClick.play().catch(() => {});
    return;
  }
  nativeClick.pause();
  clickSound?.stop();
  const source = audio.createBufferSource();
  source.buffer = clickBuffer;
  source.connect(buttonGain);
  clickSound = source;
  source.addEventListener("ended", () => {
    source.disconnect();
    if (clickSound === source) clickSound = undefined;
  }, { once: true });
  source.start();
}

document.addEventListener("click", event => {
  const button = event.target instanceof Element && event.target.closest(
    'button, [role="button"], input[type="button"], input[type="submit"], input[type="reset"]',
  );
  if (!button || button.matches(':disabled, [aria-disabled="true"]') || !button.getClientRects().length) return;
  playButtonSound();
}, { capture: true });

export function createGameCue(file, { loop = false, volume = 1, useButtonMix = false, useMusicMix = false, matchCue, rate = 1, duration, segments } = {}) {
  const asset = fetch(file).then(response => response.ok ? response.arrayBuffer() : undefined)
    .catch(() => undefined);
  let clip;
  let playing;
  let request = 0;
  let nextSegment = 0;

  function prepare() {
    if (!context) return;
    clip ??= asset.then(data => data && context.decodeAudioData(data)).catch(() => undefined);
    return clip;
  }

  function stop() {
    request++;
    if (playing) playing.stop();
    playing = undefined;
  }

  return {
    stop, prepare,
    async play() {
      const audio = context;
      if (!audio || audio.state !== "running") return;
      stop();
      const id = request;
      const buffer = await prepare();
      if (!buffer || id !== request || audio.state !== "running") return;
      const source = audio.createBufferSource();
      const gain = audio.createGain();
      source.buffer = buffer;
      source.loop = loop;
      source.playbackRate.value = rate;
      gain.gain.value = volume;
      if (matchCue) {
        const reference = await matchCue.prepare();
        if (id !== request || audio.state !== "running") return;
        const rms = clip => {
          let energy = 0;
          for (let channel = 0; channel < clip.numberOfChannels; channel++) {
            for (const sample of clip.getChannelData(channel)) energy += sample * sample;
          }
          return Math.sqrt(energy / (clip.length * clip.numberOfChannels));
        };
        const level = rms(buffer);
        if (reference && level > 0) gain.gain.value = volume * rms(reference) / level;
      }
      source.connect(gain).connect(useButtonMix ? buttonGain : useMusicMix ? musicGain : audio.destination);
      playing = source;
      source.addEventListener("ended", () => {
        source.disconnect();
        gain.disconnect();
        if (playing === source) playing = undefined;
      }, { once: true });
      if (segments) {
        const [offset, length] = segments[nextSegment++ % segments.length];
        source.start(0, offset, Math.min(length, buffer.duration - offset));
      } else if (duration) source.start(0, 0, duration * rate);
      else source.start();
    },
  };
}


export function createDialogueVoice(name, volume = 1) {
  const { file, rate, segments } = voiceBanks[name];
  return createGameCue(file, { rate, segments, volume });
}
