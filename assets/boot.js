(() => {
  // game/opening/opening.js
  var opening = document.querySelector("#opening-scene");
  var canvas = opening.querySelector("canvas");
  var context = canvas.getContext("2d");
  var motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
  var clouds = [
    [98, 102],
    [766, 146],
    [728, 285],
    [385, 63],
    [545, 157],
    [111, 327],
    [478, 354]
  ];
  var frameWidth = 32;
  var frameHeight = 40;
  var frameDuration = 125;
  var walkX = 247;
  var walkY = 244;
  async function loadImage(file) {
    const image = new Image();
    image.src = "assets/opening/" + file + ".png";
    await image.decode();
    return image;
  }
  async function startOpening() {
    const [background, ground, walker, street3, vignette, ...cloudImages] = await Promise.all([
      loadImage("00-loading-background"),
      loadImage("01-ground-line"),
      loadImage("02-walk-sheet-32x40"),
      loadImage("07-hong-kong-street-strip"),
      loadImage("08-corner-vignette"),
      ...clouds.map((_, index) => loadImage("04-cloud-" + (index + 1)))
    ]);
    const backdrop = document.createElement("canvas");
    backdrop.width = canvas.width;
    backdrop.height = canvas.height;
    const layers = backdrop.getContext("2d");
    layers.drawImage(background, 0, 0);
    clouds.forEach(([x, y], index) => layers.drawImage(cloudImages[index], x, y));
    layers.drawImage(street3, 0, 433);
    const exitBackdrop = document.querySelector("#exit-backdrop").getContext("2d");
    exitBackdrop?.drawImage(backdrop, 0, 0);
    exitBackdrop?.drawImage(vignette, 0, 0);
    layers.drawImage(ground, 0, 0);
    function draw(elapsed) {
      const frame2 = Math.floor(elapsed / frameDuration) % 4;
      context.drawImage(backdrop, 0, 0);
      context.drawImage(
        walker,
        frame2 * frameWidth,
        0,
        frameWidth,
        frameHeight,
        walkX,
        walkY,
        frameWidth,
        frameHeight
      );
      context.drawImage(vignette, 0, 0);
    }
    let startTime;
    let animationFrame;
    function animate(now) {
      startTime ?? (startTime = now);
      draw(now - startTime);
      animationFrame = requestAnimationFrame(animate);
    }
    function updatePlayback() {
      cancelAnimationFrame(animationFrame);
      if (opening.hidden) return;
      startTime = void 0;
      draw(0);
      if (!motionPreference.matches) {
        animationFrame = requestAnimationFrame(animate);
      }
    }
    opening.addEventListener("openingstart", updatePlayback);
    opening.addEventListener("openingcomplete", () => cancelAnimationFrame(animationFrame));
    motionPreference.addEventListener("change", updatePlayback);
    updatePlayback();
  }
  if (context) {
    startOpening().catch((error) => {
      console.error("\u5F00\u573A\u52A8\u753B\u7D20\u6750\u52A0\u8F7D\u5931\u8D25\uFF0C\u663E\u793A\u9759\u6001\u9996\u5E27\u3002", error);
    });
  }

  // game/hud/journal-tasks.js
  var taskDefinitions = {
    tea: {
      name: "\u51B0\u5BA4\u521D\u4F53\u9A8C",
      category: "\u7F8E\u98DF",
      xp: 15,
      description: "\u8D70\u4E86\u8FD9\u4E48\u4E45\uFF0C\u809A\u5B50\u6709\u4E9B\u997F\u4E86\u3002\u53BB\u7EA2\u8336\u51B0\u5BA4\u5750\u5750\uFF0C\u5C1D\u5C1D\u5730\u9053\u7684\u9999\u6E2F\u5473\u9053\u5427\uFF01",
      goals: ["\u5728\u7EA2\u8336\u51B0\u5BA4\u5B8C\u6210\u4E00\u6B21\u7528\u9910\u5E76\u7ED3\u8D26"]
    },
    kaling: {
      name: "\u52A0\u8FDE\u5A01\u65E7\u95FB",
      category: "\u793E\u4F1A\u5B9E\u8DF5",
      xp: 2,
      description: "\u7E41\u534E\u7684\u8857\u9053\u80CC\u540E\uFF0C\u85CF\u7740\u4E00\u6BB5\u4EE4\u4EBA\u550F\u5618\u7684\u5F80\u4E8B\u3002\u53BB\u4E86\u89E3\u8FD9\u6BB5\u88AB\u65F6\u95F4\u63A9\u57CB\u7684\u57CE\u5E02\u8BB0\u5FC6\u5427\u3002",
      goals: ["\u4E86\u89E3\u52A0\u8FDE\u5A01\u8001\u9053\u80CC\u540E\u7684\u5386\u53F2\u5F80\u4E8B"]
    },
    chongking: {
      name: "\u91CD\u5E86\u5927\u53A6",
      category: "\u793E\u4F1A\u5B9E\u8DF5",
      xp: 2,
      description: "\u88AB\u79F0\u4E3A\u201C\u4E16\u754C\u7F29\u5F71\u201D\u7684\u91CD\u5E86\u5927\u53A6\uFF0C\u6C47\u805A\u4E86\u6765\u81EA\u4E0D\u540C\u56FD\u5BB6\u548C\u6587\u5316\u7684\u4EBA\u4EEC\u3002\u8D70\u8FDB\u53BB\u770B\u770B\uFF0C\u5C1D\u8BD5\u4E0E\u4ED6\u4EEC\u4EA4\u6D41\uFF0C\u5E76\u987A\u5229\u79BB\u5F00\u5427\uFF01",
      goals: ["\u4E0E\u5927\u53A6\u5185\u7684\u5E97\u4E3B\u6216\u5C45\u6C11\u4EA4\u6D41\u4E00\u6B21", "\u627E\u5230\u51FA\u53E3\u5E76\u987A\u5229\u79BB\u5F00\u91CD\u5E86\u5927\u53A6"]
    },
    harbour: {
      name: "\u6D77\u6E2F\u57CE \xB7 ZARA",
      category: "\u793E\u4F1A\u5B9E\u8DF5",
      xp: 2,
      description: "\u5728\u6D77\u6E2F\u57CE\u7684 ZARA\uFF0C\u6709\u4EBA\u4E0D\u5C0F\u5FC3\u9057\u5931\u4E86\u91CD\u8981\u7684\u7269\u54C1\u3002\u5E2E\u5E2E\u4ED6\uFF0C\u4E00\u8D77\u628A\u7269\u54C1\u627E\u56DE\u6765\u5427\uFF01",
      goals: ["\u5E2E\u52A9\u4ED6\u4EBA\u627E\u56DE\u9057\u5931\u7684\u7269\u54C1"]
    }
  };
  var records = /* @__PURE__ */ new Map();
  var lastSelected;
  try {
    localStorage.removeItem("hong-kong-diary:quest-log");
  } catch {
  }
  function syncTaskXp() {
    state.foodXp = 0;
    state.socialPracticeXp = 0;
    for (const task of records.values()) {
      if (!task.rewarded) continue;
      const { category, xp } = taskDefinitions[task.id];
      state[category === "\u7F8E\u98DF" ? "foodXp" : "socialPracticeXp"] += xp;
    }
  }
  function claimTask(id) {
    if (!records.has(id)) {
      records.set(id, { id, claimedAt: Date.now(), progress: {}, goals: [], completedAt: null, rewarded: false });
    }
    return records.get(id);
  }
  function getTask(id) {
    return records.get(id);
  }
  function taskCompleted(id) {
    return Boolean(records.get(id)?.completedAt);
  }
  function saveTaskProgress(id, progress) {
    const task = records.get(id);
    if (!task || task.completedAt) return;
    Object.assign(task.progress, progress);
    if (id === "chongking" && progress.talked) task.goals[0] = true;
    if (id === "harbour" && progress.returned) task.goals[0] = true;
  }
  function completeTask(id) {
    const task = records.get(id);
    if (!task || task.completedAt || id === "chongking" && !task.goals[0]) return false;
    task.goals = taskDefinitions[id].goals.map(() => true);
    task.completedAt = Math.max(Date.now(), ...[...records.values()].map((record) => (record.completedAt ?? 0) + 1));
    task.rewarded = true;
    syncTaskXp();
    return true;
  }
  function listTasks() {
    return [...records.values()].sort((a, b) => Number(Boolean(a.completedAt)) - Number(Boolean(b.completedAt)) || (a.completedAt || a.claimedAt) - (b.completedAt || b.claimedAt));
  }
  function rememberTask(id) {
    lastSelected = id;
  }
  function preferredTask() {
    return records.get(lastSelected) ?? listTasks()[0];
  }

  // game/hud/item-flight.js
  var reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  function flyInventoryItem(src, character2, target2, onArrival, className = "office-journal-flight") {
    if (reducedMotion.matches || !target2.animate || !target2.getClientRects().length) {
      onArrival();
      return;
    }
    const slot = target2.getBoundingClientRect();
    const initialSize = character2.width * 1.1;
    const finalSize = slot.width * 0.57;
    const startX = character2.right + character2.width * 0.17;
    const startY = character2.top - initialSize * 0.18;
    const dx = slot.left + (slot.width - finalSize) / 2 - startX;
    const dy = slot.top + (slot.height - finalSize) / 2 - startY;
    const icon = new Image();
    icon.src = src;
    icon.alt = "";
    icon.className = className;
    Object.assign(icon.style, { left: `${startX}px`, top: `${startY}px`, width: `${initialSize}px` });
    document.body.append(icon);
    const animation = icon.animate([
      { transform: "translateY(6px) scale(.82)", opacity: 0 },
      { transform: "translate(0) scale(1)", opacity: 1, offset: 0.12 },
      { transform: "translate(0) scale(1)", offset: 0.39, easing: "ease-in-out" },
      { transform: `translate(${dx}px, ${dy}px) scale(${finalSize / initialSize})` }
    ], { duration: 2600, fill: "forwards" });
    animation.finished.then(onArrival, () => {
    }).finally(() => icon.remove());
    return animation;
  }

  // game/core/voice-banks.js
  var voiceBanks = {
    "girl": {
      "file": "assets/audio/voice-girl-clean.m4a",
      "rate": 2,
      "segments": [
        [
          0,
          1.1917
        ],
        [
          1.2367,
          1.8527
        ],
        [
          3.1344,
          1.1547
        ],
        [
          4.3341,
          1.2028
        ],
        [
          5.5818,
          1.1326
        ],
        [
          6.7594,
          1.1667
        ],
        [
          7.9711,
          1.1186
        ],
        [
          9.1347,
          1.2859
        ],
        [
          10.4656,
          1.6234
        ],
        [
          12.134,
          1.6484
        ],
        [
          13.8274,
          1.5032
        ],
        [
          15.3756,
          1.3109
        ],
        [
          16.7315,
          1.2287
        ],
        [
          18.0052,
          1.1205
        ],
        [
          19.1707,
          2.1411
        ],
        [
          21.3569,
          1.1196
        ],
        [
          22.5215,
          1.4931
        ],
        [
          24.0595,
          1.0706
        ],
        [
          25.1751,
          1.2148
        ],
        [
          26.4349,
          1.5883
        ],
        [
          28.0682,
          1.1907
        ],
        [
          29.3039,
          1.0826
        ]
      ]
    },
    "teacher": {
      "file": "assets/audio/voice-teacher-clean.m4a",
      "rate": 1,
      "segments": [
        [
          0,
          0.8182
        ],
        [
          0.8632,
          0.8903
        ],
        [
          1.7985,
          0.686
        ],
        [
          2.5294,
          1.4311
        ],
        [
          4.0055,
          0.6139
        ],
        [
          4.6644,
          0.6019
        ],
        [
          5.3112,
          0.673
        ],
        [
          6.0293,
          0.8903
        ],
        [
          6.9645,
          0.5288
        ],
        [
          7.5383,
          1.1186
        ],
        [
          8.702,
          0.9384
        ],
        [
          9.6853,
          0.7711
        ],
        [
          10.5014,
          0.7941
        ],
        [
          11.3405,
          1.0225
        ],
        [
          12.408,
          0.5769
        ],
        [
          13.0298,
          0.8912
        ],
        [
          13.9661,
          0.71
        ],
        [
          14.7211,
          0.8062
        ],
        [
          15.5722,
          0.7701
        ],
        [
          16.3873,
          0.8903
        ],
        [
          17.3226,
          0.6259
        ],
        [
          17.9935,
          0.7711
        ]
      ]
    },
    "boy": {
      "file": "assets/audio/voice-boy-clean.m4a",
      "rate": 1,
      "segments": [
        [
          0,
          0.8172
        ],
        [
          0.8622,
          0.9744
        ],
        [
          1.8816,
          0.6009
        ],
        [
          2.5275,
          0.674
        ],
        [
          3.2465,
          0.6139
        ],
        [
          3.9054,
          0.698
        ],
        [
          4.6483,
          0.5288
        ],
        [
          5.2221,
          0.686
        ],
        [
          5.9531,
          0.759
        ],
        [
          6.7571,
          0.9754
        ],
        [
          7.7775,
          1.0706
        ],
        [
          8.8931,
          0.9143
        ],
        [
          9.8524,
          1.3479
        ],
        [
          11.2453,
          0.649
        ],
        [
          11.9393,
          0.8302
        ],
        [
          12.8145,
          0.5538
        ],
        [
          13.4132,
          0.9023
        ],
        [
          14.3605,
          0.5658
        ],
        [
          14.9713,
          0.5778
        ],
        [
          15.5941,
          0.9744
        ],
        [
          16.6136,
          0.6879
        ],
        [
          17.3464,
          0.6749
        ],
        [
          18.0663,
          0.6869
        ],
        [
          18.7983,
          0.3134
        ]
      ]
    }
  };

  // game/core/audio.js
  var backgroundMusic = new Audio();
  backgroundMusic.preload = "auto";
  backgroundMusic.autoplay = true;
  backgroundMusic.loop = true;
  var musicFile = "assets/audio/background-master.mp3";
  var backgroundMusicTrim = 0.8;
  backgroundMusic.src = musicFile;
  var musicAsset = fetch(musicFile).then((response) => {
    if (!response.ok) throw new Error("Background music unavailable");
    return response.arrayBuffer();
  }).catch(() => void 0);
  var eventOverlay = document.querySelector("#eventOverlay");
  var eventRoom = document.querySelector("#l4Layer");
  var landmarkVideo = document.querySelector("#landmark-video");
  var exit = document.querySelector("#exit-scene");
  var street = document.querySelector("#tsim-sha-tsui-scene");
  var opening2 = document.querySelector("#opening-scene");
  var title = document.querySelector("#title-scene");
  var nativeClick = new Audio("assets/audio/button-click-fallback.mp3");
  nativeClick.preload = "auto";
  var clickAsset = fetch("assets/audio/button-click.mp3").then((response) => response.ok ? response.arrayBuffer() : void 0).catch(() => void 0);
  var storageKey = "hong-kong-diary:audio";
  var defaultLevels = { music: 35, buttons: 40 };
  var settings = {
    music: { level: defaultLevels.music, muted: false },
    buttons: { level: defaultLevels.buttons, muted: false }
  };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    for (const channel of Object.keys(settings)) {
      const value = saved?.[channel];
      if (Number.isFinite(value?.level)) settings[channel].level = Math.max(0, Math.min(100, value.level));
      settings[channel].muted = value?.muted === true;
    }
  } catch {
  }
  var context2;
  var buttonGain;
  var musicGain;
  var backgroundGain;
  var musicClip;
  var musicBuffer;
  var musicSource;
  var musicStart = 0;
  var musicOffset = 0;
  var clickClip;
  var clickSound;
  var clickBuffer;
  function getAudioSetting(channel) {
    return { ...settings[channel] };
  }
  function setAudioSetting(channel, setting) {
    Object.assign(settings[channel], setting);
    applyAudioLevels();
    if (channel === "music") updateBackgroundMusic();
    try {
      localStorage.setItem(storageKey, JSON.stringify(settings));
    } catch {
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
    if (buttonGain) buttonGain.gain.value = audibleLevel("buttons") * 55e-4;
  }
  function enableGameAudio() {
    const AudioContextType = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextType) return;
    if (!context2) {
      context2 = new AudioContextType();
      buttonGain = context2.createGain();
      buttonGain.connect(context2.destination);
      musicGain = context2.createGain();
      musicGain.connect(context2.destination);
      backgroundGain = context2.createGain();
      backgroundGain.gain.value = backgroundMusicTrim;
      backgroundGain.connect(musicGain);
      applyAudioLevels();
    }
    if (context2.state !== "running") context2.resume().then(updateBackgroundMusic, () => {
    });
    return context2;
  }
  function updateBackgroundMusic() {
    const silentScene = eventOverlay.classList.contains("open") || eventRoom.classList.contains("active") || landmarkVideo.open || !exit.hidden;
    if (silentScene || backgroundMusic.muted) {
      backgroundMusic.pause();
      if (musicSource) {
        musicOffset = (musicOffset + context2.currentTime - musicStart) % musicBuffer.duration;
        musicSource.stop();
        musicSource.disconnect();
        musicSource = void 0;
      }
      return;
    }
    if (context2?.state === "running") {
      if (musicBuffer) {
        if (musicSource) return;
        if (!backgroundMusic.paused) musicOffset = backgroundMusic.currentTime % musicBuffer.duration;
        backgroundMusic.pause();
        musicSource = context2.createBufferSource();
        musicSource.buffer = musicBuffer;
        musicSource.loop = true;
        musicSource.connect(backgroundGain);
        musicStart = context2.currentTime;
        musicSource.start(0, musicOffset);
        return;
      }
      musicClip ?? (musicClip = musicAsset.then((data) => data && context2.decodeAudioData(data)).then((buffer) => {
        musicBuffer = buffer;
        if (buffer) updateBackgroundMusic();
      }).catch(() => {
      }));
    }
    if (backgroundMusic.paused) backgroundMusic.play().catch(() => {
    });
  }
  var musicObserver = new MutationObserver(updateBackgroundMusic);
  for (const element of [eventOverlay, eventRoom]) {
    musicObserver.observe(element, { attributeFilter: ["class", "hidden"] });
  }
  musicObserver.observe(landmarkVideo, { attributeFilter: ["open"] });
  musicObserver.observe(exit, { attributeFilter: ["hidden"] });
  musicObserver.observe(title, { attributeFilter: ["hidden"] });
  musicObserver.observe(street, { attributeFilter: ["hidden"] });
  musicObserver.observe(opening2, { attributeFilter: ["hidden"] });
  window.addEventListener("pageshow", updateBackgroundMusic);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) updateBackgroundMusic();
  });
  applyAudioLevels();
  updateBackgroundMusic();
  function activateAudio() {
    enableGameAudio();
    updateBackgroundMusic();
  }
  document.addEventListener("pointerdown", activateAudio, { capture: true, passive: true });
  document.addEventListener("keydown", activateAudio, { capture: true });
  document.addEventListener("click", activateAudio, { capture: true });
  function playButtonSound() {
    if (audibleLevel("buttons") === 0) return;
    const audio = enableGameAudio();
    if (audio) {
      clickClip ?? (clickClip = clickAsset.then((data) => data && audio.decodeAudioData(data)).then((buffer) => {
        clickBuffer = buffer;
      }).catch(() => {
      }));
    }
    if (audio?.state !== "running" || !clickBuffer) {
      nativeClick.currentTime = 0;
      nativeClick.play().catch(() => {
      });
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
      if (clickSound === source) clickSound = void 0;
    }, { once: true });
    source.start();
  }
  document.addEventListener("click", (event) => {
    const button = event.target instanceof Element && event.target.closest(
      'button, [role="button"], input[type="button"], input[type="submit"], input[type="reset"]'
    );
    if (!button || button.matches(':disabled, [aria-disabled="true"]') || !button.getClientRects().length) return;
    playButtonSound();
  }, { capture: true });
  function createGameCue(file, { loop = false, volume = 1, useButtonMix = false, useMusicMix = false, matchCue, rate = 1, duration, segments } = {}) {
    const asset = fetch(file).then((response) => response.ok ? response.arrayBuffer() : void 0).catch(() => void 0);
    let clip;
    let playing;
    let request2 = 0;
    let nextSegment = 0;
    function prepare() {
      if (!context2) return;
      clip ?? (clip = asset.then((data) => data && context2.decodeAudioData(data)).catch(() => void 0));
      return clip;
    }
    function stop() {
      request2++;
      if (playing) playing.stop();
      playing = void 0;
    }
    return {
      stop,
      prepare,
      async play() {
        const audio = context2;
        if (!audio || audio.state !== "running") return;
        stop();
        const id = request2;
        const buffer = await prepare();
        if (!buffer || id !== request2 || audio.state !== "running") return;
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
          if (playing === source) playing = void 0;
        }, { once: true });
        if (segments) {
          const [offset, length] = segments[nextSegment++ % segments.length];
          source.start(0, offset, Math.min(length, buffer.duration - offset));
        } else if (duration) source.start(0, 0, duration * rate);
        else source.start();
      }
    };
  }
  function createDialogueVoice(name, volume = 1) {
    const { file, rate, segments } = voiceBanks[name];
    return createGameCue(file, { rate, segments, volume });
  }

  // game/hud/hud.js
  var hud = document.querySelector("#game-hud");
  var dayLabel = hud.querySelector(".hud-day");
  var timeLabel = hud.querySelector(".hud-time");
  var hourHand = hud.querySelector(".hud-hour-hand");
  var minuteHand = hud.querySelector(".hud-minute-hand");
  var initialGameTime = 8 * 3600;
  var locationLabel = hud.querySelector(".hud-location");
  var toolbar = hud.querySelector(".hud-toolbar");
  var journalButton = hud.querySelector("#hud-journal-button");
  var backpackButton = hud.querySelector("#hud-bag-button");
  var journalArtwork = hud.querySelector("#hud-journal-art");
  function setGameDay(day2) {
    dayLabel.setAttribute("aria-label", `\u7B2C ${day2} \u5929`);
    dayLabel.replaceChildren(...Array.from(String(day2), makeDigit));
  }
  function makeDigit(digit) {
    const element = document.createElement("span");
    element.className = "hud-digit";
    element.style.setProperty("--digit", digit);
    return element;
  }
  function setGameTime(seconds) {
    const totalMinutes = Math.floor(seconds / 60);
    const hours = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
    const minutes = String(totalMinutes % 60).padStart(2, "0");
    hourHand.setAttribute("transform", `rotate(${totalMinutes % 720 / 2} 165 120)`);
    minuteHand.setAttribute("transform", `rotate(${totalMinutes % 60 * 6} 165 120)`);
    const colon = document.createElement("span");
    colon.className = "hud-colon";
    timeLabel.replaceChildren(...Array.from(hours, makeDigit), colon, ...Array.from(minutes, makeDigit));
    timeLabel.setAttribute("aria-label", "\u6E38\u620F\u65F6\u95F4 " + hours + ":" + minutes);
    timeLabel.hidden = false;
  }
  setGameDay(0);
  setGameTime(initialGameTime);
  function revealOfficeJournal() {
    if (!document.querySelector("#office-scene").hidden) journalArtwork.hidden = false;
  }
  function hideHud() {
    hud.hidden = true;
  }
  function showRoomHud(location) {
    hud.classList.add("room-hud");
    locationLabel.textContent = location;
    locationLabel.hidden = false;
  }
  function showHudForScene(scene4) {
    hud.classList.remove("room-hud");
    hud.classList.toggle("guide-journal", scene4.id === "residence-scene");
    const location = scene4.dataset.location || "";
    locationLabel.textContent = location;
    locationLabel.hidden = !location;
    toolbar.hidden = !scene4.hasAttribute("data-show-toolbar");
    backpackButton.disabled = toolbar.hidden || scene4.id === "dorm-scene";
    journalButton.hidden = !scene4.hasAttribute("data-journal");
    journalArtwork.hidden = scene4.id === "office-scene" || !journalButton.hidden;
    hud.hidden = locationLabel.hidden && toolbar.hidden;
    if (hud.hidden) return;
    hud.style.setProperty("--hud-ratio", getComputedStyle(scene4).getPropertyValue("--scene-ratio").trim() || "960 / 544");
  }

  // game/office/portraits.js
  async function drawPose(selector, file) {
    const sprite3 = document.querySelector(selector);
    const context8 = sprite3.getContext("2d");
    if (!context8) return;
    const portrait2 = new Image();
    portrait2.src = "assets/" + file;
    await portrait2.decode();
    context8.drawImage(portrait2, 0, 0);
  }
  var portraitsReady = Promise.all([
    drawPose(".female-front", "characters/character-female-front.png"),
    drawPose(".office-player-sprite", "office/office-player-back.png")
  ]).catch((error) => console.error("\u5973\u751F\u5F62\u8C61\u52A0\u8F7D\u5931\u8D25\u3002", error));

  // game/office/office.js
  var office = document.querySelector("#office-scene");
  var player = office.querySelector(".office-player");
  var sprite = player.querySelector("canvas");
  var context3 = sprite.getContext("2d");
  var dialogue = office.querySelector(".office-dialogue");
  var advanceButton = dialogue.querySelector("button");
  var speedButton = office.querySelector("#office-speed");
  var dialogueArt = dialogue.querySelector(".office-dialogue-art");
  var line = dialogue.querySelector(".office-line");
  var nameplate = dialogue.querySelector(".office-speaker");
  var portrait = dialogue.querySelector(".office-portrait");
  var reactionBubbles = {
    player: player.querySelector(".player-reaction"),
    teacher: office.querySelector(".teacher-reaction")
  };
  var reactionLabels = {
    smile: "\u7B11\u8138",
    sweat: "\u6C57\u6EF4",
    sleep: "\u7761\u89C9",
    heart: "\u7231\u5FC3",
    question: "\u95EE\u53F7",
    ellipsis: "\u7701\u7565\u53F7",
    exclamation: "\u611F\u53F9\u53F7"
  };
  var motionPreference2 = matchMedia("(prefers-reduced-motion: reduce)");
  var script = [
    { speaker: "teacher", line: "....\u6765\u62A5\u5230\u7684\u5427\uFF1F" },
    { speaker: "teacher", line: "\u55EF...\u53EB\u6211 Mr. \u9A6C\u5C31\u597D..." },
    { speaker: "player", line: "\u597D\u7684\uFF0CMr.\u9A6C\uFF0C\u6211\u9700\u8981\u51C6\u5907\u4EC0\u4E48\u6750\u6599..." },
    { speaker: "teacher", line: "\u2026\u2026" },
    { speaker: "teacher", line: "\u4F60\u62FF\u7740\u4F60\u7684 offer \u53BB\u9009\u5BBF\u820D\u5C31\u597D..." },
    { speaker: "player", line: "offer\u2026" },
    { speaker: "player", line: "\u8C22\u8C22\u4F60\uFF0CMr.\u9A6C..." },
    { speaker: "player", line: "\u6211\u4ECA\u5929\u521A\u6765\uFF0C\u6709\u70B9\u7D27\u5F20..." },
    { speaker: "player", reaction: "sweat" },
    { speaker: "teacher", line: "\u7B2C\u4E00\u5929\u90FD\u8FD9\u6837..." },
    { speaker: "teacher", line: "\u9009\u597D\u5BBF\u820D\u591A\u51FA\u53BB\u8D70\u8D70..." },
    { speaker: "teacher", line: "\u591A\u8BFB\u4E66\uFF0C\u591A\u770B\u62A5..." },
    { speaker: "teacher", line: "......\u5C11\u5403\u96F6\u98DF...\u591A\u7761\u89C9" },
    { speaker: "teacher", reaction: "sleep" },
    { speaker: "teacher", line: "\u6709\u52A9\u4E8E\u5FC3\u7406\u5065\u5EB7..." },
    { speaker: "player", line: "...\u597D\u7684\uFF0CMr.\u9A6C" },
    { speaker: "player", reaction: "sweat" },
    { speaker: "teacher", line: "\u5662\u5BF9\u4E86..." },
    { speaker: "teacher", line: "\uFF08\u5DEE\u70B9\u5FD8\u4E86\uFF09\u8FD9\u4E2A\u7ED9\u4F60..." },
    { speaker: "teacher", line: "\u8FD9\u4E2A\u662F\u65B0\u751F\u624B\u5E10\u672C...\u6BCF\u4E2A\u4EBA\u90FD\u6709", receiveJournal: true },
    { speaker: "player", reaction: "sweat" },
    { speaker: "teacher", line: "\u4F60\u53EF\u4EE5\u5728\u4E0A\u9762\u8BB0\u5F55\u8BFE\u8868\u548C\u884C\u7A0B..." },
    { speaker: "teacher", line: "\u8BB0\u5F97\u653E\u5230\u80CC\u5305\u91CC..." },
    { speaker: "teacher", line: "\u624B\u5E10\u672C\u53EF\u4EE5\u5E2E\u52A9\u4F60\u66F4\u5FEB\u5230\u8FBE\u76EE\u7684\u5730..." },
    { speaker: "teacher", reaction: "heart" },
    { speaker: "teacher", line: "\u4F60\u81EA\u5DF1\u63A2\u7D22\u5427..." },
    { speaker: "teacher", line: "\u5F88\u6709\u8DA3\u7684..." },
    { speaker: "teacher", reaction: "smile" },
    { speaker: "player", reaction: "question" },
    { speaker: "player", line: "..." },
    { speaker: "player", line: "\u597D\u7684\uFF0C\u8C22\u8C22Mr.\u9A6C" },
    { speaker: "teacher", reaction: "ellipsis" },
    { speaker: "player", reaction: "question" },
    { speaker: "teacher", line: "......\u54E6\uFF0C\u5BF9\u4E86" },
    { speaker: "teacher", reaction: "exclamation" },
    { speaker: "player", reaction: "question" },
    { speaker: "teacher", line: "\u624B\u5E10\u6536\u5230\u80CC\u5305\u91CC\u4E4B\u540E\uFF0C\u4F1A\u4E00\u76F4\u5728\u7B2C\u4E00\u683C\u3002" },
    { speaker: "teacher", line: "\u8FD9\u6837...\u4E0D\u7528\u62C5\u5FC3\u627E\u4E0D\u5230\u624B\u5E10" },
    { speaker: "teacher", reaction: "smile" },
    { speaker: "player", reaction: "smile" },
    { speaker: "teacher", line: "\u4F60\u4E5F\u53EF\u4EE5\u5728\u754C\u9762\u53F3\u8FB9\u627E\u5230\u624B\u5E10\u5462..." },
    { speaker: "teacher", line: "\u5F88\u597D\u627E\u7684..." },
    { speaker: "player", line: "\u8C22\u8C22\u4F60\uFF0CMr.\u9A6C..." },
    { speaker: "player", reaction: "smile" },
    { speaker: "player", line: "\uFF08Mr.\u9A6C\u597D\u8D34\u5FC3...\uFF09" },
    { speaker: "player", reaction: "heart" },
    { speaker: "teacher", line: "\u624B\u5E10\u91CC\u9762\u8FD8\u6709 HK \u5730\u56FE\u3002" },
    { speaker: "teacher", line: "......\u5F88\u8D34\u5FC3\u7684\u8BBE\u8BA1..." },
    { speaker: "teacher", line: "\uFF08\u563F\u563F\uFF09\u8FD9\u53EF\u662F\u6211\u8BBE\u8BA1\u7684..." },
    { speaker: "teacher", reaction: "smile" },
    { speaker: "player", line: "......" },
    { speaker: "player", reaction: "sweat" },
    { speaker: "teacher", line: "\u8981\u627E\u8DEF\u5C31\u6253\u5F00\u5730\u56FE......" },
    { speaker: "teacher", line: "......\u8FD9\u6837\u5C31\u4E0D\u4F1A\u8FF7\u8DEF" },
    { speaker: "teacher", reaction: "smile" },
    { speaker: "teacher", line: "\u51FA\u95E8\u8BB0\u5F97\u7559\u610F\u65F6\u95F4......" },
    { speaker: "teacher", line: "\u51FA\u95E8\u53C2\u52A0\u6D3B\u52A8\uFF0C\u4F1A\u51CF\u5C11\u65F6\u95F4\u5462......" },
    { speaker: "teacher", line: "\u8BB0\u5F97\u591A\u770B\u65F6\u95F4......" },
    { speaker: "teacher", line: "\u5341\u70B9\u4E4B\u540E\u5C31\u8981\u56DE\u5BBF\u820D\u54E6......" },
    { speaker: "teacher", line: "\u4E0D\u7136\u4F1A\u6709\u610F\u60F3\u4E0D\u5230\u7684\u4E8B\u60C5\u53D1\u751F..." },
    { speaker: "player", reaction: "question" },
    { speaker: "teacher", line: "\u522B\u5BB3\u6015" },
    { speaker: "teacher", line: "\u6709\u7A7A\u5C31\u968F\u4FBF\u901B\u901B\u5427..." },
    { speaker: "teacher", line: "\u53EF\u4EE5\u548C\u8DEF\u4EBA\u6253\u62DB\u547C\u54E6..." },
    { speaker: "teacher", line: "......\u53EF\u4EE5\u83B7\u53D6\u610F\u60F3\u4E0D\u5230\u7684\u6D88\u606F\u5462\u3002" },
    { speaker: "teacher", reaction: "heart" },
    { speaker: "teacher", line: "\u6709\u7279\u6B8A\u6D3B\u52A8\uFF0C\u624B\u5E10\u4F1A\u63D0\u9192\u4F60\u7684..." },
    { speaker: "teacher", line: "\u603B\u4E4B\u4F60\u4F1A\u77E5\u9053\u7684..." },
    { speaker: "teacher", reaction: "smile" },
    { speaker: "teacher", line: "\u5F88\u5FEB\u5C31\u4F1A\u9002\u5E94\u7684..." },
    { speaker: "teacher", line: "\u4F60\u81EA\u5DF1\u63A2\u7D22\u5427..." },
    { speaker: "teacher", line: "\u5F88\u6709\u8DA3\u7684..." },
    { speaker: "teacher", reaction: "smile" },
    { speaker: "player", reaction: "question" }
  ];
  function loadImage2(file) {
    const image = new Image();
    image.src = "assets/office/" + file;
    return image;
  }
  var gait = loadImage2("office-player-gait.png");
  var portraits = {
    player: loadImage2("office-player-portrait.png"),
    teacher: loadImage2("office-teacher-portrait.png")
  };
  var icons = Object.fromEntries(Object.keys(reactionLabels).map((icon) => [
    icon,
    loadImage2("office-reaction-" + icon + ".png")
  ]));
  var officeReady = Promise.all([
    portraitsReady,
    ...[gait, dialogueArt, ...Object.values(portraits), ...Object.values(icons)].map((image) => image.decode())
  ]);
  officeReady.catch(() => {
  });
  var doorway = 96;
  var counter = 55.5;
  var doorwayHeight = 11;
  var counterHeight = 19.5;
  var reactionDuration = 1450;
  var framesPerCycle = 16;
  var passingFrame = 4;
  var nextBeat = 0;
  var playerName;
  var finishDialogue;
  var playbackMode = "normal";
  var lastRateChange = performance.now();
  var storyTimeAtRateChange = 0;
  var rescheduleWait;
  var autoAdvance;
  var readingDeadline;
  var activeBubble;
  var playback;
  var officeVoices = {
    player: createDialogueVoice("girl"),
    teacher: createDialogueVoice("teacher")
  };
  function prepareOfficeVoices() {
    enableGameAudio();
    for (const voice of Object.values(officeVoices)) voice.prepare();
  }
  function stopOfficeVoice() {
    for (const voice of Object.values(officeVoices)) voice.stop();
  }
  var journalFlight;
  function receiveJournal() {
    const art3 = document.querySelector("#hud-journal-art");
    journalFlight = flyInventoryItem(
      "assets/ui/journal-book-sprite.png",
      player.getBoundingClientRect(),
      art3.parentElement,
      revealOfficeJournal
    );
  }
  function skipOffice() {
    playback?.abort();
  }
  window.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || office.hidden || !playback || document.querySelector("#backpack").open || document.querySelector("#journal").open) return;
    event.preventDefault();
    event.stopPropagation();
    skipOffice();
  }, { capture: true });
  var speedLabels = {
    normal: "\u4E00\u500D\u901F\u81EA\u52A8\u64AD\u653E\u4E2D\uFF0C\u70B9\u51FB\u663E\u793A\u5FEB\u8FDB\u9009\u9879",
    ready: "\u4E00\u500D\u901F\u81EA\u52A8\u64AD\u653E\u4E2D\uFF0C\u70B9\u51FB\u5F00\u59CB\u4E8C\u500D\u901F",
    fast: "\u4E8C\u500D\u901F\u81EA\u52A8\u64AD\u653E\u4E2D\uFF0C\u70B9\u51FB\u56DE\u5230\u4E00\u500D\u901F"
  };
  function playbackRate() {
    return playbackMode === "fast" ? 2.5 : 1.25;
  }
  function storyTime(now = performance.now()) {
    return storyTimeAtRateChange + (now - lastRateChange) * playbackRate();
  }
  function wait(milliseconds) {
    const signal = playback.signal;
    const deadline = storyTime() + milliseconds;
    return new Promise((resolve) => {
      let timer;
      function finish() {
        clearTimeout(timer);
        signal.removeEventListener("abort", finish);
        rescheduleWait = void 0;
        resolve();
      }
      signal.addEventListener("abort", finish, { once: true });
      rescheduleWait = () => {
        clearTimeout(timer);
        timer = setTimeout(finish, Math.max(0, (deadline - storyTime()) / playbackRate()));
      };
      rescheduleWait();
    });
  }
  function syncReactionSpeed() {
    for (const animation of activeBubble?.getAnimations() ?? []) {
      animation.updatePlaybackRate(playbackRate());
    }
  }
  function scheduleAutoAdvance() {
    clearTimeout(autoAdvance);
    if (dialogue.hidden) return;
    autoAdvance = setTimeout(advanceDialogue, Math.max(0, (readingDeadline - storyTime()) / playbackRate()));
  }
  function setPlaybackMode(mode) {
    const now = performance.now();
    storyTimeAtRateChange = storyTime(now);
    lastRateChange = now;
    playbackMode = mode;
    speedButton.dataset.mode = mode;
    speedButton.setAttribute("aria-pressed", String(mode === "fast"));
    speedButton.setAttribute("aria-label", speedLabels[mode]);
    rescheduleWait?.();
    syncReactionSpeed();
    scheduleAutoAdvance();
  }
  speedButton.addEventListener("click", () => {
    setPlaybackMode(playbackMode === "normal" ? "ready" : playbackMode === "ready" ? "fast" : "normal");
  });
  async function showReaction(speaker, icon) {
    const bubble = reactionBubbles[speaker];
    bubble.src = icons[icon].src;
    bubble.alt = reactionLabels[icon];
    bubble.hidden = false;
    activeBubble = bubble;
    syncReactionSpeed();
    await wait(reactionDuration);
    activeBubble = void 0;
    bubble.hidden = true;
  }
  function placePlayer(feet, height) {
    player.style.setProperty("--player-feet", feet + "%");
    player.style.setProperty("--player-height", height + "%");
  }
  function drawWalkFrame(row, frame2) {
    const { width, height } = sprite;
    context3.clearRect(0, 0, width, height);
    context3.drawImage(gait, frame2 * width, row * height, width, height, 0, 0, width, height);
  }
  function walkPath(start, end, duration, steps2, row) {
    if (motionPreference2.matches) {
      placePlayer(end.feet, end.height);
      return Promise.resolve();
    }
    const signal = playback.signal;
    const scaleRange = Math.log(end.height / start.height);
    let startTime;
    let lastFrame = -1;
    return new Promise((resolve) => {
      let frameRequest;
      function finish() {
        cancelAnimationFrame(frameRequest);
        signal.removeEventListener("abort", finish);
        resolve();
      }
      signal.addEventListener("abort", finish, { once: true });
      function tick2() {
        const now = storyTime();
        startTime ?? (startTime = now);
        const time = Math.min((now - startTime) / duration, 1);
        const distance2 = time - 0.08 * Math.sin(2 * Math.PI * time);
        const height = start.height + (end.height - start.height) * distance2;
        placePlayer(start.feet + (end.feet - start.feet) * distance2, height);
        if (time === 1) {
          finish();
          return;
        }
        const strides = Math.log(height / start.height) / scaleRange * steps2 / 2;
        const frame2 = (passingFrame + Math.floor(strides * framesPerCycle)) % framesPerCycle;
        if (frame2 !== lastFrame) {
          drawWalkFrame(row, frame2);
          lastFrame = frame2;
        }
        frameRequest = requestAnimationFrame(tick2);
      }
      frameRequest = requestAnimationFrame(tick2);
    });
  }
  var doorwayPosition = { feet: doorway, height: doorwayHeight };
  var counterPosition = { feet: counter, height: counterHeight };
  var outsidePosition = { feet: 112, height: 9 };
  async function walkToCounter() {
    let idle = null;
    try {
      idle = context3.getImageData(0, 0, sprite.width, sprite.height);
    } catch {
      idle = null;
    }
    await walkPath(doorwayPosition, counterPosition, 2950, 11, 0);
    if (idle) context3.putImageData(idle, 0, 0);
    else drawWalkFrame(0, 0);
  }
  async function leaveOffice() {
    const signal = playback.signal;
    sprite.setAttribute("aria-label", "\u8F6C\u8EAB\u8D70\u5411\u95E8\u53E3\u7684\u5973\u5B69");
    if (!motionPreference2.matches) {
      drawWalkFrame(2, 0);
      await wait(140);
      if (signal.aborted) return;
      drawWalkFrame(2, 1);
      await wait(110);
      if (signal.aborted) return;
    }
    await walkPath(counterPosition, outsidePosition, 3900, 15, 1);
  }
  async function advanceDialogue() {
    const signal = playback?.signal;
    if (!signal || signal.aborted) return;
    stopOfficeVoice();
    clearTimeout(autoAdvance);
    let beat = script[nextBeat++];
    const restoreFocus = document.activeElement === advanceButton;
    if (!beat || !beat.line) dialogue.hidden = true;
    while (beat && !beat.line) {
      await showReaction(beat.speaker, beat.reaction);
      if (signal.aborted) return;
      beat = script[nextBeat++];
    }
    if (!beat) {
      office.focus({ preventScroll: true });
      finishDialogue();
      return;
    }
    const speakerName = beat.speaker === "teacher" ? "Mr. \u9A6C" : playerName;
    nameplate.textContent = speakerName;
    nameplate.style.setProperty("--speaker-fit", 20 / Array.from(speakerName).length + "cqw");
    portrait.src = portraits[beat.speaker].src;
    portrait.alt = speakerName + "\u7684\u534A\u8EAB\u50CF";
    line.textContent = beat.line;
    if (dialogue.hidden) {
      await Promise.all([portrait.decode().catch(() => {
      }), document.fonts.ready]);
    }
    if (signal.aborted) return;
    dialogue.hidden = false;
    if (/[\p{L}\p{N}]/u.test(beat.line)) officeVoices[beat.speaker].play();
    if (beat.receiveJournal) receiveJournal();
    const readingTime = Math.min(3600, 1450 + Array.from(beat.line).length * 70);
    readingDeadline = storyTime() + readingTime;
    scheduleAutoAdvance();
    if (restoreFocus || document.activeElement === office) {
      advanceButton.focus({ preventScroll: true });
    }
  }
  advanceButton.addEventListener("click", () => {
    if (!dialogue.hidden) advanceDialogue();
  });
  async function runOffice(signal) {
    await showReaction("player", "smile");
    if (signal.aborted) return;
    await walkToCounter();
    if (signal.aborted) return;
    const complete = new Promise((resolve) => {
      finishDialogue = resolve;
    });
    await advanceDialogue();
    if (signal.aborted) return;
    await complete;
    if (!signal.aborted) await leaveOffice();
  }
  async function playOffice(name) {
    playback = new AbortController();
    const { signal } = playback;
    playerName = name || "\u5C0F\u9EDB";
    nextBeat = 0;
    dialogue.hidden = true;
    setPlaybackMode("normal");
    placePlayer(doorway, doorwayHeight);
    const skipped = new Promise((resolve) => {
      signal.addEventListener("abort", () => {
        finishDialogue?.();
        resolve();
      }, { once: true });
    });
    try {
      await Promise.race([runOffice(signal), skipped]);
    } finally {
      stopOfficeVoice();
      journalFlight?.cancel();
      journalFlight = void 0;
      clearTimeout(autoAdvance);
      dialogue.hidden = true;
      for (const bubble of Object.values(reactionBubbles)) bubble.hidden = true;
      finishDialogue = void 0;
      playback = void 0;
    }
  }

  // game/dorm/dorm.js
  var dorm = document.querySelector("#dorm-scene");
  var choices = [...dorm.querySelectorAll("[data-dorm]")];
  var preview = dorm.querySelector("#dorm-preview-art");
  var status = dorm.querySelector("#dorm-preview-status");
  var moveIn = dorm.querySelector("#dorm-move-in");
  var residence = document.querySelector("#residence-scene");
  var residenceArt = residence.querySelector("#residence-art");
  var artworks = /* @__PURE__ */ new Map();
  function loadDorm(area) {
    if (!artworks.has(area)) {
      const image = new Image();
      image.src = "assets/dorms/" + area + ".webp";
      artworks.set(area, image.decode().then(() => image).catch((error) => {
        artworks.delete(area);
        throw error;
      }));
    }
    return artworks.get(area);
  }
  function preloadDorms() {
    for (const choice of choices) loadDorm(choice.dataset.dorm).catch(() => {
    });
  }
  var selected;
  var selectionVersion = 0;
  var residenceName;
  function placeNameplate(art3, area) {
    art3.parentElement.dataset.area = area;
    const plate = art3.parentElement.querySelector(".dorm-nameplate");
    plate.textContent = residenceName;
    plate.style.setProperty("--name-length", Array.from(residenceName).length);
  }
  async function selectDorm(choice) {
    const version = ++selectionVersion;
    selected = choice;
    for (const option of choices) option.setAttribute("aria-pressed", String(option === choice));
    moveIn.disabled = true;
    status.textContent = "";
    try {
      const art3 = await loadDorm(choice.dataset.dorm);
      if (version !== selectionVersion) return;
      preview.src = art3.src;
      preview.alt = choice.textContent + "\u5BBF\u820D\u9884\u89C8 \xB7 " + residenceName;
      placeNameplate(preview, choice.dataset.dorm);
      preview.parentElement.hidden = false;
      moveIn.disabled = false;
    } catch {
      if (version === selectionVersion) status.textContent = "\u5BBF\u820D\u56FE\u7247\u6682\u4E0D\u53EF\u7528";
    }
  }
  for (const choice of choices) {
    choice.addEventListener("click", () => selectDorm(choice));
  }
  function prepareDorm(name, nickname) {
    residenceName = nickname || (name || "\u5C0F\u9EDB") + "\u7684\u5BBF\u820D";
    return selectDorm(choices[0]);
  }
  function bindDormMoveIn(showScene2) {
    moveIn.addEventListener("click", async () => {
      if (moveIn.disabled || !selected) return;
      moveIn.disabled = true;
      const area = selected.textContent;
      residence.setAttribute("aria-label", area + " \xB7 " + residenceName);
      residence.dataset.location = area;
      residenceArt.alt = area + "\u5BBF\u820D\u8857\u666F";
      residenceArt.src = preview.src;
      placeNameplate(residenceArt, selected.dataset.dorm);
      try {
        await showScene2(residence, residence, () => residenceArt.decode());
      } catch {
        status.textContent = "\u5BBF\u820D\u56FE\u7247\u6682\u4E0D\u53EF\u7528\uFF0C\u8BF7\u91CD\u8BD5";
      } finally {
        moveIn.disabled = false;
      }
    });
  }

  // game/hud/map-plaques.js
  var titleBounds = {
    "hong-kong": [7, 7, 244, 94],
    "new-territories-east": [6, 5, 237, 81],
    "new-territories-west": [6, 5, 237, 82],
    "lantau-and-outlying-islands": [6, 5, 272, 78],
    "hong-kong-island": [7, 5, 251, 82],
    "kowloon": [7, 6, 253, 87]
  };
  var plaqueScale = 0.74;
  var pixelRatio = 2;
  function fillSurroundingArt(context8, x, y, width, height, isOverview) {
    const right = x + width;
    const bottom = y + height;
    const source = context8.getImageData(0, 0, right + 300, bottom + 45);
    const fill = context8.createImageData(width, height);
    const blue = (index) => source.data[index] < 36 && source.data[index + 1] > 103 && source.data[index + 2] > 164 && source.data[index + 2] > source.data[index] + 58 && source.data[index + 2] > source.data[index + 1] + 18;
    const palette = [];
    for (let row = 0; row < height; row += 8) {
      const samples = [[], [], []];
      for (let dy = -12; dy <= 12; dy += 4) {
        const sourceY = Math.max(10, y + row + dy);
        for (let col = right + 30; col < source.width; col += 4) {
          const index = (sourceY * source.width + col) * 4;
          if (blue(index)) {
            for (let channel = 0; channel < 3; channel++) samples[channel].push(source.data[index + channel]);
          }
        }
      }
      palette.push(samples.map((values, channel) => {
        values.sort((a, b) => a - b);
        return values[Math.floor(values.length / 2)] ?? [3, 131, 202][channel];
      }));
    }
    for (let row = 0; row < height; row++) {
      const sourceY = y + row;
      const rowIndex = Math.floor(row / 8);
      const current = palette[rowIndex];
      const next = palette[rowIndex + 1] ?? current;
      for (let col = 0; col < width; col++) {
        const grain = 2 * Math.sin(col * 0.062 + row * 0.16) + 1.5 * Math.sin(col * 0.28 - row * 0.34);
        const fromRight = width - col;
        const fromBottom = height - row;
        const edge = fromBottom < fromRight ? ((bottom + 2) * source.width + x + col) * 4 : (sourceY * source.width + right + 2) * 4;
        const edgeWidth = isOverview ? 52 : 23;
        const blend = blue(edge) ? Math.max(0, 1 - Math.min(fromBottom, fromRight) / edgeWidth) * 0.93 : 0;
        const water2 = ((206 + row % 25) * source.width + 177 + col % 62) * 4;
        const texture = isOverview && blue(water2) ? 0.62 : 0;
        const dest = (row * width + col) * 4;
        for (let channel = 0; channel < 3; channel++) {
          const background = current[channel] + (next[channel] - current[channel]) * (row % 8 / 8) + grain;
          const scenery = background * (1 - texture) + (source.data[water2 + channel] ?? background) * texture;
          fill.data[dest + channel] = scenery * (1 - blend) + source.data[edge + channel] * blend;
        }
        fill.data[dest + 3] = 255;
      }
    }
    context8.putImageData(fill, x, y);
  }
  function paintPlaque(context8, image, bounds, imageScaleX, imageScaleY, isOverview) {
    const [left, top, right, bottom] = bounds.map((value) => value * pixelRatio);
    const width = right - left;
    const height = bottom - top;
    fillSurroundingArt(context8, left, top, width + 5, height + 3, isOverview);
    context8.save();
    context8.drawImage(
      image,
      left * imageScaleX,
      top * imageScaleY,
      width * imageScaleX,
      height * imageScaleY,
      left,
      top,
      width * plaqueScale,
      height * plaqueScale
    );
    context8.restore();
  }
  function redrawTitlePlaque(context8, canvas6, image, map2) {
    const [left, top, right, bottom] = titleBounds[map2].map((value) => value * pixelRatio);
    context8.drawImage(image, 0, 0, canvas6.width, canvas6.height);
    paintPlaque(
      context8,
      image,
      titleBounds[map2],
      image.naturalWidth / canvas6.width,
      image.naturalHeight / canvas6.height,
      map2 === "hong-kong"
    );
    context8.clearRect(0, 0, canvas6.width, top);
    context8.clearRect(0, top, left, bottom + 3 - top);
    context8.clearRect(right + 5, top, canvas6.width - right - 5, bottom + 3 - top);
    context8.clearRect(0, bottom + 3, canvas6.width, canvas6.height - bottom - 3);
  }
  function drawMapPlaques(canvas6, image, map2) {
    const context8 = canvas6.getContext("2d", { willReadFrequently: true });
    if (!context8) return;
    context8.clearRect(0, 0, canvas6.width, canvas6.height);
    try {
      redrawTitlePlaque(context8, canvas6, image, map2);
    } catch {
      context8.clearRect(0, 0, canvas6.width, canvas6.height);
    }
    canvas6.hidden = false;
  }

  // game/hud/journal.js
  var journal = document.querySelector("#journal");
  var landmarkVideo2 = document.querySelector("#landmark-video");
  var book = journal.querySelector(".journal-book");
  var toggle = document.querySelector("#hud-journal-button");
  var close = journal.querySelector(".journal-close");
  var tabs = [...journal.querySelectorAll("[data-journal-tab]")];
  var status2 = journal.querySelector(".journal-status");
  var map = journal.querySelector("#journal-map-page");
  var overview = map.querySelector("#journal-overview");
  var overviewImage = overview.querySelector(".map-base");
  var overviewCanvas = overview.querySelector("canvas");
  var region = map.querySelector("#journal-region");
  var regionImage = region.querySelector(".map-base");
  var regionLocked = region.querySelector(".map-locked");
  var regionCanvas = region.querySelector("canvas");
  var regionBack = region.querySelector(".map-back-button");
  var tsimShaTsui = region.querySelector("#enter-tsim-sha-tsui");
  var tasks = journal.querySelector("#journal-tasks-page");
  var questPlaceholder = tasks.querySelector(".journal-quest-placeholder");
  var taskList = tasks.querySelector(".journal-task-list");
  var taskDetail = tasks.querySelector(".journal-task-detail");
  var displayedQuest;
  var backpack = document.querySelector("#backpack");
  var backpackToggle = document.querySelector("#hud-bag-button");
  var octopus = backpack.querySelector("#backpack-octopus");
  var tip = backpack.querySelector("#backpack-tip");
  var itemInfo = {
    receipt: "\u6A21\u7CCA\u7684\u5C0F\u7968.....\u6765\u81EA\u7F8E\u5473\u7684\u7EA2\u8336\u9910\u5385...",
    photo: "....\u795E\u79D8\u7684\u7167\u7247"
  };
  var itemSlots = Object.fromEntries([...backpack.querySelectorAll("[data-pickup]")].map((button) => [button.dataset.pickup, button]));
  var collected = /* @__PURE__ */ new Set();
  var tipOwner;
  function receiveBackpackItem(id) {
    const button = itemSlots[id];
    if (!button || collected.has(id)) return;
    collected.add(id);
    const player2 = document.querySelector("#roomPlayer");
    const stage = document.querySelector("#adventureViewport").getBoundingClientRect();
    const character2 = player2?.getBoundingClientRect() ?? {
      right: stage.left + stage.width * 0.51,
      top: stage.top + stage.height * 0.43,
      width: Math.min(95, stage.width * 0.11)
    };
    flyInventoryItem(button.querySelector("img").src, character2, backpackToggle, () => {
      button.hidden = false;
    }, "office-journal-flight l4-pickup-flight");
  }
  function renderTasks(preferredId) {
    const records2 = listTasks();
    const selected2 = records2.find((task) => task.id === preferredId) ?? preferredTask();
    displayedQuest = selected2?.id;
    questPlaceholder.hidden = Boolean(selected2);
    taskList.hidden = !selected2;
    taskDetail.hidden = !selected2;
    if (!selected2) return;
    const buttons = records2.map((task) => {
      const def2 = taskDefinitions[task.id];
      const button = document.createElement("button");
      button.type = "button";
      button.className = "journal-task-item";
      button.dataset.quest = task.id;
      button.toggleAttribute("data-complete", Boolean(task.completedAt));
      button.setAttribute("aria-pressed", String(task === selected2));
      const check = document.createElement("span");
      check.className = "journal-task-check";
      check.setAttribute("aria-label", task.completedAt ? "\u5DF2\u5B8C\u6210" : "\u672A\u5B8C\u6210");
      check.textContent = task.completedAt ? "\u2713" : "";
      const icon = document.createElement("img");
      icon.src = "assets/ui/quest-icon-" + task.id + ".webp";
      icon.alt = "";
      const title5 = document.createElement("span");
      title5.textContent = def2.name;
      const arrow = document.createElement("span");
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "\u203A";
      button.append(check, icon, title5, arrow);
      return button;
    });
    taskList.replaceChildren(...buttons);
    const def = taskDefinitions[selected2.id];
    const heading = taskDetail.querySelector(".journal-task-heading");
    heading.querySelector("img").src = "assets/ui/quest-icon-" + selected2.id + ".webp";
    heading.querySelector("h3").textContent = def.name;
    heading.querySelector("span").textContent = selected2.completedAt ? "\u5DF2\u5B8C\u6210" : "\u5F53\u524D\u4EFB\u52A1";
    taskDetail.querySelector(".journal-task-category").textContent = def.category + "\u7EBF\u4EFB\u52A1";
    taskDetail.querySelector(".journal-task-description").textContent = def.description;
    taskDetail.querySelector("ul").replaceChildren(...def.goals.map((goal, index) => {
      const item = document.createElement("li");
      item.textContent = (selected2.goals?.[index] ? "\u2611 " : "\u2610 ") + goal;
      return item;
    }));
    taskDetail.querySelector(".journal-task-reward").textContent = `${def.category} XP +${def.xp}`;
  }
  taskList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-quest]");
    if (!button) return;
    rememberTask(button.dataset.quest);
    const scrollTop = taskList.scrollTop;
    renderTasks(button.dataset.quest);
    taskList.scrollTop = scrollTop;
    taskList.querySelector("[aria-pressed='true']")?.focus({ preventScroll: true });
  });
  var unavailablePlaques = [
    ["\u6DF1\u6C34\u57D7", 107.3, 119.8, 202.1, 155.7],
    ["\u4E5D\u9F99\u5858", 360, 60.9, 454.2, 97.4],
    ["\u9EC4\u5927\u4ED9", 636.8, 72.3, 729.7, 107.4],
    ["\u65FA\u89D2", 335.2, 179.4, 409.9, 215.2],
    ["\u4E5D\u9F99\u57CE", 522.2, 200.2, 614.4, 236],
    ["\u6CB9\u9EBB\u5730", 181.7, 227.6, 267.8, 262.8],
    ["\u89C2\u5858", 720.6, 247, 796, 282.9],
    ["\u4F50\u6566", 127.4, 295.2, 196.7, 331.1]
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
      lockedNotice = setTimeout(() => {
        regionLocked.hidden = true;
      }, 2100);
    });
    region.insertBefore(button, regionBack);
    return button;
  });
  var lockedNotice;
  var reducedMotion2 = matchMedia("(prefers-reduced-motion: reduce)");
  var activeRegion;
  var mapRequest = 0;
  var overviewReady;
  var onIntroDismiss;
  function selectPage(page, taskId = displayedQuest) {
    if (page === "tasks") renderTasks(taskId);
    book.dataset.page = page;
    map.hidden = page !== "map";
    tasks.hidden = page !== "tasks";
    status2.textContent = "";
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
        status2.textContent = tab.getAttribute("aria-label") + "\u5C1A\u672A\u5F00\u653E";
      }
    });
  }
  function resetMap() {
    mapRequest++;
    overview.hidden = false;
    region.hidden = true;
  }
  function closeJournal(restoreFocus = false) {
    if (!journal.open) return;
    const onDismiss = onIntroDismiss;
    onIntroDismiss = void 0;
    resetMap();
    journal.close();
    toggle.setAttribute("aria-expanded", "false");
    if (restoreFocus) {
      if (onDismiss) onDismiss();
      else toggle.focus({ preventScroll: true });
    }
  }
  function setJournalScene(scene4) {
    if (scene4.id === "dorm-scene") prepareJournalArtwork();
    if (scene4.hasAttribute("data-journal") || scene4.id === "office-scene") scene4.append(journal);
  }
  function setJournalRoom(inRoom, roomParent = document.body) {
    closeJournal();
    journal.classList.toggle("room-journal", inRoom);
    const parent = inRoom ? roomParent : document.querySelector("#tsim-sha-tsui-scene");
    parent.append(journal);
  }
  function bindStreetEntry(enterStreet) {
    tsimShaTsui.addEventListener("click", enterStreet);
  }
  function prepareJournalArtwork() {
    if (!overviewReady) {
      overviewImage.loading = "eager";
      const bookArt = ["journal-map-reference.webp", "journal-task-reference.webp?v=2"].map((file) => {
        const image = new Image();
        image.src = "assets/ui/" + file;
        return image.decode();
      });
      overviewReady = Promise.all([
        ...bookArt,
        overviewImage.decode().then(() => drawMapPlaques(overviewCanvas, overviewImage, "hong-kong"))
      ]).catch(() => {
        overviewReady = void 0;
      });
    }
    return overviewReady;
  }
  async function openJournal(page = "tasks", fromBackpack = false, onDismiss, taskId) {
    const originalParent = journal.parentElement;
    await prepareJournalArtwork();
    if (journal.parentElement !== originalParent || originalParent.hidden || backpack.open || (fromBackpack ? backpackToggle.disabled : toggle.hidden)) return;
    displayedQuest = taskId ?? preferredTask()?.id;
    selectPage(page, displayedQuest);
    onIntroDismiss = onDismiss;
    if (journal.open) return true;
    resetMap();
    journal.show();
    toggle.setAttribute("aria-expanded", "true");
    if (page === "tasks") taskList.querySelector("[aria-pressed='true']")?.scrollIntoView({ block: "nearest" });
    const focusTarget = onDismiss ? close : tabs.find((tab) => tab.dataset.journalTab === page);
    focusTarget?.focus({ preventScroll: true });
    return true;
  }
  toggle.addEventListener("click", () => {
    if (journal.open) closeJournal(true);
    else openJournal();
  });
  close.addEventListener("click", () => closeJournal(true));
  document.addEventListener("click", (event) => {
    if (journal.open && !book.contains(event.target) && !toggle.contains(event.target) && !backpack.contains(event.target)) {
      if (onIntroDismiss) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
      closeJournal(true);
    }
  }, { capture: true });
  async function fade(panel) {
    if (reducedMotion2.matches) return;
    const animation = panel.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 150,
      fill: "forwards",
      easing: "ease-out"
    });
    await animation.finished.catch(() => {
    });
    animation.cancel();
  }
  async function returnToOverview() {
    const request2 = ++mapRequest;
    await fade(region);
    if (request2 !== mapRequest) return;
    resetMap();
    activeRegion?.focus({ preventScroll: true });
  }
  for (const button of overview.querySelectorAll("[data-region]")) {
    button.addEventListener("click", async () => {
      const request2 = ++mapRequest;
      const regionKey = button.dataset.region;
      const developed = regionKey === "kowloon";
      regionImage.alt = button.getAttribute("aria-label") + "\u5730\u56FE";
      regionImage.src = "assets/maps/" + regionKey + ".png";
      try {
        await regionImage.decode();
      } catch {
        if (request2 === mapRequest) status2.textContent = "\u5730\u533A\u5730\u56FE\u6682\u4E0D\u53EF\u7528";
        return;
      }
      if (request2 !== mapRequest) return;
      try {
        drawMapPlaques(regionCanvas, regionImage, regionKey);
      } catch {
        regionCanvas.getContext("2d").clearRect(0, 0, regionCanvas.width, regionCanvas.height);
      }
      await fade(overview);
      if (request2 !== mapRequest) return;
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
  document.addEventListener("keydown", (event) => {
    if (event.key === "Tab" && !event.shiftKey && !event.altKey && !event.metaKey && !backpack.open && !event.ctrlKey && !event.repeat && !toggle.hidden && !journal.open && !landmarkVideo2.open) {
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
    tipOwner = visible ? button : void 0;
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
  function closeBackpack() {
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
  backpack.addEventListener("click", (event) => {
    if (event.target !== backpack) return;
    const bounds = backpack.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeBackpack();
  });
  octopus.addEventListener("click", () => showBackpackTip(octopus, "\u4F7F\u7528\u5B66\u751F\u516B\u8FBE\u901A\u5750\u6E2F\u94C1\u6709\u4F18\u60E0\u54E6\uFF5E"));
  for (const [id, button] of Object.entries(itemSlots)) {
    button.addEventListener("click", () => showBackpackTip(button, itemInfo[id]));
  }
  backpack.querySelector("#backpack-journal").addEventListener("click", () => {
    closeBackpack();
    openJournal("tasks", true);
  });

  // game/core/footsteps.js
  var strikes = [
    [0, 0.12],
    [0.577, 0.15],
    [1.107, 0.13],
    [1.604, 0.14],
    [2.159, 0.19],
    [2.737, 0.15],
    [3.25, 0.16]
  ];
  var recording;
  function createFootsteps(stride) {
    let distanceToStep = 0;
    let strikeIndex = 0;
    let request2 = 0;
    let activeSound;
    async function playStep() {
      const audio = enableGameAudio();
      if (!audio) return;
      const id = ++request2;
      recording ?? (recording = fetch("assets/audio/footsteps-wood.mp3").then((response) => response.ok ? response.arrayBuffer() : void 0).then((data) => data && audio.decodeAudioData(data)).catch(() => void 0));
      const buffer = await recording;
      if (!buffer || id !== request2 || audio.state !== "running") return;
      const [offset, length] = strikes[strikeIndex];
      strikeIndex = (strikeIndex + 1) % strikes.length;
      const source = audio.createBufferSource();
      const gain = audio.createGain();
      source.buffer = buffer;
      gain.gain.value = 0.34;
      source.connect(gain).connect(audio.destination);
      activeSound?.stop();
      activeSound = source;
      source.addEventListener("ended", () => {
        source.disconnect();
        gain.disconnect();
        if (activeSound === source) activeSound = void 0;
      }, { once: true });
      source.start(0, offset, length);
    }
    return (distance2) => {
      if (distance2 <= 0) {
        if (distanceToStep || activeSound) {
          request2++;
          distanceToStep = 0;
          activeSound?.stop();
          activeSound = void 0;
        }
        return;
      }
      distanceToStep -= distance2;
      if (distanceToStep > 0) return;
      distanceToStep = stride - -distanceToStep % stride;
      playStep();
    };
  }
  window.RoomEngine?.setFootsteps(createFootsteps(55));

  // game/levels/tsim-sha-tsui/level-config.js
  var panoramaFile = "tsim-l3-panorama-4403.png";
  var playerFeet = 750;
  var wakeBottoms = [494, 489, 489, 491, 495, 492, 486, 491];
  var balloonWorldPosition = 0.679;
  var stationEntrancePosition = 0.027;
  var highlightedPlaques = [
    [1335, 659, 1481, 697],
    // 重庆大厦
    [1728, 658, 1844, 733],
    // 红茶餐厅
    [2595, 661, 2716, 731]
    // 海港城
  ];
  var artWidth = 4403;
  var artHeight = 934;
  var layerHeight = 819;
  var fleet = [
    { points: [[719, 449], [726, 423], [745, 415], [758, 426], [770, 404], [778, 390], [791, 400], [802, 431], [812, 415], [828, 422], [836, 449], [829, 468], [812, 478], [747, 478], [728, 469]], waterX: 245, speed: 9 },
    { points: [[1152, 444], [1171, 434], [1185, 421], [1211, 421], [1222, 428], [1267, 433], [1298, 441], [1294, 453], [1275, 461], [1172, 461]], waterX: 245, speed: 10 },
    { points: [[1587, 443], [1600, 431], [1608, 412], [1622, 409], [1639, 396], [1676, 397], [1698, 410], [1745, 414], [1758, 430], [1771, 438], [1768, 452], [1751, 466], [1604, 466]], waterX: 245, speed: 7 },
    { points: [[1958, 445], [1976, 438], [1991, 423], [2011, 422], [2017, 413], [2047, 412], [2063, 421], [2080, 425], [2102, 443], [2098, 456], [2086, 466], [1979, 466]], waterX: 245, speed: 13 },
    { points: [[2374, 461], [2389, 444], [2410, 381], [2419, 381], [2447, 446], [2456, 465], [2450, 475], [2390, 477]], waterX: 245, speed: 6 },
    { points: [[2655, 438], [2680, 432], [2690, 411], [2699, 408], [2709, 421], [2816, 421], [2827, 412], [2851, 412], [2870, 423], [2877, 441], [2893, 446], [2886, 460], [2870, 470], [2686, 470]], waterX: 245, speed: 8 },
    { points: [[2936, 458], [2947, 453], [2965, 444], [2980, 444], [2999, 453], [2996, 465], [2946, 469]], waterX: 245, speed: 11 },
    { points: [[3328, 449], [3345, 437], [3355, 424], [3376, 422], [3389, 428], [3424, 435], [3449, 443], [3447, 456], [3431, 469], [3343, 469]], waterX: 245, speed: 9 }
  ];
  var walkers = [
    { name: "hat", frames: 5, left: 26, right: 102, x: 1050, feet: 731, speed: 43, artDirection: 1, bubble: "\u2665" },
    { name: "executive", frames: 5, left: 21, right: 106, x: 555, feet: 764, speed: 55, artDirection: 1, bubble: "?" },
    { name: "lawyer", frames: 5, left: 21, right: 106, x: 2034, feet: 737, speed: 49, artDirection: 1, bubble: "\u{1F4A4}" },
    { name: "shopper", frames: 3, left: 9, right: 118, x: 1535, feet: 767, speed: -33, artDirection: -1, bubble: "\u{1F4A6}" },
    { name: "grandfather", frames: 3, left: 18, right: 109, x: 2895, feet: 745, speed: -29, artDirection: -1, bubble: "!" }
  ];
  var videoLandmarks = [
    { label: "\u4E5D\u9F99\u516C\u56ED", bounds: [269, 585, 705, 804], returnAt: 470, file: "kowloon-park.mp4" },
    { label: "\u661F\u5149\u5927\u9053", bounds: [3590, 593, 4159, 810], returnAt: 3980, file: "avenue-of-stars.mp4" }
  ];

  // game/levels/tsim-sha-tsui/street-motion.js
  var reducedMotion3 = matchMedia("(prefers-reduced-motion: reduce)");
  function loadStreetArt(file) {
    const image = new Image();
    image.src = "assets/levels/tsim-sha-tsui/" + file;
    return image.decode().then(() => image);
  }
  function wrap(value, length) {
    return (value % length + length) % length;
  }
  function layer(width, height) {
    const canvas6 = document.createElement("canvas");
    canvas6.width = width;
    canvas6.height = height;
    return canvas6;
  }
  function trace(context8, points, scale, x = 0, y = 0) {
    context8.beginPath();
    for (const [px, py] of points) context8.lineTo(px * scale - x, py * scale - y);
    context8.closePath();
  }
  function extractBoat(base, source, boat, scale, wakeBottom) {
    const minX = Math.floor(Math.min(...boat.points.map((point) => point[0])) * scale);
    const minY = Math.floor(Math.min(...boat.points.map((point) => point[1])) * scale);
    const width = Math.ceil(Math.max(...boat.points.map((point) => point[0])) * scale) - minX;
    const height = Math.ceil(Math.max(...boat.points.map((point) => point[1])) * scale) - minY;
    const sprite3 = layer(width, height);
    const context8 = sprite3.getContext("2d");
    trace(context8, boat.points, scale, minX, minY);
    context8.clip();
    context8.drawImage(source, -minX, -minY);
    base.save();
    trace(base, boat.points, scale);
    base.clip();
    const waterX = Math.min(source.width - width, Math.round(boat.waterX * scale));
    base.drawImage(source, waterX, minY, width, height, minX, minY, width, height);
    base.restore();
    const left = Math.max(0, minX - Math.round(19 * scale));
    const right = Math.min(source.width, minX + width + Math.round(21 * scale));
    const top = Math.max(minY, Math.round(408 * scale));
    const bottom = Math.round(wakeBottom * scale);
    const patch = base.getImageData(left, top, right - left, bottom - top);
    const donorWidth = Math.round(75 * scale);
    const donor = base.getImageData(Math.round(503 * scale), top, donorWidth, patch.height).data;
    for (let y = 0; y < patch.height; y++) {
      for (let x = 0; x < patch.width; x++) {
        const edge = Math.min(x, patch.width - 1 - x, y, patch.height - 1 - y);
        const alpha = Math.max(0, Math.min(1, edge / 6));
        const phase = (x + Math.floor(minX / 3)) % (2 * donorWidth);
        const sampleX = phase < donorWidth ? phase : 2 * donorWidth - phase - 1;
        const target2 = (y * patch.width + x) * 4;
        const sample = (y * donorWidth + sampleX) * 4;
        for (let channel = 0; channel < 3; channel++) {
          patch.data[target2 + channel] += (donor[sample + channel] - patch.data[target2 + channel]) * alpha;
        }
      }
    }
    base.putImageData(patch, left, top);
    return { sprite: sprite3, x: minX, y: minY, speed: boat.speed };
  }
  var foregroundOutlines = [
    [[1334, 505], [1341, 486], [1347, 479], [1364, 482], [1387, 486], [1387, 462], [1398, 460], [1401, 443], [1407, 443], [1409, 460], [1435, 460], [1435, 484], [1476, 492], [1479, 505], [1479, 535], [1334, 535]],
    [[3032, 535], [3037, 510], [3048, 485], [3058, 465], [3058, 422], [3063, 418], [3065, 466], [3075, 486], [3087, 510], [3091, 535]],
    [[3179, 535], [3179, 478], [3184, 473], [3187, 420], [3192, 416], [3193, 475], [3207, 474], [3219, 458], [3223, 450], [3228, 458], [3242, 474], [3247, 474], [3248, 414], [3253, 414], [3255, 475], [3261, 478], [3260, 535]],
    [[4190, 535], [4190, 485], [4202, 471], [4216, 470], [4228, 445], [4237, 440], [4244, 412], [4250, 411], [4254, 440], [4266, 447], [4264, 470], [4278, 470], [4278, 449], [4285, 436], [4301, 434], [4304, 425], [4309, 425], [4311, 434], [4323, 436], [4328, 448], [4328, 471], [4336, 471], [4336, 444], [4344, 434], [4357, 434], [4359, 424], [4365, 424], [4368, 434], [4382, 436], [4386, 449], [4386, 472], [4390, 482], [4390, 535]]
  ];
  function prepareLayers(scenery) {
    const scale = layerHeight / artHeight;
    const width = Math.round(artWidth * scale);
    const source = layer(width, layerHeight);
    const sourceContext = source.getContext("2d", { willReadFrequently: true });
    sourceContext.drawImage(scenery, 0, 0, width, layerHeight);
    const base = layer(width, layerHeight);
    const baseContext = base.getContext("2d");
    baseContext.drawImage(source, 0, 0);
    const pixels = sourceContext.getImageData(0, 0, width, layerHeight).data;
    const skyHeight = Math.round(313 * scale);
    const clouds2 = layer(width, skyHeight);
    const cloudContext = clouds2.getContext("2d");
    const cloudPixels = cloudContext.createImageData(width, skyHeight);
    const sky = baseContext.getImageData(0, 0, width, skyHeight);
    for (let y = 0; y < skyHeight; y++) {
      const row = y * width * 4;
      const clearSamples = [];
      for (let x = 0; x < width; x += 8) {
        const i = row + x * 4;
        const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
        if (r < 116 && g > 125 && b > 213 && b - r > 115) clearSamples.push(i);
      }
      if (!clearSamples.length) continue;
      for (let x = 0, sample = 0; x < width; x++) {
        const i = row + x * 4;
        const towerX = x / scale;
        if (towerX > 2120 && towerX < 2190 && y / scale > 125) continue;
        const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
        if (r < 78 || g < 140 || b < 190) continue;
        while (sample + 1 < clearSamples.length && clearSamples[sample + 1] <= i) sample++;
        const left = clearSamples[sample];
        const right = clearSamples[sample + 1] ?? left;
        const blend = right === left ? 0 : Math.max(0, Math.min(1, (i - left) / (right - left)));
        const clear = [0, 1, 2].map((channel) => pixels[left + channel] + (pixels[right + channel] - pixels[left + channel]) * blend);
        const excess = r - clear[0];
        if (excess < 8 || b - r > 132) continue;
        const alpha = Math.min(1, (excess - 4) / 93);
        for (let channel = 0; channel < 3; channel++) {
          sky.data[i + channel] = clear[channel];
          cloudPixels.data[i + channel] = clear[channel] + (pixels[i + channel] - clear[channel]) / alpha;
        }
        cloudPixels.data[i + 3] = Math.round(alpha * 255);
      }
    }
    baseContext.putImageData(sky, 0, 0);
    cloudContext.putImageData(cloudPixels, 0, 0);
    const boats = fleet.map((boat, index) => extractBoat(baseContext, source, boat, scale, wakeBottoms[index]));
    const boatWater = new Path2D();
    boatWater.rect(0, 0, width, layerHeight);
    for (const points of foregroundOutlines) {
      points.forEach(([x, y], index) => {
        if (index === 0) boatWater.moveTo(x * scale, y * scale);
        else boatWater.lineTo(x * scale, y * scale);
      });
      boatWater.closePath();
    }
    const water2 = baseContext.getImageData(0, 0, width, layerHeight).data;
    const ripples = [];
    const isWater = (x, y) => {
      const i = (y * width + x) * 4;
      return water2[i] < 125 && water2[i + 2] > 170 && water2[i + 2] - water2[i + 1] > 22;
    };
    for (let y = Math.round(410 * scale); y < 584 * scale; y += 6) {
      for (let x = 12 + y % 17; x < width - 20; x += 22) {
        if ([x - 3, x + 4, x + 12].every((px) => isWater(px, y) && isWater(px, y + 2))) {
          ripples.push({ x, y, phase: (x + y * 1.9) * 0.14, width: 5 + (x + y) % 8 });
        }
      }
    }
    const foliage = [];
    const tileWidth = 40;
    const tileHeight = 26;
    for (let top = Math.round(476 * scale); top < layerHeight - 8; top += tileHeight) {
      for (let left = 0; left < width; left += tileWidth) {
        const w = Math.min(tileWidth, width - left);
        const h = Math.min(tileHeight, layerHeight - top);
        const art3 = sourceContext.getImageData(left, top, w, h);
        let count = 0;
        for (let i = 0; i < art3.data.length; i += 4) {
          const [r, g, b] = [art3.data[i], art3.data[i + 1], art3.data[i + 2]];
          const green = g > 65 && g > r * 1.15 && g > b * 1.42;
          const petal = top > layerHeight * 0.88 && r > 155 && g < r * 0.7 && b > g * 1.06;
          art3.data[i + 3] = green || petal ? 240 : 0;
          if (art3.data[i + 3]) count++;
        }
        if (count < 36) continue;
        const sprite3 = layer(w, h);
        sprite3.getContext("2d").putImageData(art3, 0, 0);
        foliage.push({ sprite: sprite3, x: left, y: top, phase: left * 0.025 + top * 0.045 });
      }
    }
    return { scenery, still: source, base, clouds: clouds2, boatWater, boats, ripples, foliage };
  }
  function prepareStaticOnly(scenery) {
    return { scenery, still: scenery, base: scenery, clouds: null, boats: [], ripples: [], foliage: [], flat: true };
  }
  var loaded;
  function prepareStreetMotion() {
    loaded ?? (loaded = loadStreetArt(panoramaFile).then((scenery) => {
      try {
        return prepareLayers(scenery);
      } catch (error) {
        console.warn("\u8857\u666F\u50CF\u7D20\u52A8\u753B\u4E0D\u53EF\u7528\uFF0C\u672C\u9875\u6539\u7528\u9759\u6001\u5168\u666F\u56FE\uFF1A", error && error.message);
        return prepareStaticOnly(scenery);
      }
    }).catch((error) => {
      loaded = void 0;
      throw error;
    }));
    return loaded;
  }
  function drawWrapped(context8, viewportWidth, worldWidth, image, x, y, width, height) {
    for (let left = wrap(x, worldWidth) - worldWidth; left < viewportWidth; left += worldWidth) {
      if (left + width > 0) context8.drawImage(image, Math.round(left), y, width, height);
    }
  }
  function drawStreetMotion(context8, canvas6, motion2, camera, worldWidth, elapsed) {
    const { still, base, clouds: clouds2, boatWater, boats = [], ripples = [], foliage = [], flat } = motion2;
    const scale = canvas6.height / base.height;
    const time = elapsed / 1e3;
    drawWrapped(
      context8,
      canvas6.width,
      worldWidth,
      reducedMotion3.matches || flat ? still : base,
      -camera,
      0,
      worldWidth,
      canvas6.height
    );
    if (reducedMotion3.matches) return;
    drawFountain(context8, canvas6, camera, worldWidth, time);
    if (flat || !clouds2) return;
    drawWrapped(
      context8,
      canvas6.width,
      worldWidth,
      clouds2,
      time * 5 - camera,
      0,
      worldWidth,
      Math.round(clouds2.height * scale)
    );
    for (const { x, y, phase, width } of ripples) {
      const wobble = Math.sin(time * 1.6 + phase);
      const point = wrap(x * scale - camera + 3 * wobble, worldWidth);
      context8.globalAlpha = 0.09 + 0.13 * (1 + Math.sin(time * 2.3 + phase));
      context8.fillStyle = wobble > 0 ? "#e6f7ff" : "#126db9";
      for (let left = point - worldWidth; left < canvas6.width; left += worldWidth) {
        if (left + width <= 0) continue;
        const height = Math.round(y * scale);
        const displacement = Math.round(wobble * 2);
        if (displacement) {
          context8.drawImage(
            base,
            x + displacement,
            y,
            width,
            1,
            Math.round(left),
            height,
            Math.round(width * scale),
            1
          );
        }
        context8.fillRect(Math.round(left), Math.round(height + wobble), width, 1);
      }
    }
    context8.globalAlpha = 1;
    for (let left = wrap(-camera, worldWidth) - worldWidth; left < canvas6.width; left += worldWidth) {
      if (left + worldWidth <= 0) continue;
      context8.save();
      context8.translate(Math.round(left), 0);
      context8.scale(worldWidth / base.width, scale);
      context8.clip(boatWater, "evenodd");
      for (const { sprite: sprite3, x, y, speed } of boats) {
        drawWrapped(
          context8,
          base.width,
          base.width,
          sprite3,
          x - time * speed,
          Math.round(y + Math.sin(time * 1.2 + x) * 1.2),
          sprite3.width,
          sprite3.height
        );
      }
      context8.restore();
    }
    for (const { sprite: sprite3, x, y, phase } of foliage) {
      const sway = Math.round(Math.sin(time * 1.55 + phase) * 1.35);
      if (!sway) continue;
      drawWrapped(
        context8,
        canvas6.width,
        worldWidth,
        sprite3,
        x * scale - camera + sway,
        Math.round(y * scale),
        Math.round(sprite3.width * scale),
        Math.round(sprite3.height * scale)
      );
    }
  }
  function drawFountain(context8, canvas6, camera, worldWidth, time) {
    const size = canvas6.height / artHeight;
    const center = wrap(573 * size - camera, worldWidth);
    for (let x = center - worldWidth; x < canvas6.width + 105 * size; x += worldWidth) {
      if (x < -105 * size) continue;
      context8.save();
      context8.translate(x, 767 * size);
      context8.scale(size, size);
      for (let i = 0; i < 42; i++) {
        const t = (time * (i < 18 ? 0.96 : 0.81) + i * 0.149) % 1;
        const side = i % 2 ? 1 : -1;
        const central = i < 18;
        const reach = central ? 12 : 58 + 6 * (i % 6);
        const height = central ? 108 : 48 + 5 * (i % 4);
        const dx = side * reach * t;
        const dy = -4 * height * t * (1 - t);
        context8.globalAlpha = 0.22 + Math.sin(Math.PI * t) * 0.57;
        context8.fillStyle = i % 3 ? "#e6ffff" : "#77d8ff";
        context8.fillRect(Math.round(dx), Math.round(dy), central ? 3 : 2, central ? 5 : 3);
      }
      context8.restore();
    }
  }

  // game/levels/tsim-sha-tsui/street-pedestrians.js
  var reducedMotion4 = matchMedia("(prefers-reduced-motion: reduce)");
  var spriteTop = 7;
  var spriteHeight = 177;
  var hatDirection;
  function resetPedestrianRoutes() {
    hatDirection = Math.random() < 0.5 ? -1 : 1;
  }
  function restoreHatHair(sheet) {
    const sprite3 = document.createElement("canvas");
    sprite3.width = sheet.naturalWidth;
    sprite3.height = sheet.naturalHeight;
    const context8 = sprite3.getContext("2d");
    const offsets = [0, 1, 0, -2, -1];
    for (const [frame2, offset] of offsets.entries()) {
      context8.save();
      context8.translate(frame2 * 128 + offset, 0);
      context8.fillStyle = "#241a1b";
      context8.beginPath();
      context8.moveTo(33, 41);
      context8.lineTo(45, 36);
      context8.lineTo(63, 37);
      context8.lineTo(67, 43);
      context8.lineTo(61, 61);
      context8.lineTo(56, 67);
      context8.lineTo(54, 88);
      context8.lineTo(50, 100);
      context8.lineTo(38, 104);
      context8.lineTo(29, 101);
      context8.lineTo(29, 91);
      context8.lineTo(33, 76);
      context8.lineTo(35, 61);
      context8.lineTo(33, 53);
      context8.closePath();
      context8.fill();
      context8.restore();
    }
    context8.drawImage(sheet, 0, 0);
    return sprite3;
  }
  var art;
  function loadPedestrians() {
    art ?? (art = Promise.all(walkers.map((_, index) => {
      const image = new Image();
      image.src = "assets/levels/tsim-sha-tsui/tsim-crowd-" + index + ".webp";
      return image.decode().then(() => index === 0 ? restoreHatHair(image) : image);
    })).catch((error) => {
      art = void 0;
      throw error;
    }));
    return art;
  }
  function drawBubble(context8, x, y, character2) {
    context8.fillStyle = "#744628";
    context8.fillRect(x - 12, y - 9, 24, 18);
    context8.fillRect(x - 4, y + 9, 5, 4);
    context8.fillStyle = "#fff5dc";
    context8.fillRect(x - 10, y - 7, 20, 14);
    context8.fillRect(x - 3, y + 6, 3, 4);
    context8.fillStyle = character2 === "\u2665" ? "#d82438" : "#161013";
    context8.font = "bold 11px system-ui, sans-serif";
    context8.textAlign = "center";
    context8.textBaseline = "middle";
    context8.fillText(character2, x, y + 1);
  }
  function drawPedestrians(context8, canvas6, sheets, camera, length, time, inFront, playerHeight) {
    const seconds = reducedMotion4.matches ? 0 : time / 1e3;
    for (const [index, walker] of walkers.entries()) {
      if (walker.feet > playerFeet !== inFront) continue;
      const speed = walker.name === "hat" ? walker.speed * hatDirection : walker.speed;
      const x = Math.round(wrap(walker.x + speed * seconds - camera + 70, length) - 70);
      if (x > canvas6.width + 70) continue;
      const phase = Math.floor(seconds * (6 + Math.abs(speed) / 20) + index);
      const frame2 = phase % walker.frames;
      const height = playerHeight;
      const sourceWidth = walker.right - walker.left;
      const width = sourceWidth * height / spriteHeight;
      context8.save();
      context8.translate(x, walker.feet);
      context8.scale(Math.sign(speed) * walker.artDirection, 1);
      context8.drawImage(
        sheets[index],
        frame2 * 128 + walker.left,
        spriteTop,
        sourceWidth,
        spriteHeight,
        -width / 2,
        -height,
        width,
        height
      );
      context8.restore();
      if (!reducedMotion4.matches && (seconds + index * 3.7) % (19 + index * 1.7) > 17.5 + index * 1.7) {
        drawBubble(context8, x, walker.feet - height - 14, walker.bubble);
      }
    }
  }

  // game/levels/tsim-sha-tsui/street.js
  var scene = document.querySelector("#tsim-sha-tsui-scene");
  var canvas2 = scene.querySelector("canvas");
  var context4 = canvas2.getContext("2d");
  var balloon = scene.querySelector("#street-balloon");
  var streetNews = document.querySelector("#street-news");
  var newsSign = scene.querySelector("#street-news-sign");
  var newsSignArt = newsSign.querySelector("img");
  var newsTip = streetNews.querySelector(".street-news-tip");
  var landmarkVideo3 = document.querySelector("#landmark-video");
  var backpack2 = document.querySelector("#backpack");
  var journal2 = document.querySelector("#journal");
  var balloonHeart = balloon.querySelector(".street-balloon-heart");
  var walkKeys = /* @__PURE__ */ new Set(["KeyA", "KeyD"]);
  var playerScale = 0.22;
  var playerSpriteHeight = { male: 414, female: 406 };
  var walkSpeed = 166;
  var updateFootsteps = createFootsteps(66);
  var sprintMultiplier = 2;
  var sprintKeys = /* @__PURE__ */ new Set(["ShiftLeft", "ShiftRight"]);
  var curfewTime = 22 * 3600;
  var gameSecondsPerRealSecond = 70;
  var frameAnchors = {
    male: [
      [[222, 427], [225, 427], [222, 427], [225, 427]],
      [[221, 427], [221, 427], [222, 427], [222, 427]]
    ],
    female: [
      [[249, 424], [250, 424], [207, 424], [207, 424]],
      [[255, 427], [215, 427], [216, 427], [182, 426]]
    ]
  };
  var spriteLoads = /* @__PURE__ */ new Map();
  var streetMotion;
  var people;
  var returnToDorm;
  var heartTimeout;
  var streetWidth;
  var sprite2;
  var avatar;
  var request;
  var clockStart;
  var previousFrame;
  var sceneryStart;
  var distance;
  var target;
  var facing;
  var steps;
  var shownMinute;
  var held = /* @__PURE__ */ new Set();
  var streetLive = {
    active: false,
    distance: 0,
    streetWidth: 0,
    camera: 0,
    moving: false,
    facing: 1,
    time: initialGameTime,
    timeOffset: 0,
    day: 1,
    run: 0
  };
  function getSprite(gender) {
    if (!spriteLoads.has(gender)) {
      const image = new Image();
      image.src = "assets/levels/tsim-sha-tsui/street-walk-" + gender + ".png";
      spriteLoads.set(gender, image.decode().then(() => image).catch((error) => {
        spriteLoads.delete(gender);
        throw error;
      }));
    }
    return spriteLoads.get(gender);
  }
  async function prepareStreet(gender, signal) {
    const [sheet, motion2, pedestrians] = await Promise.all([getSprite(gender), prepareStreetMotion(), loadPedestrians(), newsSignArt.decode().catch(() => {
    })]);
    if (signal?.aborted) return;
    people = pedestrians;
    streetMotion = motion2;
    streetWidth = Math.round(motion2.scenery.naturalWidth * canvas2.height / motion2.scenery.naturalHeight);
    sprite2 = sheet;
    avatar = gender;
  }
  function drawPlayer(moving) {
    const row = facing < 0 ? 0 : 1;
    const frame2 = moving ? Math.floor(steps / 19) % 4 : 1;
    const sx = Math.floor(frame2 * sprite2.naturalWidth / 4);
    const sy = Math.floor(row * sprite2.naturalHeight / 2);
    const sw = Math.floor((frame2 + 1) * sprite2.naturalWidth / 4) - sx;
    const sh = Math.floor((row + 1) * sprite2.naturalHeight / 2) - sy;
    const [anchorX, anchorY] = frameAnchors[avatar][row][frame2];
    const scale = playerScale;
    context4.drawImage(
      sprite2,
      sx,
      sy,
      sw,
      sh,
      Math.round(canvas2.width / 2 - anchorX * scale),
      Math.round(playerFeet - anchorY * scale),
      Math.round(sw * scale),
      Math.round(sh * scale)
    );
  }
  function updateClock(now) {
    const elapsed = Math.floor(Math.max(0, now - clockStart) * gameSecondsPerRealSecond / 1e3);
    const time = Math.min(curfewTime, initialGameTime + elapsed + streetLive.timeOffset);
    streetLive.time = time;
    const minute = Math.floor(time / 60);
    if (minute !== shownMinute) {
      shownMinute = minute;
      setGameTime(minute * 60);
    }
    return time >= curfewTime;
  }
  function placeStreetMarker(element, worldX, camera) {
    const x = wrap(worldX - camera + 55, streetWidth) - 55;
    element.hidden = x > canvas2.width + 55;
    if (!element.hidden) element.style.setProperty("--marker-x", `${100 * x / canvas2.width}%`);
    return x;
  }
  function openStreetNews() {
    if (!streetLive.active || streetNews.open || document.body.classList.contains("story-paused")) return;
    stopWalking();
    newsTip.textContent = "";
    newsTip.hidden = true;
    streetNews.showModal();
  }
  newsSign.addEventListener("click", openStreetNews);
  streetNews.addEventListener("click", (event) => {
    if (event.target === streetNews || event.target.closest(".street-news-close")) {
      streetNews.close();
    } else if (event.target.closest(".street-news-story")) {
      newsTip.hidden = false;
      newsTip.textContent = "\u5FEB\u53BB\u63A2\u7D22\u5427\uFF5E";
    }
  });
  balloon.addEventListener("click", () => {
    if (journal2.open || backpack2.open) return;
    balloonHeart.classList.remove("is-bouncing");
    void balloonHeart.offsetWidth;
    balloonHeart.classList.add("is-bouncing");
    clearTimeout(heartTimeout);
    heartTimeout = setTimeout(() => balloonHeart.classList.remove("is-bouncing"), 780);
  });
  function frame(now) {
    if (scene.hidden) return;
    if (landmarkVideo3.open || streetNews.open) {
      clockStart += now - previousFrame;
    }
    if (updateClock(now) && !document.body.classList.contains("story-paused")) {
      stopWalking();
      returnToDorm();
      return;
    }
    request = requestAnimationFrame(frame);
    const delta = Math.max(0, Math.min(0.05, (now - previousFrame) / 1e3));
    previousFrame = Math.max(now, previousFrame);
    const paused = streetNews.open || document.body.classList.contains("story-paused");
    const keyboard = paused ? 0 : Number(held.has("KeyD")) - Number(held.has("KeyA"));
    const sprinting = !paused && (held.has("ShiftLeft") || held.has("ShiftRight"));
    const speed = sprinting ? walkSpeed * sprintMultiplier : walkSpeed;
    const remaining = target === void 0 ? 0 : target - distance;
    const direction = paused ? 0 : keyboard || Math.sign(remaining);
    const travel = keyboard ? speed * delta : Math.min(speed * delta, Math.abs(remaining));
    const moving = direction !== 0 && travel > 0;
    if (moving) {
      distance = wrap(distance + direction * travel, streetWidth);
      if (target !== void 0) {
        const newRemaining = remaining - direction * travel;
        target = Math.abs(newRemaining) < 0.01 ? void 0 : distance + newRemaining;
      }
      facing = direction;
      steps += travel;
    }
    updateFootsteps(moving ? travel : 0);
    const camera = Math.round(distance - canvas2.width / 2);
    streetLive.distance = distance;
    streetLive.streetWidth = streetWidth;
    streetLive.camera = camera;
    streetLive.moving = moving;
    streetLive.facing = facing;
    const time = Math.max(0, now - sceneryStart);
    drawStreetMotion(context4, canvas2, streetMotion, camera, streetWidth, time);
    const playerHeight = Math.round(playerSpriteHeight[avatar] * playerScale);
    drawPedestrians(context4, canvas2, people, camera, streetWidth, time, false, playerHeight);
    const signX = placeStreetMarker(newsSign, stationEntrancePosition * streetWidth + canvas2.width * 0.077, camera);
    if (!newsSign.hidden && newsSignArt.naturalWidth && canvas2.clientWidth) {
      const width = newsSign.clientWidth * canvas2.width / canvas2.clientWidth;
      const height = width * newsSignArt.naturalHeight / newsSignArt.naturalWidth;
      context4.drawImage(newsSignArt, signX - width / 2, canvas2.height * 0.889 - height, width, height);
    }
    drawPlayer(moving);
    drawPedestrians(context4, canvas2, people, camera, streetWidth, time, true, playerHeight);
    placeStreetMarker(balloon, balloonWorldPosition * streetWidth, camera);
  }
  function startStreet(onCurfew, day2, run2) {
    streetLive.day = day2;
    streetLive.run = run2;
    returnToDorm = onCurfew;
    cancelAnimationFrame(request);
    distance = stationEntrancePosition * streetWidth;
    streetLive.active = true;
    streetLive.streetWidth = streetWidth;
    streetLive.distance = distance;
    target = void 0;
    facing = 1;
    steps = 0;
    resetPedestrianRoutes();
    shownMinute = void 0;
    streetLive.time = initialGameTime;
    streetLive.timeOffset = 0;
    sceneryStart = clockStart = previousFrame = performance.now();
    updateClock(clockStart);
    frame(clockStart);
    openStreetNews();
  }
  function resumeStreet() {
    if (!streetLive.active) return;
    cancelAnimationFrame(request);
    const now = performance.now();
    clockStart += now - previousFrame;
    previousFrame = now;
    frame(now);
  }
  function returnToLandmark(artX, artWidth2) {
    stopWalking();
    distance = wrap(artX / artWidth2 * streetWidth, streetWidth);
    streetLive.distance = distance;
    scene.focus({ preventScroll: true });
  }
  function stopStreet() {
    if (streetNews.open) streetNews.close();
    cancelAnimationFrame(request);
    stopWalking();
    streetLive.active = false;
    window.dispatchEvent(new CustomEvent("hong-kong-diary:street-leave"));
  }
  window.hongKongStreet = streetLive;
  function stopWalking() {
    updateFootsteps(0);
    held.clear();
    target = void 0;
  }
  document.addEventListener("keydown", (event) => {
    if (scene.hidden || streetNews.open || journal2.open || backpack2.open || event.altKey || event.ctrlKey || event.metaKey || document.body.classList.contains("story-paused")) return;
    if (sprintKeys.has(event.code)) {
      held.add(event.code);
      return;
    }
    if (!walkKeys.has(event.code)) return;
    event.preventDefault();
    target = void 0;
    held.add(event.code);
  });
  document.addEventListener("keyup", (event) => held.delete(event.code));
  window.addEventListener("blur", stopWalking);
  document.addEventListener("visibilitychange", stopWalking);
  journal2.addEventListener("focusin", stopWalking);
  backpack2.addEventListener("focusin", stopWalking);
  canvas2.addEventListener("click", (event) => {
    if (journal2.open || backpack2.open) return;
    const rect = canvas2.getBoundingClientRect();
    const offset = (event.clientX - rect.left) * canvas2.width / rect.width - canvas2.width / 2;
    target = Math.abs(offset) < 9 ? void 0 : distance + offset;
  });

  // game/levels/tsim-sha-tsui/street-events.js
  var scene2 = document.querySelector("#tsim-sha-tsui-scene");
  var canvas3 = scene2?.querySelector("canvas");
  var balloon2 = scene2.querySelector("#street-balloon");
  var streetNews2 = document.querySelector("#street-news");
  var layer2 = document.querySelector("#streetEventLayer");
  var l4Layer = document.querySelector("#l4Layer");
  var overlay = document.querySelector("#eventOverlay");
  var backpack3 = document.querySelector("#backpack");
  var journalDialog = document.querySelector("#journal");
  var phone = document.querySelector("#eventPhone");
  var sceneMusic = Object.fromEntries(Object.keys(taskDefinitions).map((id) => [
    id,
    createGameCue(`assets/audio/l4-${id}.mp3`, { loop: true, volume: 0.24, useMusicMix: true })
  ]));
  var dialogueVoices = {
    female: createDialogueVoice("girl", 0.72),
    male: createDialogueVoice("boy", 0.72)
  };
  var activeMusic;
  const teaAmbience = document.createElement("audio");
  teaAmbience.id = "tea-restaurant-ambience";
  teaAmbience.src = "assets/audio/l4-tea-ambience.mp3";
  teaAmbience.loop = true;
  teaAmbience.preload = "auto";
  document.body.append(teaAmbience);
  
  function syncTeaAmbienceVolume() {
    const { level, muted } = getAudioSetting("music");
    teaAmbience.volume = muted ? 0 : 0.28 * Math.sqrt(level / 100);
  }
  document.addEventListener("input", syncTeaAmbienceVolume);
  document.addEventListener("click", syncTeaAmbienceVolume);
  var callerVoice = createDialogueVoice("girl");
  var ringtone = createGameCue("assets/audio/phone-ring.m4a", { loop: true, volume: 0.43 });
  new MutationObserver(() => {
    if (phone.classList.contains("is-ringing")) ringtone.play();
    else ringtone.stop();
  }).observe(phone, { attributeFilter: ["class"] });
  var ART_W = 4403;
  var ART_H = 934;
  var NEAR_PAD = 74;
  var EVENTS = [
    { id: "chongking", plaque: 0, label: "\u91CD\u6176\u5927\u5EC8", verb: "\u8D70\u8FDB\u91CD\u5E86\u5927\u53A6" },
    { id: "tea", plaque: 1, label: "\u7D05\u8336\u9910\u5EF3", verb: "\u8FDB\u5165\u7EA2\u8336\u51B0\u5BA4" },
    { id: "harbour", plaque: 2, label: "\u6D77\u6E2F\u57CE", verb: "\u8FDB\u5165\u6D77\u6E2F\u57CE" }
  ];
  var near = null;
  var busy = false;
  var hudPromoted = false;
  var oldStreet = false;
  var kalingArmed = true;
  var SCAM_TIME = 10 * 3600 + 30 * 60;
  var SCAM_WALK_AFTER = 2;
  var scamRun = -1;
  var scamDay = -1;
  var scamFired = false;
  var scamBlocked = false;
  var scamPending = false;
  var scamWalk = 0;
  var lastTick = 0;
  var videoDialog = document.querySelector("#landmark-video");
  var video = videoDialog.querySelector("video");
  var avenueOutline = `<svg aria-hidden="true" class="avenue-outline" viewBox="3590 593 569 217">
  <g transform="translate(3590 560)">
    <path d="M27 147H366Q373 147 378 165L377 171 371 177H24Q14 177 16 167Z
      M24 178H41V234L46 240 43 246H23L20 241 25 234Z
      M134 178H152V236L157 240 155 246H133L130 241 135 235Z
      M239 178H257V236L262 240 259 246H237L235 242 240 236Z
      M350 178H369V234L374 240 372 246H351L348 242 352 236Z
      M41 188H134V192H41ZM152 188H239V192H152ZM257 188H350V192H257Z
      M41 205H134V209H41ZM152 205H239V209H152ZM257 205H350V209H257Z
      M41 221H134V225H41ZM152 221H239V225H152ZM257 221H350V225H257Z"/>
    <path d="M399 235H410L412 228 405 220 406 215Q394 211 394 202L393 187 399 182 409 180 418 179 425 175 431 177 435 184 436 195 441 192 447 191 449 198 443 208 436 214 432 219 431 232 444 235V242L438 245H404L399 242Z"/>
    <path d="M475 230 485 226 486 219 491 209 486 193 482 181 482 170 487 158 492 147 497 137 496 122 493 111 489 124 482 137 480 146 474 153 468 157 469 151 476 144 480 130 486 116 490 104 485 100 481 94 485 88 487 80 492 76 500 74 506 80 507 89 503 93 512 92 517 83 521 69 522 61 518 55 518 46 523 40 529 39 535 42 537 49 533 56 527 62 524 76 520 88 516 99 519 106 517 122 519 130 525 140 525 148 519 154 516 167 510 183 509 200 511 208 518 204 521 205 521 212 516 223 530 228 532 241 525 245H483L475 241Z"/>
  </g>
</svg>`;
  var landmarkMusic = createGameCue("assets/audio/landmark-dusk.mp3", { loop: true, volume: 0.42, useMusicMix: true });
  var fountain = createGameCue("assets/audio/landmark-fountain.mp3", { loop: true, volume: 0.29 });
  var waves = createGameCue("assets/audio/landmark-waves.mp3", { loop: true, volume: 0.23 });
  var horn = createGameCue("assets/audio/landmark-horn.mp3", { volume: 0.13 });
  var videoPosters = /* @__PURE__ */ new Map();
  var gameHud = document.querySelector("#game-hud");
  var hudHome = gameHud.parentElement;
  var hudNextSibling = gameHud.nextSibling;
  var activeLandmark;
  var returnWithLoading;
  var videoEnding = false;
  var landmarkAudioStarted = false;
  function stopLandmarkAudio() {
    landmarkMusic.stop();
    fountain.stop();
    waves.stop();
    horn.stop();
    landmarkAudioStarted = false;
  }
  video.addEventListener("playing", () => {
    if (!activeLandmark || videoEnding || landmarkAudioStarted) return;
    landmarkAudioStarted = true;
    landmarkMusic.play();
    if (activeLandmark.file === "kowloon-park.mp4") {
      fountain.play();
    } else {
      waves.play();
      horn.play();
    }
  });
  function bindLandmarkReturn(callback) {
    returnWithLoading = callback;
  }
  var landmarkButtons = videoLandmarks.map((landmark) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "street-landmark";
    if (landmark.file === "kowloon-park.mp4") {
      el.classList.add("kowloon-park-landmark");
    } else {
      el.classList.add("avenue-landmark");
      el.innerHTML = avenueOutline;
    }
    el.setAttribute("aria-label", `\u89C2\u770B${landmark.label}\u77ED\u7247`);
    el.hidden = true;
    el.addEventListener("click", () => {
      if (busy || backpack3.open || journalDialog?.open || !streetLive.active) return;
      activeLandmark = landmark;
      busy = true;
      document.body.classList.add("story-paused");
      videoDialog.setAttribute("aria-label", landmark.label);
      video.poster = "assets/video/" + landmark.file.replace(".mp4", "-poster.jpg");
      video.muted = true;
      video.src = "assets/video/" + landmark.file + "?v=2";
      videoDialog.append(gameHud);
      setJournalRoom(true, videoDialog);
      showRoomHud(landmark.label);
      videoDialog.showModal();
      video.play().catch(() => {
        if (activeLandmark !== landmark) return;
        video.muted = true;
        video.play().catch(() => {
        });
      });
    });
    layer2.appendChild(el);
    return { ...landmark, el };
  });
  function closeLandmark(restorePosition = true, releaseStreet = true) {
    if (!activeLandmark) return;
    const landmark = activeLandmark;
    activeLandmark = void 0;
    stopLandmarkAudio();
    video.pause();
    video.removeAttribute("src");
    video.load();
    setJournalRoom(false);
    hudHome.insertBefore(gameHud, hudNextSibling);
    if (!scene2.hidden) showHudForScene(scene2);
    videoDialog.close();
    if (releaseStreet) releaseLandmark();
    if (restorePosition && streetLive.active) returnToLandmark(landmark.returnAt, ART_W);
  }
  function releaseLandmark() {
    busy = false;
    document.body.classList.remove("story-paused");
  }
  videoDialog.addEventListener("click", (event) => {
    if (videoEnding || gameHud.contains(event.target) || journalDialog.contains(event.target)) return;
    closeLandmark();
  });
  videoDialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    if (!videoEnding) closeLandmark();
  });
  video.addEventListener("error", () => {
    if (!videoEnding) closeLandmark();
  });
  video.addEventListener("ended", async () => {
    if (!activeLandmark || videoEnding) return;
    videoEnding = true;
    stopLandmarkAudio();
    try {
      await returnWithLoading(() => closeLandmark(true, false));
    } finally {
      closeLandmark();
      videoEnding = false;
      releaseLandmark();
    }
  });
  var marks = EVENTS.map((item) => {
    const bounds = highlightedPlaques[item.plaque];
    const el = document.createElement("button");
    el.className = "l4-sign";
    el.type = "button";
    el.hidden = true;
    el.setAttribute("aria-label", item.verb);
    el.addEventListener("click", () => {
      if (!scene2.hidden && streetLive.active && !journalDialog?.open) openEvent(item.id);
    });
    el.dataset.event = item.id;
    el.innerHTML = '<i class="l4-sign-alert" aria-hidden="true"></i>';
    layer2?.appendChild(el);
    return { ...item, bounds, el };
  });
  var BALLOON_ZONE = 0.05;
  function balloonWorldX() {
    return balloonWorldPosition * streetLive.streetWidth;
  }
  function wrapDistance(a, b, width) {
    if (!width) return Infinity;
    const raw = Math.abs(a - b) % width;
    return Math.min(raw, width - raw);
  }
  function setGloom(on) {
    if (oldStreet === on) return;
    oldStreet = on;
    balloon2.classList.toggle("show-guide", on);
    if (canvas3) canvas3.style.filter = on ? "saturate(.45) contrast(.96) brightness(.93)" : "";
  }
  function paintMark(mark, camera, scale, width) {
    const k = canvas3.clientWidth / canvas3.width;
    const [left, top, right, bottom] = mark.bounds;
    const worldLeft = left * scale;
    const w = (right - left) * scale;
    const h = (bottom - top) * scale;
    let x = ((worldLeft - camera) % width + width) % width;
    if (x > width - w) x -= width;
    const onScreen = x < canvas3.width;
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
    const scale = canvas3.height / ART_H;
    const width = streetLive.streetWidth;
    const camera = streetLive.camera;
    let best = null;
    for (const mark of marks) {
      const [left, , right] = mark.bounds;
      const center = (left + right) / 2 * scale;
      const gap = wrapDistance(streetLive.distance, center, width);
      const reach = (right - left) / 2 * scale + NEAR_PAD;
      const sx = paintMark(mark, camera, scale, width);
      mark.el.hidden = sx === null;
      const hit = gap <= reach && sx !== null;
      mark.el.classList.toggle("is-near", hit && !busy);
      mark.el.classList.toggle("is-done", taskCompleted(mark.id) && !hit);
      if (hit && (!best || gap < best.gap)) best = { mark, gap };
    }
    return best;
  }
  function tick() {
    requestAnimationFrame(tick);
    if (!scene2 || scene2.hidden) {
      return;
    }
    if (!videoPosters.size) {
      for (const { file } of videoLandmarks) {
        const poster = new Image();
        poster.src = "assets/video/" + file.replace(".mp4", "-poster.jpg");
        videoPosters.set(file, poster);
      }
    }
    const now = performance.now();
    const dt = lastTick ? Math.min(0.08, (now - lastTick) / 1e3) : 0;
    lastTick = now;
    if (scamRun !== streetLive.run) {
      kalingArmed = true;
      scamRun = streetLive.run;
      scamDay = -1;
      scamBlocked = false;
    }
    if (scamDay !== streetLive.day) {
      scamDay = streetLive.day;
      scamFired = false;
      scamPending = false;
      scamWalk = 0;
    }
    const scamDue = !scamBlocked && !scamFired && streetLive.time >= SCAM_TIME;
    if (busy) {
      if (scamDue && !scamPending) {
        scamPending = true;
        scamWalk = 0;
      }
      return;
    }
    if (journalDialog?.open || backpack3.open || streetNews2.open) {
      for (const mark of marks) mark.el.classList.remove("is-near");
      return;
    }
    if (scamDue) {
      if (scamPending) {
        if (streetLive.moving) scamWalk += dt;
        if (scamWalk >= SCAM_WALK_AFTER) {
          scamFired = true;
          scamPending = false;
          openEvent("scam");
          return;
        }
      } else {
        scamFired = true;
        openEvent("scam");
        return;
      }
    }
    for (const landmark of landmarkButtons) {
      landmark.el.hidden = !streetLive.active || paintMark(landmark, streetLive.camera, canvas3.height / ART_H, streetLive.streetWidth) === null;
    }
    const best = nearest();
    near = best ? best.mark : null;
    let balloonNear = false;
    if (streetLive.streetWidth > 0) {
      const width = streetLive.streetWidth;
      const gap = wrapDistance(streetLive.distance, balloonWorldX(), width);
      if (!kalingArmed && gap > width * BALLOON_ZONE * 1.8) kalingArmed = true;
      balloonNear = kalingArmed && gap < width * BALLOON_ZONE;
      setGloom(balloonNear);
    } else {
      setGloom(false);
    }
  }
  function enterRoom(id) {
    if (!window.RoomEngine || !l4Layer) return;
    l4Layer.classList.add("active");
    window.RoomEngine.enter(id);
  }
  function leaveRoom() {
    activeMusic?.stop();
    teaAmbience.pause();
  teaAmbience.currentTime = 0;
    activeMusic = void 0;
    closeJournal();
    if (hudPromoted) {
      setJournalRoom(false);
      showHudForScene(scene2);
      hudPromoted = false;
    }
    window.RoomEngine?.exit();
    const viewport = document.querySelector("#adventureViewport");
    if (viewport) viewport.innerHTML = "";
    l4Layer?.classList.remove("active");
  }
  function openEvent(id) {
    if (busy) return;
    const replay = taskCompleted(id);
    if (!window.StoryEngine) return;
    busy = true;
    document.body.classList.add("story-paused");
    const usesRoom = id === "tea" || id === "harbour";
    if (usesRoom) enterRoom(id);
    const introArt = window.StoryEngine.introArt?.(id);
    let backdropReady;
    if (introArt) {
      const backdrop = new Image();
      backdrop.className = "l4-intro-backdrop";
      backdrop.alt = "";
      backdrop.src = introArt;
      document.querySelector("#adventureViewport").replaceChildren(backdrop);
      l4Layer.classList.add("active");
      backdropReady = backdrop.decode().catch(() => {
      });
    } else if (usesRoom) {
      backdropReady = document.querySelector("#adventureViewport .room-background")?.decode().catch(() => {
      });
    }
    if (["tea", "harbour", "chongking", "scam", "kaling"].includes(id)) {
      hudPromoted = true;
      setJournalRoom(true);
      showRoomHud({ tea: "\u7EA2\u8336\u9910\u5385", harbour: "\u6D77\u6E2F\u57CE", chongking: "\u91CD\u5E86\u5927\u53A6", kaling: "\u52A0\u8FDE\u5A01\u8001\u9053", scam: "\u5C16\u6C99\u5480" }[id]);
    }
    const task = taskDefinitions[id];
    activeMusic = sceneMusic[id];
    activeMusic?.play();
    if (id === "tea") {
      syncTeaAmbienceVolume();
      teaAmbience.play().catch(error => console.warn("Red Tea Restaurant ambience:", error));
    }
    const callbacks = {
      onCallerVoice: (speaking) => speaking ? callerVoice.play() : callerVoice.stop(),
      replay,
      onProgress: (progress) => saveTaskProgress(id, progress),
      onPickup: receiveBackpackItem,
      onVoice: (voice) => {
        dialogueVoices.female.stop();
        dialogueVoices.male.stop();
        dialogueVoices[voice]?.play();
      },
      onSettle: (result) => {
        if (task && result.pass !== false && !replay) completeTask(id);
      },
      onIncomingResponse: (response) => {
        if (response === "decline") scamBlocked = true;
      },
      onFinish: () => {
        leaveRoom();
        busy = false;
        setGloom(false);
        document.body.classList.remove("story-paused");
        if (overlay) overlay.classList.remove("open");
      },
      onCancel: () => {
        leaveRoom();
        busy = false;
        if (id === "kaling") kalingArmed = false;
        setGloom(false);
        document.body.classList.remove("story-paused");
        if (overlay) overlay.classList.remove("open");
      }
    };
    const startDialogue = () => {
      if (busy && streetLive.active && (!usesRoom || window.RoomEngine?.active)) {
        window.StoryEngine.start(id, callbacks);
      }
    };
    const enterQuest = () => {
      if (!busy || !streetLive.active) return;
      const existingTask = getTask(id);
      if (!task || existingTask) {
        if (existingTask && !replay) callbacks.progress = existingTask.progress;
        startDialogue();
        return;
      }
      callbacks.progress = claimTask(id).progress;
      openJournal("tasks", false, startDialogue, id).then((opened) => {
        if (!opened) startDialogue();
      });
    };
    if (backdropReady) backdropReady.then(enterQuest);
    else enterQuest();
  }
  balloon2.addEventListener("click", () => {
    if (streetLive.active && oldStreet && !journalDialog?.open && !streetNews2.open) openEvent("kaling");
  });
  function closeStreetEvent() {
    if (!busy) return;
    if (phone.classList.contains("is-ringing")) {
      document.querySelector("#phone-decline").click();
      return;
    }
    window.StoryEngine?.cancel();
    leaveRoom();
    busy = false;
    setGloom(false);
    document.body.classList.remove("story-paused");
    overlay?.classList.remove("open");
  }
  for (const button of document.querySelectorAll("#eventClose, #chongking-close, #phone-close")) {
    button.addEventListener("click", closeStreetEvent);
  }
  var drawer = document.querySelector("#eventReferenceDrawer");
  document.querySelector("#eventReferenceToggle")?.addEventListener("click", () => {
    if (!drawer) return;
    drawer.hidden = !drawer.hidden;
    const frame2 = document.querySelector("#eventReferenceFrame");
    if (!drawer.hidden && frame2 && frame2.dataset.referenceSrc && !frame2.src) {
      frame2.src = frame2.dataset.referenceSrc;
    }
  });
  document.querySelector("#eventReferenceClose")?.addEventListener("click", () => {
    if (drawer) drawer.hidden = true;
  });
  window.addEventListener("hong-kong-diary:street-leave", () => {
    closeLandmark(false);
    if (busy) closeStreetEvent();
    setGloom(false);
  });
  requestAnimationFrame(tick);

  // game/core/scenes.js
  var opening3 = document.querySelector("#opening-scene");
  var title2 = document.querySelector("#title-scene");
  var character = document.querySelector("#character-scene");
  var office2 = document.querySelector("#office-scene");
  var officeArt = document.querySelector("#office-art");
  var dorm2 = document.querySelector("#dorm-scene");
  var dormHeading = document.querySelector("#dorm-heading");
  var residence2 = document.querySelector("#residence-scene");
  var streetLoadError = document.querySelector("#street-load-error");
  var street2 = document.querySelector("#tsim-sha-tsui-scene");
  var arrival = document.querySelector("#office-arrival-scene");
  var arrivalVideo = arrival.querySelector("video");
  var arrivalPlay = arrival.querySelector("#office-arrival-play");
  var arrivalSkip = arrival.querySelector("#office-arrival-skip");
  var audioMenu = document.querySelector("#audio-menu");
  var subway = document.querySelector("#subway-scene");
  var subwayVideo = subway.querySelector("video");
  var subwayPoster = "assets/video/subway-transition-poster.jpg";
  var daybreak = document.querySelector("#daybreak");
  var landmarkVideo4 = document.querySelector("#landmark-video");
  var daybreakMessage = daybreak.querySelector(".daybreak-message");
  var exit2 = document.querySelector("#exit-scene");
  var exitHeading = document.querySelector("#exit-heading");
  var restartButton = document.querySelector("#restart-game");
  var enterButton = document.querySelector("#enter-game");
  var exitButton = document.querySelector("#exit-game");
  var backButton = document.querySelector("#back-to-title");
  var form = document.querySelector("#character-form");
  var nameInput = document.querySelector("#character-name");
  var residenceInput = document.querySelector("#residence-name");
  var avatarButtons = [...form.querySelectorAll("[data-avatar]")];
  var malePreview = document.querySelector("#male-preview");
  var femalePreview = document.querySelector("#female-preview");
  var loadingDuration = 2e3;
  var sceneFadeDuration = 180;
  var motionPreference3 = matchMedia("(prefers-reduced-motion: reduce)");
  var avatar2 = "female";
  var currentScene = opening3;
  var transitioning = false;
  var day = 1;
  var run = 0;
  async function showScene(scene4, focusTarget, prepare, fadeOutgoing = true) {
    if (transitioning || scene4 === currentScene) return;
    transitioning = true;
    const outgoing = currentScene;
    closeJournal();
    closeBackpack();
    if (!scene4.hasAttribute("data-show-toolbar") && !scene4.dataset.location) hideHud();
    outgoing.inert = true;
    try {
      if (prepare) await prepare();
      if (fadeOutgoing && !motionPreference3.matches) {
        const fade2 = outgoing.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: sceneFadeDuration,
          easing: "ease-out",
          fill: "forwards"
        });
        await fade2.finished.catch(() => {
        });
        outgoing.hidden = true;
        fade2.cancel();
      } else {
        outgoing.hidden = true;
      }
      if (outgoing === opening3) opening3.dispatchEvent(new Event("openingcomplete"));
      scene4.hidden = false;
      setJournalScene(scene4);
      showHudForScene(scene4);
      currentScene = scene4;
      if (scene4 === opening3) opening3.dispatchEvent(new Event("openingstart"));
      focusTarget?.focus({ preventScroll: true });
    } finally {
      outgoing.inert = false;
      transitioning = false;
    }
  }
  async function finishLoading(nextScene, focusTarget, artworkReady) {
    const minimumDuration = new Promise((resolve) => setTimeout(resolve, loadingDuration));
    await Promise.all([minimumDuration, artworkReady]);
    await showScene(nextScene, focusTarget);
  }
  function selectAvatar(nextAvatar) {
    avatar2 = nextAvatar;
    malePreview.hidden = avatar2 !== "male";
    femalePreview.hidden = avatar2 !== "female";
    for (const button of avatarButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.avatar === avatar2));
    }
  }
  for (const button of avatarButtons) {
    button.addEventListener("click", () => selectAvatar(button.dataset.avatar));
  }
  function showCharacter() {
    preloadDorms();
    showScene(character, avatarButtons.find((button) => button.dataset.avatar === avatar2));
  }
  enterButton.addEventListener("click", showCharacter);
  function returnToMenu() {
    showScene(title2, enterButton);
  }
  function returnFromStreet() {
    if (currentScene !== street2 || transitioning || daybreak.open || landmarkVideo4.open || document.body.classList.contains("story-paused")) return;
    stopStreet();
    returnToMenu();
  }
  document.querySelector("#street-return-title").addEventListener("click", returnFromStreet);
  window.addEventListener("keydown", (event) => {
    if (event.key !== "F1" && event.code !== "F1" || currentScene !== street2) return;
    event.preventDefault();
    returnFromStreet();
  }, { capture: true });
  exitButton.addEventListener("click", () => showScene(exit2, exitHeading));
  restartButton.addEventListener("click", returnToMenu);
  backButton.addEventListener("click", returnToMenu);
  character.addEventListener("keydown", (event) => {
    if (event.key === "Escape") returnToMenu();
  });
  form.addEventListener("reset", () => selectAvatar("female"));
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (transitioning || currentScene !== character) return;
    prepareOfficeVoices();
    const name = nameInput.value.trim();
    const home = residenceInput.value.trim();
    creator.gender = avatar2 === "male" ? "\u7537\u6027" : "\u5973\u6027";
    await showScene(opening3);
    try {
      day = 1;
      run++;
      syncTaskXp();
      setGameDay(day);
      setGameTime(initialGameTime);
      officeArt.loading = "eager";
      const artworkReady = Promise.all([officeArt.decode(), officeReady]);
      artworkReady.catch(() => {
      });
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
      await showScene(opening3);
      await finishLoading(office2, office2, artworkReady);
      await playOffice(name);
    } catch (error) {
      console.error("\u529E\u516C\u5BA4\u56FE\u7247\u52A0\u8F7D\u5931\u8D25\u3002", error);
      showCharacter();
      return;
    }
    await showScene(opening3);
    const dormBackdrop = dorm2.querySelector(".scene-art").decode().catch(() => {
    });
    await finishLoading(dorm2, dormHeading, Promise.all([dormBackdrop, prepareDorm(name, home)]));
  });
  daybreak.addEventListener("cancel", (event) => event.preventDefault());
  daybreak.addEventListener("keydown", (event) => {
    if (event.key === "Tab") {
      event.preventDefault();
      event.stopPropagation();
    }
  });
  async function beginNextDay() {
    closeJournal();
    daybreak.showModal();
    try {
      const fade2 = daybreak.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 1500,
        easing: "linear"
      });
      await fade2.finished.catch(() => {
      });
      daybreakMessage.hidden = false;
      await new Promise((resolve) => setTimeout(resolve, 1e3));
      setGameDay(++day);
      setGameTime(initialGameTime);
      await showScene(residence2, void 0, void 0, false);
    } finally {
      daybreakMessage.hidden = true;
      daybreak.close();
      residence2.focus({ preventScroll: true });
    }
  }
  function playTransitionVideo(video2, { signal, manualPlay, skipButton, maxDuration = 15e3 } = {}) {
    return new Promise((resolve) => {
      const start = performance.now();
      let lastProgress = start;
      let playhead = video2.currentTime;
      let waitingForTap = false;
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        clearInterval(watchdog);
        signal?.removeEventListener("abort", finish);
        video2.removeEventListener("ended", finish);
        video2.removeEventListener("error", finish);
        manualPlay?.removeEventListener("click", retry);
        skipButton?.removeEventListener("click", finish);
        if (manualPlay) manualPlay.hidden = true;
        video2.pause();
        resolve();
      };
      const watchdog = setInterval(() => {
        const now = performance.now();
        if (waitingForTap) return;
        if (video2.currentTime > playhead) {
          playhead = video2.currentTime;
          lastProgress = now;
        }
        if (now - lastProgress >= (manualPlay ? 8e3 : 4e3) || now - start >= maxDuration) finish();
      }, 250);
      const retry = () => {
        video2.play().then(() => {
          if (finished) return;
          waitingForTap = false;
          lastProgress = performance.now();
          manualPlay.hidden = true;
        }, finish);
      };
      video2.addEventListener("ended", finish);
      video2.addEventListener("error", finish);
      signal?.addEventListener("abort", finish, { once: true });
      manualPlay?.addEventListener("click", retry);
      skipButton?.addEventListener("click", finish);
      video2.play().catch((error) => {
        if (finished) return;
        if (manualPlay && error.name === "NotAllowedError") {
          waitingForTap = true;
          manualPlay.hidden = false;
          manualPlay.focus({ preventScroll: true });
        } else if (manualPlay) {
          finish();
        } else {
          video2.muted = true;
          video2.play().catch(finish);
        }
      });
    });
  }
  bindLandmarkReturn(async (closeVideo) => {
    hideHud();
    if (!motionPreference3.matches) {
      const fade2 = landmarkVideo4.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: sceneFadeDuration,
        fill: "forwards"
      });
      await fade2.finished.catch(() => {
      });
      await showScene(opening3, void 0, void 0, false);
      closeVideo();
      fade2.cancel();
    } else {
      await showScene(opening3, void 0, void 0, false);
      closeVideo();
    }
    await finishLoading(street2, street2);
    resumeStreet();
  });
  bindDormMoveIn(showScene);
  bindStreetEntry(async () => {
    if (transitioning || daybreak.open) return;
    if (currentScene === street2) {
      closeJournal();
      street2.focus({ preventScroll: true });
      return;
    }
    if (currentScene !== residence2) return;
    streetLoadError.hidden = true;
    subwayVideo.poster = subwayPoster;
    subwayVideo.src = "assets/video/subway-transition.mp4?v=2";
    subwayVideo.muted = false;
    await showScene(subway);
    const preparation = new AbortController();
    const deadline = setTimeout(() => preparation.abort(), 18e3);
    try {
      const timeout = new Promise((_, reject) => {
        preparation.signal.addEventListener("abort", () => reject(new Error("Street loading timed out")), { once: true });
      });
      await Promise.all([playTransitionVideo(subwayVideo, { signal: preparation.signal }), Promise.race([prepareStreet(avatar2, preparation.signal), timeout])]);
      await showScene(street2, street2);
      startStreet(beginNextDay, day, run);
    } catch (error) {
      console.error("\u5C16\u6C99\u5480\u8857\u666F\u52A0\u8F7D\u5931\u8D25\u3002", error);
      preparation.abort();
      streetLoadError.hidden = false;
      await showScene(residence2, residence2);
    } finally {
      clearTimeout(deadline);
      preparation.abort();
      subwayVideo.pause();
      subwayVideo.removeAttribute("src");
      subwayVideo.load();
    }
  });
  form.reset();
  nameInput.value = "";
  residenceInput.value = "";
  try {
    localStorage.removeItem("hong-kong-diary:character");
  } catch {
  }
  var menuArt = title2.querySelector("img");
  finishLoading(title2, void 0, menuArt.decode().catch(() => {
  })).catch(() => {
  });

  // game/core/audio-menu.js
  var menu = document.querySelector("#audio-menu");
  var triggers = document.querySelectorAll("#menu-options, #office-arrival-audio");
  var close2 = menu.querySelector(".audio-menu-close");
  for (const trigger of triggers) {
    trigger.addEventListener("click", () => {
      if (!menu.open) menu.showModal();
    });
  }
  close2.addEventListener("click", () => menu.close());
  for (const mute of menu.querySelectorAll(".audio-mute")) {
    let render = function() {
      const setting = getAudioSetting(channel);
      const muted = setting.muted || setting.level === 0;
      const level = muted ? 0 : setting.level;
      mute.setAttribute("aria-pressed", String(muted));
      slider.value = level;
      slider.style.setProperty("--audio-level", level + "%");
    };
    const { channel } = mute.dataset;
    const slider = document.querySelector("#" + channel + "-volume");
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

  // game/title/harbor.js
  var scene3 = document.querySelector("#title-scene");
  var water = scene3.querySelector(".harbor-water");
  var art2 = scene3.querySelector(".scene-art");
  var motion = matchMedia("(prefers-reduced-motion: reduce)");
  var context5 = water.getContext("2d");
  var coast = [
    [0.01, 0.429],
    [0.24, 0.397],
    [0.76, 0.397],
    [0.907, 0.407],
    [0.864, 0.51],
    [0.827, 0.598],
    [0.826, 0.727],
    [0.77, 0.735],
    [0.71, 0.748],
    [0.66, 0.756],
    [0.61, 0.772],
    [0.55, 0.777],
    [0.45, 0.788],
    [0.34, 0.796],
    [0.25, 0.806],
    [0.18, 0.806],
    [0.12, 0.799],
    [0.01, 0.797]
  ];
  var harborObjects = [
    [[0, 0.4], [0.175, 0.4], [0.145, 0.56], [0.129, 0.75], [0, 0.76]],
    [[0.17, 0.408], [0.245, 0.395], [0.245, 0.491], [0.155, 0.497]],
    [[0.108, 0.565], [0.242, 0.565], [0.258, 0.733], [0.103, 0.741]],
    [[0.238, 0.39], [0.761, 0.39], [0.761, 0.54], [0.238, 0.54]]
  ];
  function markPath(ctx, points, width, height) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x * width, y * height);
    ctx.closePath();
    ctx.fill();
  }
  async function prepareWater() {
    await art2.decode();
    const { width, height } = water;
    context5.drawImage(art2, 0, 0, width, height);
    const source = context5.getImageData(0, 0, width, height);
    context5.clearRect(0, 0, width, height);
    markPath(context5, coast, width, height);
    context5.globalCompositeOperation = "destination-out";
    for (const points of harborObjects) markPath(context5, points, width, height);
    context5.globalCompositeOperation = "source-over";
    const harbor = context5.getImageData(0, 0, width, height).data;
    context5.clearRect(0, 0, width, height);
    const frame2 = context5.createImageData(width, height);
    const colors = source.data;
    const mask = new Uint8Array(width * height);
    for (let y = Math.floor(height * 0.397); y < Math.ceil(height * 0.855); y++) {
      for (let x = 2; x < width - 2; x++) {
        const pixel = y * width + x;
        const offset = pixel * 4;
        if (!harbor[offset + 3]) continue;
        const [red, green, blue] = [colors[offset], colors[offset + 1], colors[offset + 2]];
        if (blue < 130 || blue - red < 45 || green - red < 34 || blue - green > 125) continue;
        mask[pixel] = Math.min(225, (green - red - 28) * 3);
      }
    }
    let request2;
    let previous = -Infinity;
    function draw(now) {
      request2 = requestAnimationFrame(draw);
      if (now - previous < 56) return;
      previous = now;
      const time = now / 1e3;
      for (let y = Math.floor(height * 0.397); y < Math.ceil(height * 0.855); y++) {
        const depth = Math.min(1, (y / height - 0.397) / 0.44);
        const ripple = Math.sin(y * 0.18 - time * 2.4) * (1 + 1.9 * depth);
        for (let x = 2; x < width - 2; x++) {
          const pixel = y * width + x;
          if (!mask[pixel]) continue;
          const displacement = Math.round(ripple + Math.sin(x * 0.045 + y * 0.11 + time * 2.1) * 1.6);
          const neighbor = pixel + displacement;
          if (!mask[neighbor]) {
            frame2.data[pixel * 4 + 3] = 0;
            continue;
          }
          const gleam = Math.max(0, Math.sin(x * 0.073 + y * 0.52 - time * 2.6) - 0.63) * (29 + 27 * depth);
          const src = neighbor * 4;
          const dst = pixel * 4;
          frame2.data[dst] = colors[src] + gleam * 0.72;
          frame2.data[dst + 1] = colors[src + 1] + gleam;
          frame2.data[dst + 2] = colors[src + 2] + gleam * 0.65;
          frame2.data[dst + 3] = mask[pixel];
        }
      }
      context5.putImageData(frame2, 0, 0);
    }
    function update() {
      cancelAnimationFrame(request2);
      if (scene3.hidden || motion.matches) {
        context5.clearRect(0, 0, width, height);
        return;
      }
      previous = -Infinity;
      request2 = requestAnimationFrame(draw);
    }
    new MutationObserver(update).observe(scene3, { attributes: true, attributeFilter: ["hidden"] });
    motion.addEventListener("change", update);
    update();
  }
  if (context5) prepareWater().catch(() => context5.clearRect(0, 0, water.width, water.height));

  // game/title/breeze.js
  var title3 = document.querySelector("#title-scene");
  var canvas4 = title3.querySelector(".title-breeze");
  var artwork = title3.querySelector(".scene-art");
  var context6 = canvas4.getContext("2d");
  var reducedMotion5 = matchMedia("(prefers-reduced-motion: reduce)");
  var palms = [
    { box: [1288, 477, 112, 98], sway: 6, period: 6.6, phase: 0.3 },
    {
      box: [1348, 366, 145, 123],
      sway: 8,
      period: 7.6,
      phase: 1.8,
      lamps: [[1368, 443, 15, 25], [1435, 437, 14, 21]]
    },
    { box: [1529, 348, 120, 106], sway: 7, period: 7, phase: 2.4 },
    { box: [1576, 255, 73, 93], sway: 7, period: 7.8, phase: 1.1 }
  ];
  var flowerBeds = [
    { box: [0, 761, 279, 159], sway: 6, period: 6.7, phase: 0.7 },
    { box: [541, 758, 202, 124], sway: 5, period: 6.4, phase: 1.3 },
    { box: [997, 730, 99, 78], sway: 4, period: 7.2, phase: 2.2 }
  ];
  function ease(value) {
    const x = Math.max(0, Math.min(1, value));
    return x * x * (3 - 2 * x);
  }
  function createPatch(spec, flowers) {
    const [x, y, width, height] = spec.box;
    const source = context6.getImageData(x, y, width, height).data;
    const frame2 = context6.createImageData(width, height);
    const coverage = new Uint8Array(width * height);
    const lamps = spec.lamps ?? [];
    for (let row = 0; row < height; row++) {
      for (let col = 0; col < width; col++) {
        const pixel = (row * width + col) * 4;
        const r = source[pixel];
        const g = source[pixel + 1];
        const b = source[pixel + 2];
        const leaf = g > r * 0.84 && g > b + 21 && g > 54 && b < 147;
        const petal = flowers && r > g + 25 && r > b + 5 && r > 130 && b > 37;
        if (!leaf && !petal) continue;
        for (let dy = -3; dy <= 3; dy++) {
          const targetRow = row + dy;
          if (targetRow < 0 || targetRow >= height) continue;
          const left = Math.max(0, col - 7);
          const right = Math.min(width, col + 8);
          coverage.fill(1, targetRow * width + left, targetRow * width + right);
        }
      }
    }
    const samples = [];
    for (let row = 0; row < height; row++) {
      const bend = ease((height - row) / (height * 0.88));
      const vertical = ease(row / 12) * ease((height - row - 1) / 20);
      for (let col = 0; col < width; col++) {
        const index = row * width + col;
        if (!coverage[index]) continue;
        const left = x === 0 ? 1 : ease(col / 13);
        const right = x + width === canvas4.width ? 1 : ease((width - col - 1) / 13);
        const softness = left * right * vertical;
        let clearOfLamps = 1;
        for (const [lampX, lampY, radiusX, radiusY] of lamps) {
          const distance2 = Math.hypot((x + col - lampX) / radiusX, (y + row - lampY) / radiusY);
          clearOfLamps *= ease((distance2 - 0.8) / 0.45);
        }
        if (softness * clearOfLamps < 0.01) continue;
        frame2.data[index * 4 + 3] = Math.round(255 * softness * clearOfLamps);
        samples.push({ index: index * 4, row, col, movement: spec.sway * softness * clearOfLamps * bend });
      }
    }
    return {
      x,
      y,
      width,
      height,
      frame: frame2,
      source,
      samples,
      period: spec.period,
      phase: spec.phase,
      rowWave: new Float32Array(height)
    };
  }
  function drawPatch(patch, time) {
    const { x, y, width, height, frame: frame2, source, samples, phase, period, rowWave } = patch;
    const angle = time * Math.PI * 2 / period + phase;
    for (let row = 0; row < height; row++) {
      rowWave[row] = 0.86 * Math.sin(angle) + 0.14 * Math.sin(angle * 1.7 + row * 0.023);
    }
    for (const { index, row, col, movement } of samples) {
      const position = Math.max(0, Math.min(width - 1, col - rowWave[row] * movement));
      const left = Math.floor(position);
      const mix = position - left;
      const from = (row * width + left) * 4;
      const to = left < width - 1 ? from + 4 : from;
      for (let channel = 0; channel < 3; channel++) {
        frame2.data[index + channel] = source[from + channel] * (1 - mix) + source[to + channel] * mix;
      }
    }
    context6.putImageData(frame2, x, y);
  }
  async function startBreeze() {
    await artwork.decode();
    context6.drawImage(artwork, 0, 0, canvas4.width, canvas4.height);
    const patches = [
      ...palms.map((spec) => createPatch(spec, false)),
      ...flowerBeds.map((spec) => createPatch(spec, true))
    ];
    context6.clearRect(0, 0, canvas4.width, canvas4.height);
    let request2;
    let lastFrame;
    function draw(now) {
      request2 = requestAnimationFrame(draw);
      if (now - lastFrame < 42) return;
      lastFrame = now;
      for (const patch of patches) drawPatch(patch, now / 1e3);
    }
    function update() {
      cancelAnimationFrame(request2);
      context6.clearRect(0, 0, canvas4.width, canvas4.height);
      if (title3.hidden || reducedMotion5.matches) return;
      lastFrame = -Infinity;
      request2 = requestAnimationFrame(draw);
    }
    new MutationObserver(update).observe(title3, { attributes: true, attributeFilter: ["hidden"] });
    reducedMotion5.addEventListener("change", update);
    update();
  }
  if (context6) startBreeze().catch(() => context6.clearRect(0, 0, canvas4.width, canvas4.height));

  // game/title/tram.js
  var title4 = document.querySelector("#title-scene");
  var canvas5 = title4.querySelector(".title-tram");
  var context7 = canvas5.getContext("2d");
  var reducedMotion6 = matchMedia("(prefers-reduced-motion: reduce)");
  var track = [
    [1460, 730],
    [1394, 748],
    [1344, 764],
    [1305, 776],
    [1263, 790],
    [1247, 803],
    [1241, 815],
    [1249, 831],
    [1279, 850],
    [1309, 868],
    [1350, 881],
    [1391, 894],
    [1434, 908],
    [1493, 927],
    [1531, 940],
    [1575, 953],
    [1649, 977],
    [1858, 1044]
  ];
  var foreground = [
    [
      [1649, 411],
      [1380, 509],
      [1380, 532],
      [1371, 552],
      [1368, 579],
      [1361, 601],
      [1362, 647],
      [1391, 641],
      [1360, 666],
      [1362, 687],
      [1383, 685],
      [1381, 754],
      [1366, 765],
      [1357, 781],
      [1361, 804],
      [1372, 823],
      [1401, 829],
      [1479, 848],
      [1557, 852],
      [1649, 875]
    ],
    [
      [1352, 790],
      [1354, 555],
      [1342, 567],
      [1333, 569],
      [1342, 548],
      [1326, 565],
      [1319, 559],
      [1324, 542],
      [1305, 557],
      [1307, 537],
      [1315, 519],
      [1310, 516],
      [1322, 504],
      [1333, 502],
      [1325, 493],
      [1337, 486],
      [1350, 497],
      [1357, 508],
      [1363, 493],
      [1378, 488],
      [1380, 500],
      [1394, 501],
      [1397, 512],
      [1382, 528],
      [1372, 548],
      [1360, 563],
      [1360, 790]
    ],
    [
      [1320, 797],
      [1320, 613],
      [1313, 604],
      [1309, 590],
      [1300, 585],
      [1295, 589],
      [1298, 594],
      [1303, 598],
      [1302, 610],
      [1298, 618],
      [1291, 620],
      [1285, 613],
      [1284, 599],
      [1291, 590],
      [1297, 579],
      [1304, 579],
      [1315, 588],
      [1320, 600],
      [1321, 578],
      [1326, 573],
      [1330, 580],
      [1329, 599],
      [1338, 581],
      [1345, 578],
      [1351, 582],
      [1351, 588],
      [1344, 586],
      [1336, 602],
      [1332, 613],
      [1329, 797],
      [1333, 803],
      [1329, 808],
      [1320, 808],
      [1317, 803]
    ]
  ];
  var pixelsPerSecond = 43;
  var offscreenPause = 1500;
  var bell = createGameCue("assets/audio/tram-bell.mp3", { useButtonMix: true, volume: 4.1 });
  function curve(a, b, c, d, t) {
    return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * b - 3 * c + d - a)));
  }
  function sampleTrack() {
    const samples = [{ x: track[0][0], y: track[0][1], distance: 0 }];
    for (let i = 0; i < track.length - 1; i++) {
      const a = track[Math.max(0, i - 1)];
      const b = track[i];
      const c = track[i + 1];
      const d = track[Math.min(track.length - 1, i + 2)];
      for (let sample = 1; sample <= 16; sample++) {
        const t = sample / 16;
        const x = curve(a[0], b[0], c[0], d[0], t);
        const y = curve(a[1], b[1], c[1], d[1], t);
        const previous = samples.at(-1);
        samples.push({ x, y, distance: previous.distance + Math.hypot(x - previous.x, y - previous.y) });
      }
    }
    return samples;
  }
  async function loadSprite(name) {
    const image = new Image();
    image.src = "assets/title/title-tram-" + name + ".png";
    await image.decode();
    return image;
  }
  function drawSide(sprite3, left, right) {
    const width = right.x - left.x;
    const stripCount = Math.max(1, Math.ceil(width / 2));
    const sourceWidth = sprite3.width / stripCount;
    for (let i = 0; i < stripCount; i++) {
      const t = (i + 0.5) / stripCount;
      const height = left.height + (right.height - left.height) * t;
      const floor = left.floor + (right.floor - left.floor) * t;
      const start = left.x + i * width / stripCount;
      const end = left.x + (i + 1) * width / stripCount;
      const drawLeft = i === 0 ? start : Math.floor(start);
      const drawRight = i === stripCount - 1 ? end : Math.ceil(end);
      context7.drawImage(
        sprite3,
        i * sourceWidth,
        0,
        sourceWidth,
        sprite3.height,
        drawLeft,
        floor - height,
        drawRight - drawLeft,
        height
      );
    }
  }
  function drawRoof(near2, far, frontWidth, direction, depth) {
    const nearEave = near2.floor - near2.height * 0.79;
    const farEave = far.floor - far.height * 0.79;
    const roofWidth = direction * frontWidth * 0.54;
    const rise = near2.height * 0.064 * depth;
    const farRise = rise * far.height / near2.height;
    function roofPoint(along, across) {
      const edgeX = near2.x + (far.x - near2.x) * along;
      const edgeY = nearEave + (farEave - nearEave) * along;
      const edgeRise = rise + (farRise - rise) * along;
      const crown = 4 * across * (1 - across);
      const roofY = edgeY - edgeRise * (across * 0.5 + crown);
      context7.lineTo(Math.round(edgeX - roofWidth * across), Math.round(roofY));
    }
    const light = context7.createLinearGradient(near2.x - roofWidth, nearEave - rise, near2.x, nearEave);
    light.addColorStop(0, "#31583e");
    light.addColorStop(0.48, "#6b925d");
    light.addColorStop(1, "#285b3d");
    context7.fillStyle = light;
    context7.strokeStyle = "#1e3325";
    context7.lineWidth = 2;
    context7.beginPath();
    roofPoint(0, 0.04);
    roofPoint(0, 0.28);
    roofPoint(0.02, 0.53);
    roofPoint(0.06, 0.82);
    roofPoint(0.11, 1);
    roofPoint(0.89, 1);
    roofPoint(0.94, 0.82);
    roofPoint(0.98, 0.53);
    roofPoint(1, 0.28);
    roofPoint(1, 0.04);
    context7.closePath();
    context7.fill();
    context7.stroke();
    context7.beginPath();
    roofPoint(0.12, 0.56);
    roofPoint(0.88, 0.56);
    context7.strokeStyle = "#8cac77";
    context7.lineWidth = 1;
    context7.stroke();
  }
  function maskForeground() {
    context7.globalCompositeOperation = "destination-out";
    for (const outline of foreground) {
      context7.beginPath();
      for (const [x, y] of outline) context7.lineTo(x, y);
      context7.closePath();
      context7.fill();
    }
    context7.globalCompositeOperation = "source-over";
  }
  async function startTram() {
    const [front, side] = await Promise.all([loadSprite("front"), loadSprite("side")]);
    const samples = sampleTrack();
    const tripLength = samples.at(-1).distance;
    const tripDuration = 1e3 * tripLength / pixelsPerSecond;
    const startDistance = samples[5 * 16].distance;
    const exitDistance = samples[15 * 16].distance;
    const foregroundDistance = samples[7 * 16].distance;
    let lastFrame = -Infinity;
    let request2;
    let elapsed = 0;
    let previousTime;
    let bellCycle = -1;
    const cycleDuration = tripDuration + offscreenPause;
    const bellDistance = exitDistance - pixelsPerSecond * 0.95;
    function pointAt(distance2) {
      const index = Math.max(1, samples.findIndex((sample) => sample.distance >= distance2));
      const previous = samples[Math.max(0, index - 1)];
      const next = samples[Math.max(1, index)];
      const fraction = (distance2 - previous.distance) / (next.distance - previous.distance);
      return {
        x: previous.x + (next.x - previous.x) * fraction,
        y: previous.y + (next.y - previous.y) * fraction
      };
    }
    function render(distance2) {
      context7.clearRect(0, 0, canvas5.width, canvas5.height);
      if (distance2 > tripLength) return;
      const { x, y } = pointAt(distance2);
      const depth = Math.max(-0.55, Math.min(1, (distance2 - startDistance) / (exitDistance - startDistance)));
      const height = 89 + depth * 77;
      const frontFloor = y + height * 0.022;
      const approach = Math.max(0, Math.min(1, (distance2 - startDistance) / 45));
      const back = pointAt(distance2 - height * (0.7 + 0.28 * approach));
      const yaw = Math.atan2(x - back.x, Math.max(1, (y - back.y) * 1.55));
      const turn = Math.sin(yaw);
      const frontWidth = height * (front.width / front.height) * (0.83 + 0.32 * Math.cos(yaw));
      const sideDirection = Math.sign(-turn);
      const near2 = { x: x + sideDirection * frontWidth * 0.32, floor: frontFloor, height: height * 1.06 };
      const farX = back.x + sideDirection * frontWidth * 0.43;
      const exposedWidth = sideDirection * (farX - x) - frontWidth / 2;
      if (exposedWidth > 6) {
        const depth2 = Math.min(1, (exposedWidth - 6) / 32) ** 2;
        const rearOffset = Math.max(-height * 0.27, Math.min(height * 0.27, back.y - y));
        const far = {
          x: farX - sideDirection * 6 * (1 - depth2),
          floor: frontFloor + rearOffset * depth2,
          height: near2.height - height * (0.03 + 0.2 * Math.abs(turn)) * depth2
        };
        drawRoof(near2, far, frontWidth, sideDirection, depth2);
        drawSide(side, sideDirection > 0 ? near2 : far, sideDirection > 0 ? far : near2);
      }
      context7.drawImage(front, x - frontWidth / 2, frontFloor - height, frontWidth, height);
      if (distance2 < foregroundDistance) maskForeground();
    }
    function animate(now) {
      request2 = requestAnimationFrame(animate);
      if (document.hidden) {
        previousTime = void 0;
        return;
      }
      elapsed += Math.min(now - (previousTime ?? now), 100);
      previousTime = now;
      if (now - lastFrame < 33) return;
      lastFrame = now;
      const cycle = Math.floor(elapsed / cycleDuration);
      const distance2 = elapsed % cycleDuration * pixelsPerSecond / 1e3;
      if (cycle !== bellCycle && distance2 >= bellDistance) {
        bellCycle = cycle;
        bell.play();
      }
      render(distance2);
    }
    function update() {
      cancelAnimationFrame(request2);
      bell.stop();
      bellCycle = -1;
      context7.clearRect(0, 0, canvas5.width, canvas5.height);
      if (title4.hidden) return;
      if (reducedMotion6.matches) {
        render(startDistance);
      } else {
        elapsed = 0;
        previousTime = void 0;
        lastFrame = -Infinity;
        request2 = requestAnimationFrame(animate);
      }
    }
    new MutationObserver(update).observe(title4, { attributes: true, attributeFilter: ["hidden"] });
    reducedMotion6.addEventListener("change", update);
    update();
  }
  if (context7) startTram().catch(() => context7.clearRect(0, 0, canvas5.width, canvas5.height));
})();
