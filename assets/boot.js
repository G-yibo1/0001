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
    const [background, ground, walker, street2, vignette, ...cloudImages] = await Promise.all([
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
    layers.drawImage(street2, 0, 433);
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

  // game/office/portraits.js
  async function drawPose(selector, file) {
    const sprite3 = document.querySelector(selector);
    const context7 = sprite3.getContext("2d");
    if (!context7) return;
    const portrait2 = new Image();
    portrait2.src = "assets/" + file;
    await portrait2.decode();
    context7.drawImage(portrait2, 0, 0);
  }
  var portraitsReady = Promise.all([
    drawPose(".female-front", "characters/character-female-front.png"),
    drawPose(".office-player-sprite", "office/office-player-back.png")
  ]).catch((error) => console.error("\u5973\u751F\u5F62\u8C61\u52A0\u8F7D\u5931\u8D25\u3002", error));

  // game/office/office.js
  var office = document.querySelector("#office-scene");
  var player = office.querySelector(".office-player");
  var sprite = player.querySelector("canvas");
  var context2 = sprite.getContext("2d");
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
    { speaker: "teacher", line: "....\u6765\u62A5\u9053\u7684\u5427" },
    { speaker: "teacher", line: "\u55EF...\u53EB\u6211Mr. \u9A6C\u5C31\u597D..." },
    { speaker: "player", line: "\u597D\u7684\uFF0CMr.\u9A6C\uFF0C\u6211\u9700\u8981\u51C6\u5907\u4EC0\u4E48\u6750\u6599..." },
    { speaker: "teacher", line: "\u2026\u2026" },
    { speaker: "teacher", line: "\u4F60\u62FF\u7740\u4F60\u7684offer\u53BB\u9009\u5BBF\u820D\u5C31\u597D..." },
    { speaker: "player", line: "offer\u2026" },
    { speaker: "player", line: "\u8C22\u8C22\u4F60\uFF0CMr.\u9A6C..." },
    { speaker: "player", line: "\u6211\u4ECA\u5929\u521A\u6765\uFF0C\u6709\u70B9\u7D27\u5F20..." },
    { speaker: "player", reaction: "sweat" },
    { speaker: "teacher", line: "\u7B2C\u4E00\u5929\u90FD\u8FD9\u6837..." },
    { speaker: "teacher", line: "\u9009\u597D\u5BBF\u820D\u591A\u51FA\u53BB\u8D70\u8D70..." },
    { speaker: "teacher", line: "......" },
    { speaker: "teacher", line: "\u591A\u8BFB\u4E66\uFF0C\u591A\u770B\u62A5..." },
    { speaker: "teacher", line: "......\u5C11\u5403\u96F6\u98DF...\u591A\u7761\u89C9" },
    { speaker: "teacher", reaction: "sleep" },
    { speaker: "teacher", line: "\u6709\u52A9\u4E8E\u5FC3\u91CC\u5065\u5EB7..." },
    { speaker: "player", line: "...\u597D\u7684\uFF0CMr.\u9A6C" },
    { speaker: "player", reaction: "sweat" },
    { speaker: "teacher", line: "\u5662\u5BF9\u4E86..." },
    { speaker: "teacher", line: "\uFF08\u5DEE\u70B9\u5FD8\u4E86\uFF09\u8FD9\u4E2A\u7ED9\u4F60..." },
    { speaker: "teacher", line: "\u8FD9\u4E2A\u662F\u65B0\u751F\u624B\u5E10\u672C...\u6BCF\u4E2A\u4EBA\u90FD\u6709" },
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
    { speaker: "teacher", line: "......" },
    { speaker: "player", reaction: "question" },
    { speaker: "teacher", line: "\u624B\u5E10\u6536\u5230\u80CC\u5305\u91CC\u4E4B\u540E\uFF0C\u4F1A\u4E00\u76F4\u5728\u7B2C\u4E00\u683C\u3002" },
    { speaker: "teacher", line: "\u2026\u2026" },
    { speaker: "teacher", line: "\u8FD9\u6837...\u4E0D\u7528\u62C5\u5FC3\u627E\u4E0D\u5230\u624B\u5E10" },
    { speaker: "teacher", reaction: "smile" },
    { speaker: "player", reaction: "smile" },
    { speaker: "teacher", line: "\u4F60\u4E5F\u53EF\u4EE5\u5728\u754C\u9762\u53F3\u8FB9\u627E\u5230\u624B\u5E10\u5462..." },
    { speaker: "teacher", line: "\u5F88\u597D\u627E\u7684..." },
    { speaker: "player", line: "\u8C22\u8C22\u4F60\uFF0CMr.\u9A6C..." },
    { speaker: "player", reaction: "smile" },
    { speaker: "player", line: "\uFF08Mr.\u9A6C\u597D\u8D34\u5FC3...\uFF09" },
    { speaker: "player", reaction: "heart" },
    { speaker: "teacher", line: "\u624B\u5E10\u91CC\u9762\u8FD8\u6709HK\u5730\u56FE\u3002" },
    { speaker: "teacher", line: "......\u5F88\u8D34\u5FC3\u7684\u8BBE\u8BA1..." },
    { speaker: "teacher", line: "\uFF08\u563F\u563F\uFF09\u8FD9\u53EF\u662F\u6211\u8BBE\u8BA1\u7684..." },
    { speaker: "teacher", reaction: "smile" },
    { speaker: "player", line: "......" },
    { speaker: "player", reaction: "sweat" },
    { speaker: "teacher", line: "\u8981\u627E\u8DEF\u5C31\u6253\u5F00\u5730\u56FE......" },
    { speaker: "teacher", line: "......\u8FD9\u6837\u5C31\u4E0D\u4F1A\u8FF7\u8DEF" },
    { speaker: "teacher", reaction: "smile" },
    { speaker: "teacher", line: "\u51FA\u95E8\u8BB0\u5F97\u7559\u610F\u65F6\u95F4......" },
    { speaker: "teacher", line: "......" },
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
  function skipOffice() {
    playback?.abort();
  }
  office.querySelector("#office-skip").addEventListener("click", skipOffice);
  window.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || office.hidden || !playback) return;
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
    context2.clearRect(0, 0, width, height);
    context2.drawImage(gait, frame2 * width, row * height, width, height, 0, 0, width, height);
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
      idle = context2.getImageData(0, 0, sprite.width, sprite.height);
    } catch {
      idle = null;
    }
    await walkPath(doorwayPosition, counterPosition, 2950, 11, 0);
    if (idle) context2.putImageData(idle, 0, 0);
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
      clearTimeout(autoAdvance);
      dialogue.hidden = true;
      for (const bubble of Object.values(reactionBubbles)) bubble.hidden = true;
      finishDialogue = void 0;
      playback = void 0;
    }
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
  function showHudForScene(scene4) {
    const location = scene4.dataset.location || "";
    locationLabel.textContent = location;
    locationLabel.hidden = !location;
    toolbar.hidden = !scene4.hasAttribute("data-show-toolbar");
    journalButton.hidden = !scene4.hasAttribute("data-journal");
    journalArtwork.hidden = !journalButton.hidden;
    hud.hidden = locationLabel.hidden && toolbar.hidden;
    if (hud.hidden) return;
    hud.style.setProperty("--hud-ratio", getComputedStyle(scene4).getPropertyValue("--scene-ratio").trim() || "960 / 544");
  }

  // game/dorm/dorm.js
  var dorm = document.querySelector("#dorm-scene");
  var choices = [...dorm.querySelectorAll("[data-dorm]")];
  var preview = dorm.querySelector("#dorm-preview-art");
  var status = dorm.querySelector("#dorm-preview-status");
  var moveIn = dorm.querySelector("#dorm-move-in");
  var residence = document.querySelector("#residence-scene");
  var residenceArt = residence.querySelector("#residence-art");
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
    preview.parentElement.hidden = true;
    status.textContent = "";
    preview.alt = choice.textContent + "\u5BBF\u820D\u9884\u89C8 \xB7 " + residenceName;
    preview.src = "assets/dorms/" + choice.dataset.dorm + ".png";
    try {
      await preview.decode();
      if (version !== selectionVersion) return;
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
  function prepareDorm(name) {
    residenceName = (name || "\u5C0F\u9EDB") + "\u7684\u5BBF\u820D";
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
  var MUTED = "grayscale(1) brightness(.92) contrast(.96)";
  function fillSurroundingArt(context7, x, y, width, height, isOverview) {
    const right = x + width;
    const bottom = y + height;
    const source = context7.getImageData(0, 0, right + 300, bottom + 45);
    const fill = context7.createImageData(width, height);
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
    context7.putImageData(fill, x, y);
  }
  function paintPlaque(context7, image, bounds, imageScaleX, imageScaleY, isOverview, muted) {
    const [left, top, right, bottom] = bounds.map((value) => value * pixelRatio);
    const width = right - left;
    const height = bottom - top;
    fillSurroundingArt(context7, left, top, width + 5, height + 3, isOverview);
    context7.save();
    if (muted) context7.filter = MUTED;
    context7.drawImage(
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
    context7.restore();
  }
  var inactivePlaqueBounds = {
    "hong-kong": [
      [258.8, 107.8, 359.6, 143.6],
      // 新界西
      [590.6, 97.1, 692.1, 132.2],
      // 新界东
      [104.6, 327.4, 263.1, 360.5],
      // 大屿山及离岛
      [501.4, 342.1, 618.4, 377.9]
      // 港岛区
    ],
    kowloon: [
      [107.3, 119.8, 202.1, 155.7],
      // 深水埗
      [360, 60.9, 454.2, 97.4],
      // 九龙塘
      [636.8, 72.3, 729.7, 107.4],
      // 黄大仙
      [335.2, 179.4, 409.9, 215.2],
      // 旺角
      [522.2, 200.2, 614.4, 236],
      // 九龙城
      [181.7, 227.6, 267.8, 262.8],
      // 油麻地
      [720.6, 247, 796, 282.9],
      // 观塘
      [127.4, 295.2, 196.7, 331.1]
      // 佐敦
    ]
  };
  function muteInactivePlaques(context7, canvas6, image, map2) {
    const boxes = inactivePlaqueBounds[map2];
    if (!boxes) return;
    const scaleX = image.naturalWidth / canvas6.width;
    const scaleY = image.naturalHeight / canvas6.height;
    context7.save();
    context7.filter = MUTED;
    for (const [left, top, right, bottom] of boxes) {
      const x = left * pixelRatio;
      const y = top * pixelRatio;
      const width = (right - left) * pixelRatio;
      const height = (bottom - top) * pixelRatio;
      context7.drawImage(
        image,
        x * scaleX,
        y * scaleY,
        width * scaleX,
        height * scaleY,
        x,
        y,
        width,
        height
      );
    }
    context7.restore();
  }
  function muteBox(context7, canvas6, image, [left, top, right, bottom]) {
    const scaleX = image.naturalWidth / canvas6.width;
    const scaleY = image.naturalHeight / canvas6.height;
    const x = left * pixelRatio;
    const y = top * pixelRatio;
    const width = (right - left) * pixelRatio;
    const height = (bottom - top) * pixelRatio;
    context7.save();
    context7.filter = MUTED;
    context7.drawImage(
      image,
      x * scaleX,
      y * scaleY,
      width * scaleX,
      height * scaleY,
      x,
      y,
      width,
      height
    );
    context7.restore();
  }
  function redrawTitlePlaque(context7, canvas6, image, map2, muted) {
    const [left, top, right, bottom] = titleBounds[map2].map((value) => value * pixelRatio);
    context7.drawImage(image, 0, 0, canvas6.width, canvas6.height);
    paintPlaque(
      context7,
      image,
      titleBounds[map2],
      image.naturalWidth / canvas6.width,
      image.naturalHeight / canvas6.height,
      map2 === "hong-kong",
      muted
    );
    context7.clearRect(0, 0, canvas6.width, top);
    context7.clearRect(0, top, left, bottom + 3 - top);
    context7.clearRect(right + 5, top, canvas6.width - right - 5, bottom + 3 - top);
    context7.clearRect(0, bottom + 3, canvas6.width, canvas6.height - bottom - 3);
  }
  function drawMapPlaques(canvas6, image, map2, options = {}) {
    const context7 = canvas6.getContext("2d", { willReadFrequently: true });
    if (!context7) return;
    context7.clearRect(0, 0, canvas6.width, canvas6.height);
    const muteTitle = options.muteTitle === true;
    try {
      redrawTitlePlaque(context7, canvas6, image, map2, muteTitle);
    } catch {
      context7.clearRect(0, 0, canvas6.width, canvas6.height);
      if (muteTitle) muteBox(context7, canvas6, image, titleBounds[map2]);
    }
    muteInactivePlaques(context7, canvas6, image, map2);
    canvas6.hidden = false;
  }

  // game/hud/journal.js
  var journal = document.querySelector("#journal");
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
  var taskButtons = [...tasks.querySelectorAll("[data-task]")];
  var taskTitle = tasks.querySelector("#journal-task-title");
  var taskDescription = tasks.querySelector("#journal-task-description");
  var taskGoal = tasks.querySelector("#journal-task-goal");
  var taskReward = tasks.querySelector("#journal-task-reward");
  var reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  var taskDetails = {
    office: ["\u5230\u5B66\u6821\u529E\u516C\u5BA4\u5411 Mr. \u9A6C\u62A5\u5230\u3002", "\u5B8C\u6210\u529E\u516C\u5BA4\u5BF9\u8BDD", "\u65B0\u751F\u624B\u5E10"],
    dorm: ["\u6311\u9009\u559C\u6B22\u7684\u5BBF\u820D\uFF0C\u5B89\u987F\u4E0B\u6765\u3002", "\u70B9\u51FB\u300C\u9886\u5305\u5165\u4F4F\u300D", ""],
    journal: ["\u6253\u5F00\u53F3\u4FA7\u5DE5\u5177\u680F\u91CC\u7684\u624B\u5E10\u3002", "\u6253\u5F00\u624B\u5E10\u5F39\u7A97", ""],
    map: ["\u4ECE\u9999\u6E2F\u5730\u56FE\u9009\u4E00\u4E2A\u5730\u533A\uFF0C\u770B\u770B\u90A3\u91CC\u6709\u4EC0\u4E48\u3002", "\u67E5\u770B\u4EFB\u610F\u4E00\u5F20\u5730\u533A\u5730\u56FE", ""]
  };
  var activeRegion;
  var mapRequest = 0;
  var viewedRegion = false;
  var overviewReady;
  function selectTask(button) {
    for (const item of taskButtons) {
      item.setAttribute("aria-pressed", String(item === button));
    }
    const [description, goal, reward] = taskDetails[button.dataset.task];
    const complete = button.dataset.task !== "map" || viewedRegion;
    taskTitle.textContent = button.querySelector(".journal-task-name").textContent;
    taskDescription.textContent = description;
    taskGoal.textContent = (complete ? "\u5DF2\u5B8C\u6210 \xB7 " : "\u5F85\u5B8C\u6210 \xB7 ") + goal;
    taskReward.textContent = reward || "\u6682\u65E0\u5956\u52B1";
  }
  for (const button of taskButtons) {
    button.addEventListener("click", () => selectTask(button));
  }
  function selectPage(page2) {
    book.dataset.page = page2;
    map.hidden = page2 !== "map";
    tasks.hidden = page2 !== "tasks";
    status2.textContent = "";
    for (const tab of tabs.slice(0, 2)) {
      tab.setAttribute("aria-pressed", String(tab.dataset.journalTab === page2));
    }
    if (page2 === "tasks") {
      selectTask(tasks.querySelector('[aria-pressed="true"]'));
    }
  }
  for (const tab of tabs) {
    tab.addEventListener("click", () => {
      const page2 = tab.dataset.journalTab;
      if (page2 === "map" || page2 === "tasks") {
        selectPage(page2);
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
    resetMap();
    journal.close();
    toggle.setAttribute("aria-expanded", "false");
    if (restoreFocus) toggle.focus({ preventScroll: true });
  }
  function setJournalScene(scene4) {
    if (scene4.hasAttribute("data-journal")) scene4.append(journal);
  }
  function bindStreetEntry(enterStreet) {
    tsimShaTsui.addEventListener("click", enterStreet);
  }
  function openJournal() {
    overviewReady ?? (overviewReady = overviewImage.decode().then(() => drawMapPlaques(overviewCanvas, overviewImage, "hong-kong")).catch(() => {
      overviewReady = void 0;
    }));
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
  document.addEventListener("click", (event) => {
    if (journal.open && !book.contains(event.target) && !toggle.contains(event.target)) {
      closeJournal(true);
    }
  });
  async function fade(panel) {
    if (reducedMotion.matches) return;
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
      regionLocked.hidden = developed;
      try {
        await regionImage.decode();
      } catch {
        if (request2 === mapRequest) status2.textContent = "\u5730\u533A\u5730\u56FE\u6682\u4E0D\u53EF\u7528";
        return;
      }
      if (request2 !== mapRequest) return;
      try {
        drawMapPlaques(regionCanvas, regionImage, regionKey, { muteTitle: !developed });
      } catch {
        regionCanvas.getContext("2d").clearRect(0, 0, regionCanvas.width, regionCanvas.height);
      }
      await fade(overview);
      if (request2 !== mapRequest) return;
      activeRegion = button;
      overview.hidden = true;
      tsimShaTsui.hidden = !developed;
      region.hidden = false;
      viewedRegion = true;
      tasks.querySelector('[data-task="map"] .journal-check').textContent = "\u2713";
      if (!map.hidden) regionBack.focus({ preventScroll: true });
    });
  }
  regionBack.addEventListener("click", returnToOverview);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Tab" && !event.shiftKey && !event.altKey && !event.metaKey && !event.ctrlKey && !event.repeat && !toggle.hidden && !journal.open) {
      event.preventDefault();
      openJournal();
      return;
    }
    if (event.key !== "Escape" || !journal.open) return;
    event.preventDefault();
    if (!map.hidden && !region.hidden) returnToOverview();
    else closeJournal(true);
  });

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
    { name: "hat", frames: 5, left: 26, right: 102, x: 1050, feet: 731, speed: 43, artDirection: 1, bubble: "\u2661" },
    { name: "executive", frames: 5, left: 21, right: 106, x: 555, feet: 764, speed: 55, artDirection: 1, bubble: "\u2026" },
    { name: "lawyer", frames: 5, left: 21, right: 106, x: 2034, feet: 737, speed: 49, artDirection: 1, bubble: "\u266A" },
    { name: "shopper", frames: 3, left: 9, right: 118, x: 1535, feet: 767, speed: -33, artDirection: -1, bubble: "\u266A" },
    { name: "grandfather", frames: 3, left: 18, right: 109, x: 2895, feet: 745, speed: -29, artDirection: -1, bubble: "\uFF01" }
  ];

  // game/levels/tsim-sha-tsui/street-motion.js
  var reducedMotion2 = matchMedia("(prefers-reduced-motion: reduce)");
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
  function trace(context7, points, scale, x = 0, y = 0) {
    context7.beginPath();
    for (const [px, py] of points) context7.lineTo(px * scale - x, py * scale - y);
    context7.closePath();
  }
  function extractBoat(base, source, boat, scale, wakeBottom) {
    const minX = Math.floor(Math.min(...boat.points.map((point) => point[0])) * scale);
    const minY = Math.floor(Math.min(...boat.points.map((point) => point[1])) * scale);
    const width = Math.ceil(Math.max(...boat.points.map((point) => point[0])) * scale) - minX;
    const height = Math.ceil(Math.max(...boat.points.map((point) => point[1])) * scale) - minY;
    const sprite3 = layer(width, height);
    const context7 = sprite3.getContext("2d");
    trace(context7, boat.points, scale, minX, minY);
    context7.clip();
    context7.drawImage(source, -minX, -minY);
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
    return { scenery, still: source, base, clouds: clouds2, boats, ripples, foliage };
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
  function drawWrapped(context7, viewportWidth, worldWidth, image, x, y, width, height) {
    for (let left = wrap(x, worldWidth) - worldWidth; left < viewportWidth; left += worldWidth) {
      if (left + width > 0) context7.drawImage(image, Math.round(left), y, width, height);
    }
  }
  function drawStreetMotion(context7, canvas6, motion2, camera, worldWidth, elapsed) {
    const { still, base, clouds: clouds2, boats = [], ripples = [], foliage = [], flat } = motion2;
    const scale = canvas6.height / base.height;
    const time = elapsed / 1e3;
    drawWrapped(
      context7,
      canvas6.width,
      worldWidth,
      reducedMotion2.matches || flat ? still : base,
      -camera,
      0,
      worldWidth,
      canvas6.height
    );
    if (reducedMotion2.matches || flat || !clouds2) return;
    drawWrapped(
      context7,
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
      context7.globalAlpha = 0.09 + 0.13 * (1 + Math.sin(time * 2.3 + phase));
      context7.fillStyle = wobble > 0 ? "#e6f7ff" : "#126db9";
      for (let left = point - worldWidth; left < canvas6.width; left += worldWidth) {
        if (left + width <= 0) continue;
        const height = Math.round(y * scale);
        const displacement = Math.round(wobble * 2);
        if (displacement) {
          context7.drawImage(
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
        context7.fillRect(Math.round(left), Math.round(height + wobble), width, 1);
      }
    }
    context7.globalAlpha = 1;
    for (const { sprite: sprite3, x, y, speed } of boats) {
      drawWrapped(
        context7,
        canvas6.width,
        worldWidth,
        sprite3,
        x * scale - camera - time * speed,
        Math.round(y * scale + Math.sin(time * 1.2 + x) * 1.2),
        Math.round(sprite3.width * scale),
        Math.round(sprite3.height * scale)
      );
    }
    for (const { sprite: sprite3, x, y, phase } of foliage) {
      const sway = Math.round(Math.sin(time * 1.55 + phase) * 1.35);
      if (!sway) continue;
      drawWrapped(
        context7,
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

  // game/levels/tsim-sha-tsui/street-pedestrians.js
  var reducedMotion3 = matchMedia("(prefers-reduced-motion: reduce)");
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
    const context7 = sprite3.getContext("2d");
    const offsets = [0, 1, 0, -2, -1];
    for (const [frame2, offset] of offsets.entries()) {
      context7.save();
      context7.translate(frame2 * 128 + offset, 0);
      context7.fillStyle = "#241a1b";
      context7.beginPath();
      context7.moveTo(33, 41);
      context7.lineTo(45, 36);
      context7.lineTo(63, 37);
      context7.lineTo(67, 43);
      context7.lineTo(61, 61);
      context7.lineTo(56, 67);
      context7.lineTo(54, 88);
      context7.lineTo(50, 100);
      context7.lineTo(38, 104);
      context7.lineTo(29, 101);
      context7.lineTo(29, 91);
      context7.lineTo(33, 76);
      context7.lineTo(35, 61);
      context7.lineTo(33, 53);
      context7.closePath();
      context7.fill();
      context7.restore();
    }
    context7.drawImage(sheet, 0, 0);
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
  function drawBubble(context7, x, y, character2) {
    context7.fillStyle = "#744628";
    context7.fillRect(x - 12, y - 9, 24, 18);
    context7.fillRect(x - 4, y + 9, 5, 4);
    context7.fillStyle = "#fff5dc";
    context7.fillRect(x - 10, y - 7, 20, 14);
    context7.fillRect(x - 3, y + 6, 3, 4);
    context7.fillStyle = "#634026";
    context7.font = "bold 11px system-ui, sans-serif";
    context7.textAlign = "center";
    context7.textBaseline = "middle";
    context7.fillText(character2, x, y + 1);
  }
  function drawPedestrians(context7, canvas6, sheets, camera, length, time, inFront, playerHeight) {
    const seconds = reducedMotion3.matches ? 0 : time / 1e3;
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
      context7.save();
      context7.translate(x, walker.feet);
      context7.scale(Math.sign(speed) * walker.artDirection, 1);
      context7.drawImage(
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
      context7.restore();
      if (!reducedMotion3.matches && (seconds + index * 3.7) % (19 + index * 1.7) > 17.5 + index * 1.7) {
        drawBubble(context7, x, walker.feet - height - 14, walker.bubble);
      }
    }
  }

  // game/levels/tsim-sha-tsui/street.js
  var scene = document.querySelector("#tsim-sha-tsui-scene");
  var canvas2 = scene.querySelector("canvas");
  var context3 = canvas2.getContext("2d");
  var balloon = scene.querySelector("#street-balloon");
  var journal2 = document.querySelector("#journal");
  var balloonHeart = balloon.querySelector(".street-balloon-heart");
  var walkKeys = /* @__PURE__ */ new Set(["KeyA", "KeyD"]);
  var playerScale = 0.22;
  var playerSpriteHeight = { male: 414, female: 406 };
  var walkSpeed = 166;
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
    timeOffset: 0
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
  async function prepareStreet(gender) {
    const [sheet, motion2, pedestrians] = await Promise.all([getSprite(gender), prepareStreetMotion(), loadPedestrians()]);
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
    context3.drawImage(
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
  function positionBalloon(camera) {
    const balloonWorldX2 = balloonWorldPosition * streetWidth;
    const x = wrap(balloonWorldX2 - camera + 55, streetWidth) - 55;
    balloon.hidden = x > canvas2.width + 55;
    if (!balloon.hidden) balloon.style.setProperty("--balloon-x", `${100 * x / canvas2.width}%`);
  }
  balloon.addEventListener("click", () => {
    if (journal2.open) return;
    balloonHeart.classList.remove("is-bouncing");
    void balloonHeart.offsetWidth;
    balloonHeart.classList.add("is-bouncing");
    clearTimeout(heartTimeout);
    heartTimeout = setTimeout(() => balloonHeart.classList.remove("is-bouncing"), 780);
  });
  function frame(now) {
    if (scene.hidden) return;
    if (updateClock(now)) {
      stopWalking();
      returnToDorm();
      return;
    }
    request = requestAnimationFrame(frame);
    const delta = Math.max(0, Math.min(0.05, (now - previousFrame) / 1e3));
    previousFrame = Math.max(now, previousFrame);
    const paused = document.body.classList.contains("story-paused");
    const keyboard = paused ? 0 : Number(held.has("KeyD")) - Number(held.has("KeyA"));
    const sprinting = !paused && (held.has("ShiftLeft") || held.has("ShiftRight"));
    const speed = sprinting ? walkSpeed * sprintMultiplier : walkSpeed;
    const remaining = target === void 0 ? 0 : target - distance;
    const direction = keyboard || Math.sign(remaining);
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
    const camera = Math.round(distance - canvas2.width / 2);
    streetLive.distance = distance;
    streetLive.streetWidth = streetWidth;
    streetLive.camera = camera;
    streetLive.moving = moving;
    streetLive.facing = facing;
    const time = Math.max(0, now - clockStart);
    drawStreetMotion(context3, canvas2, streetMotion, camera, streetWidth, time);
    const playerHeight = Math.round(playerSpriteHeight[avatar] * playerScale);
    drawPedestrians(context3, canvas2, people, camera, streetWidth, time, false, playerHeight);
    drawPlayer(moving);
    drawPedestrians(context3, canvas2, people, camera, streetWidth, time, true, playerHeight);
    positionBalloon(camera);
  }
  function startStreet(onCurfew) {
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
    clockStart = previousFrame = performance.now();
    updateClock(clockStart);
    frame(clockStart);
  }
  function stopStreet() {
    cancelAnimationFrame(request);
    stopWalking();
    streetLive.active = false;
    window.dispatchEvent(new CustomEvent("hong-kong-diary:street-leave"));
  }
  window.hongKongStreet = streetLive;
  function stopWalking() {
    held.clear();
    target = void 0;
  }
  document.addEventListener("keydown", (event) => {
    if (scene.hidden || journal2.open || event.altKey || event.ctrlKey || event.metaKey || document.body.classList.contains("story-paused")) return;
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
  canvas2.addEventListener("click", (event) => {
    if (journal2.open) return;
    const rect = canvas2.getBoundingClientRect();
    const offset = (event.clientX - rect.left) * canvas2.width / rect.width - canvas2.width / 2;
    target = Math.abs(offset) < 9 ? void 0 : distance + offset;
  });

  // game/core/scenes.js
  var opening2 = document.querySelector("#opening-scene");
  var title = document.querySelector("#title-scene");
  var character = document.querySelector("#character-scene");
  var office2 = document.querySelector("#office-scene");
  var officeArt = document.querySelector("#office-art");
  var dorm2 = document.querySelector("#dorm-scene");
  var dormHeading = document.querySelector("#dorm-heading");
  var residence2 = document.querySelector("#residence-scene");
  var street = document.querySelector("#tsim-sha-tsui-scene");
  var daybreak = document.querySelector("#daybreak");
  var daybreakMessage = daybreak.querySelector(".daybreak-message");
  var exit = document.querySelector("#exit-scene");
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
  var storageKey = "hong-kong-diary:character";
  var avatar2 = "female";
  var currentScene = opening2;
  var transitioning = false;
  var day = 1;
  async function showScene(scene4, focusTarget, prepare, fadeOutgoing = true) {
    if (transitioning || scene4 === currentScene) return;
    transitioning = true;
    const outgoing = currentScene;
    closeJournal();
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
      if (outgoing === opening2) opening2.dispatchEvent(new Event("openingcomplete"));
      scene4.hidden = false;
      setJournalScene(scene4);
      showHudForScene(scene4);
      currentScene = scene4;
      if (scene4 === opening2) opening2.dispatchEvent(new Event("openingstart"));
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
    showScene(character, avatarButtons.find((button) => button.dataset.avatar === avatar2));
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
  window.addEventListener("keydown", (event) => {
    if (event.key !== "F1" && event.code !== "F1" || currentScene !== street) return;
    event.preventDefault();
    returnFromStreet();
  }, { capture: true });
  exitButton.addEventListener("click", () => showScene(exit, exitHeading));
  restartButton.addEventListener("click", returnToMenu);
  backButton.addEventListener("click", returnToMenu);
  character.addEventListener("keydown", (event) => {
    if (event.key === "Escape") returnToMenu();
  });
  form.addEventListener("reset", () => selectAvatar("female"));
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (transitioning || currentScene !== character) return;
    const name = nameInput.value.trim();
    const home = residenceInput.value.trim();
    try {
      localStorage.setItem(storageKey, JSON.stringify({ name, home, avatar: avatar2 }));
    } catch {
    }
    await showScene(opening2);
    try {
      day = 1;
      setGameDay(day);
      setGameTime(initialGameTime);
      await finishLoading(office2, office2, Promise.all([officeArt.decode(), officeReady]));
      await playOffice(name);
    } catch (error) {
      console.error("\u529E\u516C\u5BA4\u56FE\u7247\u52A0\u8F7D\u5931\u8D25\u3002", error);
      showCharacter();
      return;
    }
    await showScene(opening2);
    const dormBackdrop = dorm2.querySelector(".scene-art").decode().catch(() => {
    });
    await finishLoading(dorm2, dormHeading, Promise.all([dormBackdrop, prepareDorm(name)]));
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
  bindDormMoveIn(showScene);
  bindStreetEntry(async () => {
    if (transitioning || daybreak.open) return;
    if (currentScene === street) {
      closeJournal();
      street.focus({ preventScroll: true });
      return;
    }
    if (currentScene !== residence2) return;
    await showScene(opening2);
    try {
      await finishLoading(street, street, prepareStreet(avatar2));
      startStreet(beginNextDay);
    } catch (error) {
      console.error("\u5C16\u6C99\u5480\u8857\u666F\u52A0\u8F7D\u5931\u8D25\u3002", error);
      await showScene(residence2, residence2);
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
  }
  var menuArt = title.querySelector("img");
  finishLoading(title, void 0, menuArt.decode().catch(() => {
  })).catch(() => {
  });

  // game/core/cursor.js
  var cursor = document.querySelector("#game-cursor");
  var page = document.documentElement;
  var spritesReady = false;
  var position;
  function showCursor() {
    if (!spritesReady || !position) return;
    cursor.style.setProperty("--pointer-x", position.x + "px");
    cursor.style.setProperty("--pointer-y", position.y + "px");
    cursor.hidden = false;
    page.classList.add("game-cursor-visible");
  }
  function hideCursor() {
    position = void 0;
    cursor.hidden = true;
    page.classList.remove("game-cursor-visible");
  }
  function followPointer(event) {
    if (event.pointerType !== "mouse") {
      hideCursor();
      return;
    }
    position = { x: event.clientX, y: event.clientY };
    showCursor();
  }
  for (const type of ["pointerover", "pointermove", "pointerdown"]) {
    page.addEventListener(type, followPointer, { passive: true });
  }
  page.addEventListener("pointerleave", hideCursor);
  page.addEventListener("pointerout", (event) => {
    if (!event.relatedTarget) hideCursor();
  });
  page.addEventListener("pointercancel", hideCursor);
  window.addEventListener("blur", hideCursor);
  Promise.all(Array.from(cursor.querySelectorAll("img"), (image) => image.decode())).then(() => {
    spritesReady = true;
    showCursor();
  }).catch(() => {
  });

  // game/title/harbor.js
  var scene2 = document.querySelector("#title-scene");
  var water = scene2.querySelector(".harbor-water");
  var art2 = scene2.querySelector(".scene-art");
  var motion = matchMedia("(prefers-reduced-motion: reduce)");
  var context4 = water.getContext("2d");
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
    context4.drawImage(art2, 0, 0, width, height);
    const source = context4.getImageData(0, 0, width, height);
    context4.clearRect(0, 0, width, height);
    markPath(context4, coast, width, height);
    context4.globalCompositeOperation = "destination-out";
    for (const points of harborObjects) markPath(context4, points, width, height);
    context4.globalCompositeOperation = "source-over";
    const harbor = context4.getImageData(0, 0, width, height).data;
    context4.clearRect(0, 0, width, height);
    const frame2 = context4.createImageData(width, height);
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
      if (now - previous < 44) return;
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
      context4.putImageData(frame2, 0, 0);
    }
    function update() {
      cancelAnimationFrame(request2);
      if (scene2.hidden || motion.matches) {
        context4.clearRect(0, 0, width, height);
        return;
      }
      previous = -Infinity;
      request2 = requestAnimationFrame(draw);
    }
    new MutationObserver(update).observe(scene2, { attributes: true, attributeFilter: ["hidden"] });
    motion.addEventListener("change", update);
    update();
  }
  if (context4) prepareWater().catch(() => context4.clearRect(0, 0, water.width, water.height));

  // game/title/breeze.js
  var title2 = document.querySelector("#title-scene");
  var canvas3 = title2.querySelector(".title-breeze");
  var artwork = title2.querySelector(".scene-art");
  var context5 = canvas3.getContext("2d");
  var reducedMotion4 = matchMedia("(prefers-reduced-motion: reduce)");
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
    const source = context5.getImageData(x, y, width, height).data;
    const frame2 = context5.createImageData(width, height);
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
        const right = x + width === canvas3.width ? 1 : ease((width - col - 1) / 13);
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
      const position2 = Math.max(0, Math.min(width - 1, col - rowWave[row] * movement));
      const left = Math.floor(position2);
      const mix = position2 - left;
      const from = (row * width + left) * 4;
      const to = left < width - 1 ? from + 4 : from;
      for (let channel = 0; channel < 3; channel++) {
        frame2.data[index + channel] = source[from + channel] * (1 - mix) + source[to + channel] * mix;
      }
    }
    context5.putImageData(frame2, x, y);
  }
  async function startBreeze() {
    await artwork.decode();
    context5.drawImage(artwork, 0, 0, canvas3.width, canvas3.height);
    const patches = [
      ...palms.map((spec) => createPatch(spec, false)),
      ...flowerBeds.map((spec) => createPatch(spec, true))
    ];
    context5.clearRect(0, 0, canvas3.width, canvas3.height);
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
      context5.clearRect(0, 0, canvas3.width, canvas3.height);
      if (title2.hidden || reducedMotion4.matches) return;
      lastFrame = -Infinity;
      request2 = requestAnimationFrame(draw);
    }
    new MutationObserver(update).observe(title2, { attributes: true, attributeFilter: ["hidden"] });
    reducedMotion4.addEventListener("change", update);
    update();
  }
  if (context5) startBreeze().catch(() => context5.clearRect(0, 0, canvas3.width, canvas3.height));

  // game/title/tram.js
  var title3 = document.querySelector("#title-scene");
  var canvas4 = title3.querySelector(".title-tram");
  var context6 = canvas4.getContext("2d");
  var reducedMotion5 = matchMedia("(prefers-reduced-motion: reduce)");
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
      context6.drawImage(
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
      context6.lineTo(Math.round(edgeX - roofWidth * across), Math.round(roofY));
    }
    const light = context6.createLinearGradient(near2.x - roofWidth, nearEave - rise, near2.x, nearEave);
    light.addColorStop(0, "#31583e");
    light.addColorStop(0.48, "#6b925d");
    light.addColorStop(1, "#285b3d");
    context6.fillStyle = light;
    context6.strokeStyle = "#1e3325";
    context6.lineWidth = 2;
    context6.beginPath();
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
    context6.closePath();
    context6.fill();
    context6.stroke();
    context6.beginPath();
    roofPoint(0.12, 0.56);
    roofPoint(0.88, 0.56);
    context6.strokeStyle = "#8cac77";
    context6.lineWidth = 1;
    context6.stroke();
  }
  function maskForeground() {
    context6.globalCompositeOperation = "destination-out";
    for (const outline of foreground) {
      context6.beginPath();
      for (const [x, y] of outline) context6.lineTo(x, y);
      context6.closePath();
      context6.fill();
    }
    context6.globalCompositeOperation = "source-over";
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
    let startTime;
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
      context6.clearRect(0, 0, canvas4.width, canvas4.height);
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
      context6.drawImage(front, x - frontWidth / 2, frontFloor - height, frontWidth, height);
      if (distance2 < foregroundDistance) maskForeground();
    }
    function animate(now) {
      startTime ?? (startTime = now);
      request2 = requestAnimationFrame(animate);
      if (now - lastFrame < 33) return;
      lastFrame = now;
      const elapsed = (now - startTime) % (tripDuration + offscreenPause);
      render(elapsed * pixelsPerSecond / 1e3);
    }
    function update() {
      cancelAnimationFrame(request2);
      context6.clearRect(0, 0, canvas4.width, canvas4.height);
      if (title3.hidden) return;
      if (reducedMotion5.matches) {
        render(startDistance);
      } else {
        startTime = void 0;
        lastFrame = -Infinity;
        request2 = requestAnimationFrame(animate);
      }
    }
    new MutationObserver(update).observe(title3, { attributes: true, attributeFilter: ["hidden"] });
    reducedMotion5.addEventListener("change", update);
    update();
  }
  if (context6) startTram().catch(() => context6.clearRect(0, 0, canvas4.width, canvas4.height));

  // game/levels/tsim-sha-tsui/street-events.js
  var scene3 = document.querySelector("#tsim-sha-tsui-scene");
  var canvas5 = scene3?.querySelector("canvas");
  var layer2 = document.querySelector("#streetEventLayer");
  var prompt = document.querySelector("#l4Prompt");
  var l4Layer = document.querySelector("#l4Layer");
  var overlay = document.querySelector("#eventOverlay");
  var journalDialog = document.querySelector("#journal");
  var ART_H = 934;
  var NEAR_PAD = 74;
  var DONE_KEY = "hong-kong-diary:events-done";
  var EVENTS = [
    { id: "chongking", plaque: 0, label: "\u91CD\u6176\u5927\u5EC8", verb: "\u8D70\u8FDB\u91CD\u5E86\u5927\u53A6" },
    { id: "tea", plaque: 1, label: "\u7D05\u8336\u9910\u5EF3", verb: "\u8FDB\u5165\u7EA2\u8336\u51B0\u5BA4" },
    { id: "harbour", plaque: 2, label: "\u6D77\u6E2F\u57CE", verb: "\u8FDB\u5165\u6D77\u6E2F\u57CE" }
  ];
  var done = /* @__PURE__ */ new Set();
  try {
    localStorage.removeItem(DONE_KEY);
  } catch {
  }
  var near = null;
  var busy = false;
  var oldStreet = false;
  var kalingArmed = true;
  var SCAM_TIME = 10 * 3600 + 30 * 60;
  var SCAM_WALK_AFTER = 2;
  var scamFired = false;
  var scamPending = false;
  var scamWalk = 0;
  var lastTick = 0;
  var marks = EVENTS.map((item) => {
    const bounds = highlightedPlaques[item.plaque];
    const el = document.createElement("div");
    el.className = "l4-sign";
    el.dataset.event = item.id;
    el.innerHTML = '<i class="l4-sign-alert" aria-hidden="true"></i>';
    el.setAttribute("role", "presentation");
    layer2?.appendChild(el);
    return { ...item, bounds, el };
  });
  var BALLOON_ZONE = 0.05;
  var BALLOON_TRIGGER = 0.034;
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
    if (canvas5) canvas5.style.filter = on ? "saturate(.45) contrast(.96) brightness(.93)" : "";
  }
  function setPrompt(text) {
    if (!prompt) return;
    if (text) {
      prompt.innerHTML = text;
      prompt.classList.add("is-on");
    } else {
      prompt.classList.remove("is-on");
    }
  }
  function paintMark(mark, camera, scale, width) {
    const k = canvas5.clientWidth / canvas5.width;
    const [left, top, right, bottom] = mark.bounds;
    const worldLeft = left * scale;
    const w = (right - left) * scale;
    const h = (bottom - top) * scale;
    let x = ((worldLeft - camera) % width + width) % width;
    const onScreen = x < canvas5.width;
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
    const scale = canvas5.height / ART_H;
    const width = streetLive.streetWidth;
    const camera = streetLive.camera;
    let best = null;
    for (const mark of marks) {
      const [left, , right] = mark.bounds;
      const center = (left + right) / 2 * scale;
      const gap = wrapDistance(streetLive.distance, center, width);
      const reach = (right - left) / 2 * scale + NEAR_PAD;
      const sx = paintMark(mark, camera, scale, width);
      const hit = gap <= reach && sx !== null;
      mark.el.classList.toggle("is-near", hit && !busy);
      mark.el.classList.toggle("is-done", done.has(mark.id) && !hit);
      if (hit && (!best || gap < best.gap)) best = { mark, gap };
    }
    return best;
  }
  function tick() {
    requestAnimationFrame(tick);
    if (!scene3 || scene3.hidden) {
      setPrompt("");
      return;
    }
    const now = performance.now();
    const dt = lastTick ? Math.min(0.08, (now - lastTick) / 1e3) : 0;
    lastTick = now;
    const scamDue = !scamFired && streetLive.time >= SCAM_TIME;
    if (busy) {
      if (scamDue && !scamPending) {
        scamPending = true;
        scamWalk = 0;
      }
      return;
    }
    if (journalDialog?.open) {
      setPrompt("");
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
    const best = nearest();
    near = best ? best.mark : null;
    let balloonNear = false;
    if (streetLive.streetWidth > 0 && !done.has("kaling")) {
      const width = streetLive.streetWidth;
      const gap = wrapDistance(streetLive.distance, balloonWorldX(), width);
      if (!kalingArmed && gap > width * BALLOON_ZONE * 1.8) kalingArmed = true;
      balloonNear = kalingArmed && gap < width * BALLOON_ZONE;
      setGloom(balloonNear && !near);
      if (kalingArmed && gap < width * BALLOON_TRIGGER) {
        openEvent("kaling");
        return;
      }
    } else {
      setGloom(false);
    }
    if (near) {
      const state = done.has(near.id) ? "\u5DF2\u8BB0\u5F55\u5728\u624B\u5E10" : `<kbd>F</kbd> ${near.verb}`;
      setPrompt(`\u5DF2\u5230\u8FBE ${near.label} \xB7 ${state}`);
    } else if (balloonNear && !busy) {
      setPrompt("\u52A0\u8FDE\u5A01\u8001\u9053\u8857\u53E3 \xB7 \u7F8E\u4EBA\u9C7C\u6C14\u7403\u4E0B\u9762\u597D\u50CF\u538B\u7740\u4EC0\u4E48");
    } else {
      setPrompt("");
    }
  }
  function enterRoom(id) {
    if (!window.RoomEngine || !l4Layer) return;
    l4Layer.classList.add("active");
    window.RoomEngine.enter(id);
  }
  function leaveRoom() {
    window.RoomEngine?.exit();
    const viewport = document.querySelector("#adventureViewport");
    if (viewport) viewport.innerHTML = "";
    l4Layer?.classList.remove("active");
  }
  function openEvent(id) {
    if (busy) return;
    if (done.has(id)) {
      setPrompt("\u8FD9\u6BB5\u4E8B\u4EF6\u5DF2\u7ECF\u8BB0\u5165\u624B\u5E10");
      setTimeout(() => {
        if (!busy) setPrompt("");
      }, 1400);
      return;
    }
    if (!window.StoryEngine) return;
    busy = true;
    document.body.classList.add("story-paused");
    setPrompt("");
    if (id === "tea" || id === "harbour") enterRoom(id);
    window.StoryEngine.start(id, {
      onFinish: (result) => {
        done.add(id);
        leaveRoom();
        busy = false;
        setGloom(false);
        document.body.classList.remove("story-paused");
        if (overlay) overlay.classList.remove("open");
        const land = result?.title ? `\u4E8B\u4EF6\u5B8C\u6210 \xB7 ${result.title}` : "\u4E8B\u4EF6\u5B8C\u6210";
        setPrompt(land);
        setTimeout(() => {
          if (!busy) setPrompt("");
        }, 2200);
      },
      onCancel: () => {
        leaveRoom();
        busy = false;
        if (id === "kaling") kalingArmed = false;
        setGloom(false);
        document.body.classList.remove("story-paused");
        if (overlay) overlay.classList.remove("open");
      }
    });
  }
  document.addEventListener("keydown", (event) => {
    if (busy || scene3?.hidden) return;
    if (event.key === "f" || event.key === "F") {
      if (near && !done.has(near.id)) {
        event.preventDefault();
        openEvent(near.id);
      }
    }
  });
  document.querySelector("#eventClose")?.addEventListener("click", () => {
    if (!busy) return;
    window.StoryEngine?.cancel();
    leaveRoom();
    busy = false;
    setGloom(false);
    document.body.classList.remove("story-paused");
    overlay?.classList.remove("open");
  });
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
    setPrompt("");
    setGloom(false);
  });
  requestAnimationFrame(tick);
})();
