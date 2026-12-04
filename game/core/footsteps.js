import { enableGameAudio } from "./audio.js";

// Individual heel strikes in the supplied recording, in seconds.
const strikes = [
  [0, .12], [.577, .15], [1.107, .13], [1.604, .14],
  [2.159, .19], [2.737, .15], [3.25, .16],
];
let recording;

export function createFootsteps(stride) {
  let distanceToStep = 0;
  let strikeIndex = 0;
  let request = 0;
  let activeSound;

  async function playStep() {
    const audio = enableGameAudio();
    if (!audio) return;
    const id = ++request;
    recording ??= fetch("assets/audio/footsteps-wood.mp3")
      .then(response => response.ok ? response.arrayBuffer() : undefined)
      .then(data => data && audio.decodeAudioData(data))
      .catch(() => undefined);
    const buffer = await recording;
    if (!buffer || id !== request || audio.state !== "running") return;

    const [offset, length] = strikes[strikeIndex];
    strikeIndex = (strikeIndex + 1) % strikes.length;
    const source = audio.createBufferSource();
    const gain = audio.createGain();
    source.buffer = buffer;
    gain.gain.value = .34;
    source.connect(gain).connect(audio.destination);
    activeSound?.stop();
    activeSound = source;
    source.addEventListener("ended", () => {
      source.disconnect();
      gain.disconnect();
      if (activeSound === source) activeSound = undefined;
    }, { once: true });
    source.start(0, offset, length);
  }

  return distance => {
    if (distance <= 0) {
      if (distanceToStep || activeSound) {
        request++;
        distanceToStep = 0;
        activeSound?.stop();
        activeSound = undefined;
      }
      return;
    }
    // Faster movement covers a stride sooner, so the cadence follows the player.
    distanceToStep -= distance;
    if (distanceToStep > 0) return;
    distanceToStep = stride - (-distanceToStep % stride);
    playStep();
  };
}

// The room engine is a classic script, loaded before this bundle.
window.RoomEngine?.setFootsteps(createFootsteps(55));
