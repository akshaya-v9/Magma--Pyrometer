const canvas = document.querySelector("#game");
const context = canvas.getContext("2d");
const lightingCanvas = document.createElement("canvas");
lightingCanvas.width = canvas.width;
lightingCanvas.height = canvas.height;
const lightingContext = lightingCanvas.getContext("2d");

const keys = new Set();
const movementKeys = new Set([
  "w",
  "a",
  "s",
  "d",
  "arrowup",
  "arrowdown",
  "arrowleft",
  "arrowright",
]);
const spotlightKeys = new Set(["q", "r"]);
const fullCircle = Math.PI * 2;
const maximumSafetyTrips = 3;
const kilnChallengeSeconds = 30;
const sweepPeriodSeconds = 8;
const sweepHalfAngle = 0.24;
const rotatingSpotlight = { x: 480, y: 252, angle: 0.45 };
const playerRadius = 11;
const gate = { x: 780, y: 384, open: false };
const testVent = { x: 258, y: 386, groundY: 394, radius: 24, inspected: false };
const levelTwo = { moved: false, scanned: false, complete: false };
let currentLevel = 1;
let gameFailed = false;
let gameWon = false;
const kilnTargets = [
  {
    id: "a",
    name: "Kiln A",
    lane: "Upper lane",
    x: 710,
    y: 330,
    minimum: 620,
    maximum: 640,
    temperature: 705,
    heat: 45,
    integrity: 100,
    ventOpen: false,
    inspected: false,
    scanned: false,
    stableTime: 0,
    stabilized: false,
    safetyTrip: false,
    safetyTripCount: 0,
    challengeTime: kilnChallengeSeconds,
    timedOut: false,
  },
  {
    id: "b",
    name: "Kiln B",
    lane: "Lower lane",
    x: 710,
    y: 407,
    minimum: 660,
    maximum: 680,
    temperature: 600,
    heat: 20,
    integrity: 100,
    ventOpen: false,
    inspected: false,
    scanned: false,
    stableTime: 0,
    stabilized: false,
    safetyTrip: false,
    safetyTripCount: 0,
    challengeTime: kilnChallengeSeconds,
    timedOut: false,
  },
];
const tutorial = {
  moved: false,
  scanned: false,
  heatReduced: false,
  ventOpened: false,
  complete: false,
};
const rockColliders = [
  { x: 107, y: 379, radius: 21 },
  { x: 376, y: 381, radius: 16 },
  { x: 584, y: 378, radius: 23 },
  { x: 887, y: 382, radius: 21 },
];
const player = {
  x: 170,
  y: 390,
  speed: 190,
  facing: 0,
  spotlightAngle: 0,
  direction: 1,
  moving: false,
  walkTime: 0,
};
const objectiveLabel = document.querySelector("#objective-text");
const testVentState = document.querySelector("#test-vent-state");
const ventStatusLabel = document.querySelector("#vent-status-label");
const locationName = document.querySelector("#location-name");
const stage = document.querySelector(".game-stage");
const chapterKicker = document.querySelector("#chapter-kicker");
const chapterName = document.querySelector("#chapter-name");
const levelNumber = document.querySelector("#level-number");
const instrumentKicker = document.querySelector("#instrument-kicker");
const interactionPrompt = document.querySelector("#interaction-prompt");
const interactionLabel = document.querySelector("#interaction-label");
const gameMessage = document.querySelector("#game-message");
const gameFailureOverlay = document.querySelector("#game-failure-overlay");
const failureReason = document.querySelector("#failure-reason");
const retryLevelButton = document.querySelector("#retry-level");
const restartRunFromFailureButton = document.querySelector("#restart-run-from-failure");
const gameWinOverlay = document.querySelector("#game-win-overlay");
const replayLevelButton = document.querySelector("#replay-level");
const restartRunFromWinButton = document.querySelector("#restart-run-from-win");
const restartRunButton = document.querySelector("#restart-run");
const playerStatusCard = document.querySelector("#player-status-card");
const playerStatusLabel = document.querySelector("#player-status");
const soundToggle = document.querySelector("#sound-toggle");
const soundToggleLabel = document.querySelector("#sound-toggle-label");
const pyrometerToggle = document.querySelector("#pyrometer-toggle");
const pyrometerPanel = document.querySelector("#pyrometer-panel");
const pyrometerClose = document.querySelector("#pyrometer-close");
const pyrometerPower = document.querySelector("#pyrometer-power");
const pyrometerPowerState = document.querySelector("#pyrometer-power-state");
const pyrometerScan = document.querySelector("#pyrometer-scan");
const pyrometerReading = document.querySelector("#pyrometer-reading");
const pyrometerStatus = document.querySelector("#pyrometer-status");
const filamentIndicators = [...document.querySelectorAll(".filament")];
const filamentControls = filamentIndicators.map((filament) => filament.querySelector(".filament-control"));
const filamentColorNames = filamentIndicators.map((filament) => filament.querySelector(".filament-color-name"));
const alignmentTargets = [...document.querySelectorAll(".alignment-target")];
const filamentPuzzleModule = document.querySelector("#filament-puzzle-module");
const targetColorName = document.querySelector("#target-color-name");
const puzzleProgress = document.querySelector("#puzzle-progress");
const newColorTargetButton = document.querySelector("#new-color-target");
const colorMatchStatus = document.querySelector("#color-match-status");
const kilnModule = document.querySelector(".kiln-module");
const kilnTemperatureLabel = document.querySelector("#kiln-temperature");
const kilnHeatSlider = document.querySelector("#kiln-heat");
const kilnHeatValue = document.querySelector("#kiln-heat-value");
const kilnVentButton = document.querySelector("#kiln-vent");
const kilnStateLabel = document.querySelector("#kiln-state");
const coreIntegrityFill = document.querySelector("#core-integrity-fill");
const coreIntegrityValue = document.querySelector("#core-integrity-value");
const levelTwoKilnModule = document.querySelector("#level-two-kiln-module");
const levelTwoKilnCards = [...document.querySelectorAll(".dual-kiln-target")];
const thermalChallenge = document.querySelector("#thermal-challenge");
const thermalChallengeKicker = document.querySelector("#thermal-challenge-kicker");
const thermalChallengeTitle = document.querySelector("#thermal-challenge-title");
const thermalChallengeDescription = document.querySelector("#thermal-challenge-description");
const thermalChallengeStatus = document.querySelector("#thermal-challenge-status");
const thermalProgressTrack = document.querySelector(".thermal-progress-track");
const thermalProgressFill = document.querySelector("#thermal-progress-fill");
const thermalChallengeSteps = [
  {
    title: "BALANCE THE CORE",
    description: "Close the vent and hold 640–680°C for 5 seconds.",
    minimum: 640,
    maximum: 680,
    ventOpen: false,
  },
  {
    title: "CONTROLLED COOLING",
    description: "Open the cooling vent and bring the core below 620°C.",
  },
  {
    title: "SAFE REHEAT",
    description: "Close the vent and hold 650–690°C for 5 seconds.",
    minimum: 650,
    maximum: 690,
    ventOpen: false,
  },
];
const filamentColors = [
  { name: "EMBER", color: "#ff744f", glow: "rgba(255, 116, 79, 0.6)" },
  { name: "GOLD", color: "#ffc05c", glow: "rgba(255, 192, 92, 0.6)" },
  { name: "SULFUR", color: "#e5e66c", glow: "rgba(229, 230, 108, 0.55)" },
  { name: "FUME", color: "#75d7b4", glow: "rgba(117, 215, 180, 0.55)" },
  { name: "GLASS", color: "#69c8f2", glow: "rgba(105, 200, 242, 0.58)" },
  { name: "VOID", color: "#bd91ef", glow: "rgba(189, 145, 239, 0.58)" },
];
const alignmentPuzzles = [
  [0, 1, 2, 3],
  [4, 2, 0, 5],
  [3, 5, 1, 4],
];
const filamentColorIndexes = [1, 3, 5, 1];
let currentInteraction = null;
let messageTimeout;
let audioContext = null;
let masterAudioGain = null;
let ambientNoiseBuffer = null;
let ambientBubbleTimer = 0;
let audioSuspendTimer = 0;
let soundEnabled = false;
let ambientAudioNodes = [];
let pyrometerPowered = true;
let currentPuzzleIndex = 0;
let alignmentComplete = false;
let thermalChallengeIndex = 0;
let thermalHoldTime = 0;
let spotlightClock = 0;
let footstepTimer = 0;
const kiln = {
  temperature: 650,
  heat: Number(kilnHeatSlider.value),
  integrity: 100,
  ventOpen: false,
  safetyTrip: false,
  safetyTripCount: 0,
};

const sparks = Array.from({ length: 56 }, (_, index) => ({
  x: (index * 173 + 47) % canvas.width,
  y: (index * 97 + 61) % 510,
  size: 1 + (index % 3) * 0.55,
  phase: index * 1.7,
}));

const basaltVents = [
  { x: testVent.x, groundY: 394, interval: 8.5, nextBurst: 3.2, pulse: 0, emission: 0 },
];
const ventParticles = [];
const ventCrust = [];
let ventClock = 0;

const grain = Array.from({ length: 110 }, (_, index) => ({
  x: (index * 127 + 31) % canvas.width,
  y: (index * 211 + 17) % canvas.height,
  phase: index * 2.13,
}));

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (gameFailed) {
    if (key === "tab") {
      const activeDialogButton = document.activeElement;
      if (event.shiftKey && activeDialogButton === retryLevelButton) {
        event.preventDefault();
        restartRunFromFailureButton.focus({ preventScroll: true });
      } else if (!event.shiftKey && activeDialogButton === restartRunFromFailureButton) {
        event.preventDefault();
        retryLevelButton.focus({ preventScroll: true });
      }
    }
    return;
  }
  if (gameWon) {
    if (key === "tab") {
      const activeDialogButton = document.activeElement;
      if (event.shiftKey && activeDialogButton === replayLevelButton) {
        event.preventDefault();
        restartRunFromWinButton.focus({ preventScroll: true });
      } else if (!event.shiftKey && activeDialogButton === restartRunFromWinButton) {
        event.preventDefault();
        replayLevelButton.focus({ preventScroll: true });
      }
    }
    return;
  }

  if (
    event.target instanceof HTMLInputElement &&
    event.target.type === "range" &&
    key.startsWith("arrow")
  ) {
    return;
  }

  if (key === "p") {
    event.preventDefault();
    togglePyrometer();
    return;
  }

  if (key === "e") {
    event.preventDefault();
    if (!event.repeat) interactWithObject();
    return;
  }

  if (!movementKeys.has(key) && !spotlightKeys.has(key)) return;
  if (movementKeys.has(key) || spotlightKeys.has(key)) event.preventDefault();
  keys.add(key);
});

window.addEventListener("keyup", (event) => {
  keys.delete(event.key.toLowerCase());
});

window.addEventListener("blur", () => {
  keys.clear();
});

soundToggle.addEventListener("click", toggleSound);
retryLevelButton.addEventListener("click", retryCurrentLevel);
restartRunFromFailureButton.addEventListener("click", restartRun);
replayLevelButton.addEventListener("click", replayCurrentLevel);
restartRunFromWinButton.addEventListener("click", restartRun);
restartRunButton.addEventListener("click", restartRun);
pyrometerToggle.addEventListener("click", togglePyrometer);
pyrometerClose.addEventListener("click", () => setPyrometerOpen(false));
pyrometerPower.addEventListener("click", togglePyrometerPower);
pyrometerScan.addEventListener("click", scanBasaltCrust);
newColorTargetButton.addEventListener("click", handleAlignmentPuzzleAction);
filamentControls.forEach((control, index) => {
  control.addEventListener("click", () => cycleFilamentColor(index));
});
kilnHeatSlider.addEventListener("input", () => {
  kiln.heat = Number(kilnHeatSlider.value);
  kilnHeatValue.value = `${kiln.heat}%`;
  kilnHeatValue.textContent = `${kiln.heat}%`;
  updateTutorial();
});
kilnVentButton.addEventListener("click", toggleKilnVent);
levelTwoKilnCards.forEach((card) => {
  const target = kilnTargets.find((kilnTarget) => kilnTarget.id === card.dataset.kiln);
  const heatSlider = card.querySelector(".dual-kiln-heat");
  const ventButton = card.querySelector(".dual-kiln-vent");
  const scanButton = card.querySelector(".dual-pyrometer-scan");

  heatSlider.addEventListener("input", () => {
    target.heat = Number(heatSlider.value);
  });
  ventButton.addEventListener("click", () => toggleLevelTwoKilnVent(target));
  scanButton.addEventListener("click", () => scanLevelTwoKiln(target));
});
renderColorMatch();
renderKiln();
renderThermalChallenge();
renderLevelTwoKilns();
renderPlayerStatus();

function update(deltaTime) {
  if (gameFailed || gameWon) return;

  let dx = 0;
  let dy = 0;

  if (keys.has("a") || keys.has("arrowleft")) dx -= 1;
  if (keys.has("d") || keys.has("arrowright")) dx += 1;
  if (keys.has("w") || keys.has("arrowup")) dy -= 1;
  if (keys.has("s") || keys.has("arrowdown")) dy += 1;

  if (dx !== 0 || dy !== 0) {
    player.facing = Math.atan2(dy, dx);
    if (dx !== 0) player.direction = Math.sign(dx);
  }

  const spotlightDirection = Number(keys.has("r")) - Number(keys.has("q"));
  if (spotlightDirection !== 0) {
    player.spotlightAngle =
      (player.spotlightAngle + spotlightDirection * 2.4 * deltaTime + fullCircle) % fullCircle;
  } else if (dx !== 0 || dy !== 0) {
    player.spotlightAngle = player.facing;
  }

  const length = Math.hypot(dx, dy) || 1;
  const previousX = player.x;
  const previousY = player.y;
  const nextX = Math.max(54, Math.min(canvas.width - 54, player.x + (dx / length) * player.speed * deltaTime));
  if (!isPositionBlocked(nextX, player.y)) player.x = nextX;

  const minimumY = currentLevel === 2 ? 285 : 270;
  const nextY = Math.max(minimumY, Math.min(414, player.y + (dy / length) * player.speed * deltaTime));
  if (!isPositionBlocked(player.x, nextY)) player.y = nextY;

  player.moving = player.x !== previousX || player.y !== previousY;
  if (player.moving) {
    player.walkTime += deltaTime * 10;
    if (currentLevel === 1) tutorial.moved = true;
    else levelTwo.moved = true;
    footstepTimer += deltaTime;
    if (footstepTimer >= 0.46) {
      footstepTimer = 0;
      playSoundEffect("footstep");
    }
  } else {
    footstepTimer = 0;
  }
  updateRotatingSpotlight(deltaTime);
  updateInteractionTarget();
  updateKiln(deltaTime);
  if (gameFailed || gameWon) return;
  updateBasaltVents(deltaTime);
  updateTutorial();
  updateThermalChallenge(deltaTime);
  updateLevelOneWin();
  renderPlayerStatus();
}

function updateRotatingSpotlight(deltaTime) {
  if (currentLevel !== 2) return;

  spotlightClock = (spotlightClock + deltaTime) % sweepPeriodSeconds;
  rotatingSpotlight.angle =
    0.45 + 0.8 * Math.sin((spotlightClock / sweepPeriodSeconds) * fullCircle);
}

function isTargetInRotatingSpotlight(target) {
  if (currentLevel !== 2) return false;

  const targetAngle = Math.atan2(
    target.y - rotatingSpotlight.y,
    target.x - rotatingSpotlight.x,
  );
  const angleDifference = Math.atan2(
    Math.sin(targetAngle - rotatingSpotlight.angle),
    Math.cos(targetAngle - rotatingSpotlight.angle),
  );
  return Math.abs(angleDifference) <= sweepHalfAngle;
}

function isPositionBlocked(x, y) {
  const circleBlocked = (object) =>
    Math.hypot(x - object.x, y - object.y) < playerRadius + object.radius;

  if (rockColliders.some(circleBlocked)) return true;

  if (currentLevel === 2) {
    const crossingLavaChannel = y > 344 && y < 397;
    const onBasaltBridge = x >= 430 && x <= 530;
    if (crossingLavaChannel && !onBasaltBridge) return true;
    if (kilnTargets.some((target) => Math.hypot(x - target.x, y - target.y) < playerRadius + 14)) {
      return true;
    }
  }

  return (
    !gate.open &&
    x + playerRadius > 744 &&
    x - playerRadius < 816 &&
    y + playerRadius > 270 &&
    y - playerRadius < 375
  );
}

function updateInteractionTarget() {
  const ventDistance = Math.hypot(player.x - testVent.x, player.y - testVent.y);
  const gateDistance = Math.hypot(player.x - gate.x, player.y - gate.y);

  if (currentLevel === 1 && gateDistance <= 64) {
    currentInteraction = gate.open
      ? { kind: "exit", label: "Enter Level 2" }
      : { kind: "locked-gate", label: "Exit sealed — calibration required" };
  } else if (currentLevel === 2 && levelTwo.scanned) {
    const target = kilnTargets.find(
      (kilnTarget) =>
        !kilnTarget.inspected &&
        Math.hypot(player.x - kilnTarget.x, player.y - kilnTarget.y) <= 64,
    );
    currentInteraction = target
      ? { kind: "kiln-target", target, label: `Inspect ${target.name}` }
      : null;
  } else if (!testVent.inspected && ventDistance <= 64) {
    currentInteraction = {
      kind: "vent",
      object: testVent,
      label: currentLevel === 1 ? "Inspect the test vent" : "Inspect Fault Vent 02",
    };
  } else {
    currentInteraction = null;
  }

  interactionPrompt.hidden = !currentInteraction;
  interactionLabel.textContent = currentInteraction ? currentInteraction.label : "";
}

function interactWithObject() {
  if (!currentInteraction) return;
  playSoundEffect("interact");

  if (currentInteraction.kind === "exit") {
    transitionToLevelTwo();
    return;
  }

  if (currentInteraction.kind === "locked-gate") {
    showGameMessage("Exit sealed. Complete the vent scan, filament puzzles, and thermal challenges.");
    return;
  }

  if (currentInteraction.kind === "kiln-target") {
    currentInteraction.target.inspected = true;
    showGameMessage(`${currentInteraction.target.name} inspected. Regulate its core in the pyrometer.`);
    renderLevelTwoKilns();
  }

  if (currentInteraction.kind === "vent") {
    testVent.inspected = true;
    showGameMessage(
      currentLevel === 1
        ? "Test vent ready. Open the pyrometer and scan the marked vent."
        : "Fault Vent 02 is in range. Scan it with the pyrometer.",
    );
  }

  updateInteractionTarget();
  updateTutorial();
}

function updateTutorial() {
  if (currentLevel !== 1) {
    updateLevelTwoObjective();
    return;
  }

  tutorial.heatReduced = kiln.heat <= 30;

  if (
    !tutorial.complete &&
    tutorial.scanned &&
    tutorial.heatReduced &&
    tutorial.ventOpened &&
    kiln.ventOpen &&
    kiln.temperature < 700 &&
    !kiln.safetyTrip
  ) {
    tutorial.complete = true;
    showGameMessage("Test chamber calibrated. Complete the filament and thermal trials.");
  }

  if (tutorial.complete) return;

  if (!tutorial.moved) {
    objectiveLabel.textContent = "Move to the marked test vent";
    testVentState.textContent = "READY";
  } else if (!testVent.inspected) {
    objectiveLabel.textContent = "Press E to inspect the test vent";
    testVentState.textContent = "READY";
  } else if (!tutorial.scanned) {
    objectiveLabel.textContent = "Open pyrometer (P) and scan Vent 01";
    testVentState.textContent = "AWAITING SCAN";
  } else if (!tutorial.heatReduced) {
    objectiveLabel.textContent = "Lower the heat feed to 30% or less";
    testVentState.textContent = "HOT";
  } else if (kiln.safetyTrip) {
    objectiveLabel.textContent = "Safety trip active — cool the fragile core";
    testVentState.textContent = "SAFETY TRIP";
  } else if (!tutorial.ventOpened || !kiln.ventOpen) {
    objectiveLabel.textContent = "Open the cooling vent";
    testVentState.textContent = kiln.temperature >= 700 ? "HOT" : "STABLE";
  } else if (kiln.temperature >= 700) {
    objectiveLabel.textContent = "Cool the core below 700°C";
    testVentState.textContent = "HOT";
  } else {
    objectiveLabel.textContent = "Core stable — calibration ready";
    testVentState.textContent = "STABLE";
  }
}

function updateLevelOneWin() {
  if (currentLevel !== 1) return;

  const thermalChallengesComplete = thermalChallengeIndex >= thermalChallengeSteps.length;
  if (tutorial.complete && alignmentComplete && thermalChallengesComplete && !gate.open) {
    gate.open = true;
    showGameMessage("LEVEL 1 CLEAR — the exit to Level 2 is open.");
    playSoundEffect("clear");
  }

  if (!tutorial.complete) return;

  if (!alignmentComplete) {
    objectiveLabel.textContent = "Align all 3 filament puzzles";
    testVentState.textContent = "CALIBRATED";
  } else if (!thermalChallengesComplete) {
    objectiveLabel.textContent =
      `Complete temperature challenge ${thermalChallengeIndex + 1} of ${thermalChallengeSteps.length}`;
    testVentState.textContent = "CALIBRATED";
  } else if (gate.open) {
    objectiveLabel.textContent = "Level 1 clear — reach the open gate and press E";
    testVentState.textContent = "EXIT OPEN";
    newColorTargetButton.disabled = true;
  }
}

function updateLevelTwoObjective() {
  if (levelTwo.complete) {
    objectiveLabel.textContent = "Level 2 complete — both kiln targets stable";
    testVentState.textContent = "DUAL TARGETS STABLE";
  } else if (!levelTwo.moved) {
    objectiveLabel.textContent = "Move toward Fault Vent 02";
    testVentState.textContent = "UNMAPPED";
  } else if (!testVent.inspected) {
    objectiveLabel.textContent = "Inspect Fault Vent 02";
    testVentState.textContent = "UNMAPPED";
  } else if (!levelTwo.scanned) {
    objectiveLabel.textContent = "Scan Fault Vent 02 with the pyrometer";
    testVentState.textContent = "READY TO SCAN";
  } else if (!kilnTargets[0].inspected) {
    objectiveLabel.textContent = "Use the upper lane to inspect Kiln A";
    testVentState.textContent = "KILN A READY";
  } else if (!kilnTargets[0].scanned) {
    objectiveLabel.textContent = "Scan Kiln A with its dedicated pyrometer";
    testVentState.textContent = "KILN A UNSCANNED";
  } else if (!kilnTargets[0].stabilized) {
    objectiveLabel.textContent = "Stabilize Kiln A at 620–640°C";
    testVentState.textContent = "KILN A ACTIVE";
  } else if (!kilnTargets[1].inspected) {
    objectiveLabel.textContent = "Cross the basalt bridge and inspect Kiln B";
    testVentState.textContent = "KILN A STABLE";
  } else if (!kilnTargets[1].scanned) {
    objectiveLabel.textContent = "Scan Kiln B with its dedicated pyrometer";
    testVentState.textContent = "KILN B UNSCANNED";
  } else if (!kilnTargets[1].stabilized) {
    objectiveLabel.textContent = "Stabilize Kiln B at 660–680°C";
    testVentState.textContent = "KILN B ACTIVE";
  } else {
    objectiveLabel.textContent = "Hold both kiln targets in range";
    testVentState.textContent = "REGULATING";
  }
}

function transitionToLevelTwo() {
  playSoundEffect("transition");
  gameFailed = false;
  gameWon = false;
  gameFailureOverlay.hidden = true;
  gameWinOverlay.hidden = true;
  currentLevel = 2;
  gate.open = false;
  player.x = 170;
  player.y = 330;
  player.facing = 0;
  player.spotlightAngle = 0;
  spotlightClock = 0;
  rotatingSpotlight.angle = 0.45;
  testVent.x = 480;
  testVent.y = 330;
  testVent.groundY = 340;
  testVent.inspected = false;
  levelTwo.moved = false;
  levelTwo.scanned = false;
  levelTwo.complete = false;
  kilnTargets[0].temperature = 705;
  kilnTargets[0].heat = 45;
  kilnTargets[1].temperature = 600;
  kilnTargets[1].heat = 20;
  kilnTargets.forEach((target) => {
    target.integrity = 100;
    target.ventOpen = false;
    target.inspected = false;
    target.scanned = false;
    target.stableTime = 0;
    target.stabilized = false;
    target.safetyTrip = false;
    target.safetyTripCount = 0;
    target.challengeTime = kilnChallengeSeconds;
    target.timedOut = false;
  });
  basaltVents.forEach((vent) => {
    vent.x = testVent.x;
    vent.groundY = testVent.groundY;
    vent.nextBurst = ventClock + 1.5;
    vent.pulse = 0;
  });
  ventParticles.length = 0;
  ventCrust.length = 0;

  chapterKicker.textContent = "LEVEL 2 · DESCENT";
  chapterName.textContent = "The faultline chamber";
  levelNumber.textContent = "02";
  newColorTargetButton.disabled = true;
  kilnModule.hidden = true;
  levelTwoKilnModule.hidden = false;
  filamentPuzzleModule.hidden = true;
  stage.setAttribute("aria-label", "Level 2 faultline chamber");
  canvas.setAttribute(
    "aria-label",
    "A hooded explorer entering a volcanic faultline chamber. Move with WASD or the arrow keys.",
  );
  locationName.textContent = "Faultline chamber";
  ventStatusLabel.textContent = "FAULT VENT 02";
  instrumentKicker.textContent = "LEVEL 2 · INSTRUMENT 02";
  document.title = "Level 2 · The Faultline Chamber";
  pyrometerReading.textContent = "---";
  pyrometerStatus.textContent = "READY · SCAN VENT 02";
  pyrometerPanel.scrollTop = 0;
  interactionPrompt.hidden = true;
  if (!pyrometerPanel.hidden) setPyrometerOpen(false);
  renderLevelTwoKilns();
  updateInteractionTarget();
  updateLevelTwoObjective();
  renderPlayerStatus();
  showGameMessage("Level 2 — locate and scan Fault Vent 02.");
}

function showGameMessage(message) {
  gameMessage.textContent = message;
  gameMessage.hidden = false;
  window.clearTimeout(messageTimeout);
  messageTimeout = window.setTimeout(() => {
    gameMessage.hidden = true;
  }, 2800);
}

function triggerGameFailure(reason) {
  if (gameFailed) return;

  gameFailed = true;
  gameWon = false;
  keys.clear();
  player.moving = false;
  currentInteraction = null;
  interactionPrompt.hidden = true;
  gameMessage.hidden = true;
  window.clearTimeout(messageTimeout);
  gameWinOverlay.hidden = true;
  failureReason.textContent = reason;
  retryLevelButton.textContent = `RETRY LEVEL ${String(currentLevel).padStart(2, "0")}`;
  gameFailureOverlay.hidden = false;
  playSoundEffect("failure");
  renderPlayerStatus();
  retryLevelButton.focus({ preventScroll: true });
}

function triggerGameWin() {
  if (gameWon || gameFailed) return;

  gameWon = true;
  keys.clear();
  player.moving = false;
  currentInteraction = null;
  interactionPrompt.hidden = true;
  gameMessage.hidden = true;
  window.clearTimeout(messageTimeout);
  gameFailureOverlay.hidden = true;
  gameWinOverlay.hidden = false;
  renderPlayerStatus();
  playSoundEffect("clear");
  replayLevelButton.focus({ preventScroll: true });
}

function retryCurrentLevel() {
  if (!gameFailed) return;

  const retryingLevel = currentLevel;
  gameFailed = false;
  gameFailureOverlay.hidden = true;
  failureReason.textContent = "";

  if (retryingLevel === 2) {
    transitionToLevelTwo();
    pyrometerToggle.focus({ preventScroll: true });
  } else {
    window.location.reload();
  }
}

function replayCurrentLevel() {
  if (!gameWon) return;

  gameWon = false;
  gameWinOverlay.hidden = true;
  transitionToLevelTwo();
  pyrometerToggle.focus({ preventScroll: true });
}

function restartRun() {
  window.location.reload();
}

function renderPlayerStatus() {
  const thermalHazard = currentLevel === 1
    ? kiln.safetyTrip || kiln.integrity <= 25
    : kilnTargets.some((target) => target.safetyTrip || target.integrity <= 25);
  const status = gameFailed
    ? "FAILED"
    : gameWon
      ? "SAFE"
      : thermalHazard
        ? "DANGER"
        : currentLevel === 1 && gate.open
          ? "READY"
          : player.moving
            ? "MOVING"
            : currentInteraction
              ? "NEARBY"
              : "ACTIVE";
  const state = gameFailed || thermalHazard
    ? "warning"
    : gameWon || (currentLevel === 1 && gate.open)
      ? "clear"
      : player.moving
        ? "moving"
        : "active";

  if (playerStatusLabel.textContent !== status) playerStatusLabel.textContent = status;
  if (playerStatusCard.dataset.state !== state) playerStatusCard.dataset.state = state;
}

function toggleSound() {
  if (soundEnabled) {
    soundEnabled = false;
    window.clearTimeout(ambientBubbleTimer);
    ambientBubbleTimer = 0;
    if (audioContext && masterAudioGain) {
      const now = audioContext.currentTime;
      masterAudioGain.gain.cancelScheduledValues(now);
      masterAudioGain.gain.setTargetAtTime(0.0001, now, 0.22);
    }
    updateSoundToggle(false, "SOUND OFF");
    audioSuspendTimer = window.setTimeout(() => {
      audioSuspendTimer = 0;
      if (!audioContext || audioContext.state !== "running" || soundEnabled) return;
      audioContext.suspend().catch((error) => {
        soundToggleLabel.textContent = "AUDIO ERROR";
        console.error("Unable to suspend cave audio.", error);
      });
    }, 900);
    return;
  }

  window.clearTimeout(audioSuspendTimer);
  audioSuspendTimer = 0;
  if (typeof window.AudioContext !== "function") {
    soundToggle.disabled = true;
    soundToggleLabel.textContent = "AUDIO UNAVAILABLE";
    return;
  }

  try {
    if (!audioContext) audioContext = new window.AudioContext();
    if (!masterAudioGain) createAmbientAudio();
  } catch (error) {
    updateSoundToggle(false, "AUDIO ERROR");
    console.error("Unable to initialize cave audio.", error);
    return;
  }

  soundEnabled = true;
  updateSoundToggle(true, "SOUND ON");
  audioContext.resume().then(() => {
    if (!soundEnabled || !masterAudioGain) return;
    const now = audioContext.currentTime;
    masterAudioGain.gain.cancelScheduledValues(now);
    masterAudioGain.gain.setTargetAtTime(0.48, now, 0.55);
    scheduleAmbientBubble();
  }).catch((error) => {
    if (!soundEnabled) return;
    soundEnabled = false;
    updateSoundToggle(false, "AUDIO BLOCKED");
    console.error("Unable to start cave audio.", error);
  });
}

function updateSoundToggle(isEnabled, label) {
  soundToggle.setAttribute("aria-pressed", String(isEnabled));
  soundToggleLabel.textContent = label;
  soundToggle.title = isEnabled ? "Disable atmospheric audio" : "Enable atmospheric audio";
}

function createAmbientAudio() {
  const context = audioContext;
  masterAudioGain = context.createGain();
  masterAudioGain.gain.value = 0.0001;
  masterAudioGain.connect(context.destination);

  ambientNoiseBuffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const noiseSamples = ambientNoiseBuffer.getChannelData(0);
  let brownNoise = 0;
  for (let index = 0; index < noiseSamples.length; index += 1) {
    brownNoise = (brownNoise + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    noiseSamples[index] = brownNoise * 3.5;
  }

  const rumbleNoise = context.createBufferSource();
  rumbleNoise.buffer = ambientNoiseBuffer;
  rumbleNoise.loop = true;
  const rumbleFilter = context.createBiquadFilter();
  rumbleFilter.type = "lowpass";
  rumbleFilter.frequency.value = 150;
  const rumbleGain = context.createGain();
  rumbleGain.gain.value = 0.18;
  rumbleNoise.connect(rumbleFilter);
  rumbleFilter.connect(rumbleGain);
  rumbleGain.connect(masterAudioGain);
  rumbleNoise.start();

  const windNoise = context.createBufferSource();
  windNoise.buffer = ambientNoiseBuffer;
  windNoise.loop = true;
  const windFilter = context.createBiquadFilter();
  windFilter.type = "bandpass";
  windFilter.frequency.value = 520;
  windFilter.Q.value = 0.45;
  const windGain = context.createGain();
  windGain.gain.value = 0.055;
  windNoise.connect(windFilter);
  windFilter.connect(windGain);
  windGain.connect(masterAudioGain);
  windNoise.start();

  const drone = context.createOscillator();
  drone.type = "sine";
  drone.frequency.value = 47;
  const droneGain = context.createGain();
  droneGain.gain.value = 0.085;
  drone.connect(droneGain);
  droneGain.connect(masterAudioGain);
  drone.start();

  const rumbleLfo = context.createOscillator();
  rumbleLfo.frequency.value = 0.11;
  const rumbleDepth = context.createGain();
  rumbleDepth.gain.value = 0.055;
  rumbleLfo.connect(rumbleDepth);
  rumbleDepth.connect(rumbleGain.gain);
  rumbleLfo.start();

  const windLfo = context.createOscillator();
  windLfo.frequency.value = 0.07;
  const windDepth = context.createGain();
  windDepth.gain.value = 0.025;
  windLfo.connect(windDepth);
  windDepth.connect(windGain.gain);
  windLfo.start();

  ambientAudioNodes = [
    rumbleNoise,
    rumbleFilter,
    rumbleGain,
    windNoise,
    windFilter,
    windGain,
    drone,
    droneGain,
    rumbleLfo,
    rumbleDepth,
    windLfo,
    windDepth,
  ];
}

function scheduleAmbientBubble() {
  if (!soundEnabled || ambientBubbleTimer) return;

  ambientBubbleTimer = window.setTimeout(() => {
    ambientBubbleTimer = 0;
    if (!soundEnabled) return;
    playSoundEffect("bubble");
    scheduleAmbientBubble();
  }, 4200 + Math.random() * 3600);
}

function playTone(startFrequency, endFrequency, duration, volume, type = "sine", delay = 0) {
  if (!soundEnabled || !audioContext || audioContext.state !== "running" || !masterAudioGain) return;

  const start = audioContext.currentTime + delay;
  const oscillator = audioContext.createOscillator();
  const envelope = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(startFrequency, start);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), start + duration);
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(envelope);
  envelope.connect(masterAudioGain);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function playNoiseBurst(duration, cutoff, volume) {
  if (
    !soundEnabled ||
    !audioContext ||
    audioContext.state !== "running" ||
    !masterAudioGain ||
    !ambientNoiseBuffer
  ) {
    return;
  }

  const start = audioContext.currentTime;
  const source = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const envelope = audioContext.createGain();
  source.buffer = ambientNoiseBuffer;
  source.loop = true;
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(cutoff, start);
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter);
  filter.connect(envelope);
  envelope.connect(masterAudioGain);
  source.start(start);
  source.stop(start + duration + 0.02);
}

function playSoundEffect(effect) {
  if (!soundEnabled || !audioContext || audioContext.state !== "running") return;

  switch (effect) {
    case "bubble":
      playTone(150, 58, 0.44, 0.09, "sine");
      playNoiseBurst(0.22, 420, 0.025);
      break;
    case "footstep":
      playTone(105, 54, 0.12, 0.035, "triangle");
      playNoiseBurst(0.08, 360, 0.035);
      break;
    case "vent":
      playTone(92, 40, 0.62, 0.11, "triangle");
      playNoiseBurst(0.55, 780, 0.045);
      break;
    case "scan":
      playTone(620, 960, 0.24, 0.065);
      playTone(1040, 710, 0.2, 0.04, "sine", 0.12);
      break;
    case "valve":
      playTone(175, 96, 0.18, 0.045, "triangle");
      playNoiseBurst(0.16, 950, 0.035);
      break;
    case "safety":
      playTone(210, 72, 0.72, 0.095, "sawtooth");
      playTone(148, 48, 0.68, 0.07, "triangle", 0.18);
      break;
    case "calibration":
      playTone(440, 660, 0.22, 0.06);
      playTone(660, 880, 0.24, 0.055, "sine", 0.16);
      break;
    case "clear":
      playTone(330, 660, 0.58, 0.075);
      playTone(495, 990, 0.62, 0.05, "sine", 0.12);
      break;
    case "failure":
      playTone(112, 34, 1.05, 0.11, "sawtooth");
      playTone(68, 42, 0.92, 0.07, "triangle", 0.2);
      playNoiseBurst(0.82, 280, 0.035);
      break;
    case "transition":
      playTone(128, 52, 0.9, 0.09, "triangle");
      playNoiseBurst(0.65, 340, 0.025);
      break;
    case "interact":
      playTone(190, 110, 0.16, 0.035, "triangle");
      break;
    case "power":
      playTone(270, 180, 0.12, 0.025);
      break;
    default:
      break;
  }
}

function togglePyrometer() {
  setPyrometerOpen(pyrometerPanel.hidden);
}

function setPyrometerOpen(isOpen) {
  pyrometerPanel.hidden = !isOpen;
  pyrometerToggle.setAttribute("aria-expanded", String(isOpen));
  if (isOpen) pyrometerScan.focus({ preventScroll: true });
  else pyrometerToggle.focus({ preventScroll: true });
}

function togglePyrometerPower() {
  pyrometerPowered = !pyrometerPowered;
  playSoundEffect("power");
  pyrometerPanel.dataset.powered = String(pyrometerPowered);
  pyrometerPowerState.textContent = pyrometerPowered ? "ON" : "OFF";
  pyrometerPower.setAttribute("aria-pressed", String(pyrometerPowered));
  pyrometerScan.disabled = !pyrometerPowered;
  newColorTargetButton.disabled = !pyrometerPowered || currentLevel !== 1 || gate.open;
  kilnHeatSlider.disabled = !pyrometerPowered;
  kilnVentButton.disabled = !pyrometerPowered || kiln.safetyTrip;
  pyrometerReading.textContent = "---";
  pyrometerStatus.textContent = pyrometerPowered
    ? currentLevel === 1 ? "READY · PRESS SCAN" : "READY · SCAN VENT 02"
    : "INSTRUMENT POWERED DOWN";
  filamentIndicators.forEach((filament) => {
    filament.dataset.lit = "false";
  });
  renderColorMatch();
  renderThermalChallenge();
  renderLevelTwoKilns();
}

function toggleKilnVent() {
  if (!pyrometerPowered || kiln.safetyTrip) return;
  kiln.ventOpen = !kiln.ventOpen;
  playSoundEffect("valve");
  if (kiln.ventOpen) tutorial.ventOpened = true;
  renderKiln();
  updateTutorial();
}

function updateKiln(deltaTime) {
  if (currentLevel === 2) {
    updateLevelTwoKilns(deltaTime);
    return;
  }

  const heatFeed = kiln.safetyTrip ? 0 : kiln.heat * 0.09;
  const passiveCooling = (kiln.temperature - 300) * 0.007;
  const ventCooling = kiln.ventOpen || kiln.safetyTrip ? 2.4 : 0;
  kiln.temperature = Math.max(
    300,
    Math.min(900, kiln.temperature + (heatFeed - passiveCooling - ventCooling) * deltaTime),
  );

  if (!kiln.safetyTrip && kiln.temperature >= 740) {
    kiln.safetyTrip = true;
    kiln.ventOpen = true;
    kiln.safetyTripCount += 1;
    showGameMessage("KILN SAFETY TRIP — heat feed cut and emergency vent opened.");
    playSoundEffect("safety");
    if (kiln.safetyTripCount >= maximumSafetyTrips) {
      triggerGameFailure("Three overheat safety trips exhausted the fragile core.");
    }
  } else if (kiln.safetyTrip && kiln.temperature <= 650 && kiln.heat <= 30) {
    kiln.safetyTrip = false;
    kiln.ventOpen = false;
  }

  if (kiln.temperature > 720) {
    kiln.integrity = Math.max(0, kiln.integrity - 1.5 * deltaTime);
  } else if (kiln.temperature < 630) {
    kiln.integrity = Math.min(100, kiln.integrity + 1.5 * deltaTime);
  }

  if (kiln.integrity <= 0) {
    triggerGameFailure("The fragile core integrity reached zero.");
  }

  renderKiln();
}

function toggleLevelTwoKilnVent(target) {
  if (currentLevel !== 2 || !pyrometerPowered || !target.scanned || target.safetyTrip) return;
  target.ventOpen = !target.ventOpen;
  playSoundEffect("valve");
  renderLevelTwoKilns();
}

function scanLevelTwoKiln(target) {
  if (
    currentLevel !== 2 ||
    !pyrometerPowered ||
    !levelTwo.scanned ||
    !target.inspected ||
    target.scanned ||
    !isTargetInRotatingSpotlight(target)
  ) {
    return;
  }

  target.scanned = true;
  target.challengeTime = kilnChallengeSeconds;
  target.timedOut = false;
  playSoundEffect("scan");
  showGameMessage(`${target.name} pyrometer locked. Regulate ${target.minimum}–${target.maximum}°C.`);
  renderLevelTwoKilns();
  updateLevelTwoObjective();
}

function updateLevelTwoKilns(deltaTime) {
  kilnTargets.forEach((target) => {
    if (gameFailed) return;

    const heatFeed = target.safetyTrip ? 0 : target.heat * 0.09;
    const passiveCooling = (target.temperature - 300) * 0.007;
    const ventCooling = target.ventOpen || target.safetyTrip ? 2.4 : 0;
    target.temperature = Math.max(
      300,
      Math.min(900, target.temperature + (heatFeed - passiveCooling - ventCooling) * deltaTime),
    );

    if (!target.safetyTrip && target.temperature >= 740) {
      target.safetyTrip = true;
      target.ventOpen = true;
      target.safetyTripCount += 1;
      showGameMessage(`${target.name.toUpperCase()} SAFETY TRIP — heat feed cut.`);
      playSoundEffect("safety");
      if (target.safetyTripCount >= maximumSafetyTrips) {
        triggerGameFailure(`${target.name} triggered three overheat safety trips.`);
        return;
      }
    } else if (target.safetyTrip && target.temperature <= 650 && target.heat <= 30) {
      target.safetyTrip = false;
      target.ventOpen = false;
    }

    if (target.temperature > 720) {
      target.integrity = Math.max(0, target.integrity - 1.5 * deltaTime);
    } else if (target.temperature < 630) {
      target.integrity = Math.min(100, target.integrity + 1.5 * deltaTime);
    }

    if (target.integrity <= 0) {
      triggerGameFailure(`${target.name} core integrity reached zero.`);
      return;
    }

    const inTargetRange =
      target.inspected &&
      target.scanned &&
      !target.safetyTrip &&
      target.temperature >= target.minimum &&
      target.temperature <= target.maximum;
    target.stableTime = inTargetRange ? Math.min(5, target.stableTime + deltaTime) : 0;
    target.stabilized = target.stableTime >= 5;

    if (target.scanned && !target.stabilized) {
      target.challengeTime = Math.max(0, target.challengeTime - deltaTime);
      if (target.challengeTime === 0) {
        triggerGameFailure(`${target.name} failed to stabilize before its regulation window expired.`);
        return;
      }
    }
  });

  if (gameFailed) return;

  const bothTargetsStable =
    levelTwo.scanned &&
    kilnTargets.every((target) => target.inspected && target.scanned && target.stabilized);
  if (bothTargetsStable && !levelTwo.complete) {
    levelTwo.complete = true;
    updateLevelTwoObjective();
    triggerGameWin();
  } else if (!bothTargetsStable) {
    levelTwo.complete = false;
  }

  renderLevelTwoKilns();
}

function renderLevelTwoKilns() {
  kilnTargets.forEach((target) => {
    const card = levelTwoKilnCards.find((entry) => entry.dataset.kiln === target.id);
    const temperatureLabel = card.querySelector(".dual-kiln-temperature-value");
    const heatSlider = card.querySelector(".dual-kiln-heat");
    const heatValue = card.querySelector(".dual-kiln-heat-value");
    const integrityFill = card.querySelector(".dual-kiln-integrity-fill");
    const integrityValue = card.querySelector(".dual-kiln-integrity-value");
    const targetState = card.querySelector(".dual-kiln-target-state");
    const deadlineLabel = card.querySelector(".dual-kiln-deadline");
    const scanButton = card.querySelector(".dual-pyrometer-scan");
    const ventButton = card.querySelector(".dual-kiln-vent");
    const stateLabel = card.querySelector(".dual-kiln-state");
    const temperature = Math.round(target.temperature);
    const integrity = Math.round(target.integrity);
    const spotlightAligned = isTargetInRotatingSpotlight(target);
    const status = !levelTwo.scanned
      ? "SCAN FAULT VENT 02"
      : !target.inspected
        ? "INSPECT THIS TARGET IN ITS LANE"
        : !target.scanned
          ? target.timedOut
            ? "WINDOW EXPIRED · RESCAN WHEN ALIGNED"
            : spotlightAligned
              ? "SPOTLIGHT ALIGNED · SCAN NOW"
              : "WAIT FOR ROTATING SPOTLIGHT"
        : target.safetyTrip
          ? `SAFETY TRIP ${target.safetyTripCount}/${maximumSafetyTrips} · COOL TO 650°C`
          : target.stabilized
            ? `STABLE · ${temperature}°C`
            : target.temperature < target.minimum
              ? `TOO COLD · HEAT TO ${target.minimum}°C`
              : target.temperature > target.maximum
                ? `TOO HOT · COOL TO ${target.maximum}°C`
                : `HOLDING ${target.stableTime.toFixed(1)} / 5.0 SEC`;

    card.dataset.inspected = String(target.inspected);
    card.dataset.stabilized = String(target.stabilized);
    card.dataset.state = target.safetyTrip
      ? "trip"
      : target.stabilized
        ? "stable"
        : target.temperature < target.minimum
          ? "cold"
          : target.temperature > target.maximum
            ? "hot"
            : "holding";
    temperatureLabel.textContent = target.scanned ? String(temperature) : "---";
    deadlineLabel.textContent = target.stabilized
      ? "WINDOW CLEARED"
      : target.scanned
        ? `${Math.ceil(target.challengeTime)} SEC LEFT`
        : target.timedOut
          ? "TIME EXPIRED"
          : "30 SEC WINDOW";
    deadlineLabel.dataset.urgent = String(
      target.scanned && target.challengeTime <= 10 && !target.stabilized,
    );
    if (heatSlider.value !== String(target.heat)) heatSlider.value = String(target.heat);
    heatSlider.disabled = !pyrometerPowered || !target.scanned;
    heatValue.value = `${target.heat}%`;
    heatValue.textContent = `${target.heat}%`;
    integrityValue.textContent = `${integrity}%`;
    integrityFill.style.width = `${integrity}%`;
    targetState.textContent = status;
    scanButton.disabled =
      !pyrometerPowered ||
      !levelTwo.scanned ||
      !target.inspected ||
      target.scanned ||
      !spotlightAligned;
    scanButton.textContent = target.scanned
      ? "PYROMETER ONLINE"
      : !levelTwo.scanned || !target.inspected
        ? `SCAN ${target.name.toUpperCase()}`
        : !spotlightAligned
          ? "WAIT FOR SWEEP"
          : target.timedOut
            ? "RETRY SCAN"
            : `SCAN ${target.name.toUpperCase()}`;
    ventButton.disabled = !pyrometerPowered || !target.scanned || target.safetyTrip;
    ventButton.setAttribute("aria-pressed", String(target.ventOpen));
    ventButton.textContent = target.safetyTrip
      ? "EMERGENCY VENT OPEN"
      : target.ventOpen
        ? "CLOSE VENT"
        : "OPEN VENT";
    stateLabel.textContent = !levelTwo.scanned
      ? "LOCKED"
      : !target.inspected
        ? "UNSCANNED"
        : !target.scanned
          ? "SCAN REQUIRED"
        : target.safetyTrip
            ? `SAFETY TRIP ${target.safetyTripCount}/${maximumSafetyTrips}`
          : target.stabilized
            ? "STABLE"
            : target.temperature < target.minimum
              ? "TOO COLD"
              : target.temperature > target.maximum
                ? "TOO HOT"
                : "HOLDING";
  });
}

function renderKiln() {
  const temperature = Math.round(kiln.temperature);
  const integrity = Math.round(kiln.integrity);
  const state = kiln.safetyTrip
    ? `SAFETY TRIP ${kiln.safetyTripCount}/${maximumSafetyTrips}`
    : integrity <= 25
      ? "CORE CRITICAL"
      : temperature >= 700
        ? "TOO HOT"
        : temperature >= 675
          ? "WARM"
          : "STABLE";
  const stateType = kiln.safetyTrip
    ? "trip"
    : integrity <= 25
      ? "critical"
      : temperature >= 700
        ? "warning"
        : "stable";

  if (kilnTemperatureLabel.textContent !== String(temperature)) {
    kilnTemperatureLabel.textContent = String(temperature);
  }
  if (coreIntegrityValue.textContent !== `${integrity}%`) {
    coreIntegrityValue.textContent = `${integrity}%`;
    coreIntegrityFill.style.width = `${integrity}%`;
  }
  if (kilnStateLabel.textContent !== state) kilnStateLabel.textContent = state;
  kilnModule.dataset.state = stateType;
  kilnVentButton.setAttribute("aria-pressed", String(kiln.ventOpen));
  kilnVentButton.textContent = kiln.safetyTrip
    ? "EMERGENCY VENT OPEN"
    : kiln.ventOpen
      ? "CLOSE COOLING VENT"
      : "OPEN COOLING VENT";
  kilnVentButton.disabled = !pyrometerPowered || kiln.safetyTrip;
}

function updateThermalChallenge(deltaTime) {
  if (!tutorial.complete || !pyrometerPowered || thermalChallengeIndex >= thermalChallengeSteps.length) {
    renderThermalChallenge();
    return;
  }

  const challenge = thermalChallengeSteps[thermalChallengeIndex];
  if (thermalChallengeIndex === 1) {
    if (kiln.ventOpen && kiln.temperature <= 620) {
      thermalChallengeIndex += 1;
      playSoundEffect("calibration");
    }
  } else {
    const inTargetRange =
      kiln.ventOpen === challenge.ventOpen &&
      kiln.temperature >= challenge.minimum &&
      kiln.temperature <= challenge.maximum;
    thermalHoldTime = inTargetRange ? Math.min(5, thermalHoldTime + deltaTime) : 0;
    if (thermalHoldTime >= 5) {
      thermalChallengeIndex += 1;
      thermalHoldTime = 0;
      playSoundEffect("calibration");
    }
  }

  renderThermalChallenge();
}

function renderThermalChallenge() {
  if (!tutorial.complete) {
    thermalChallenge.dataset.state = "locked";
    thermalChallengeKicker.textContent = "TEMPERATURE CHALLENGES · LOCKED";
    thermalChallengeTitle.textContent = "Complete Level 1 to begin";
    thermalChallengeDescription.textContent = "Regulate the core through three safe operating challenges.";
    thermalChallengeStatus.textContent = "LOCKED";
    setThermalProgress(0);
    return;
  }

  if (thermalChallengeIndex >= thermalChallengeSteps.length) {
    thermalChallenge.dataset.state = "complete";
    thermalChallengeKicker.textContent = "TEMPERATURE CHALLENGES · COMPLETE";
    thermalChallengeTitle.textContent = "All challenges complete";
    thermalChallengeDescription.textContent = "The fragile core is stable and safely calibrated.";
    thermalChallengeStatus.textContent = "3 / 3 COMPLETE";
    setThermalProgress(100);
    return;
  }

  const challenge = thermalChallengeSteps[thermalChallengeIndex];
  const temperature = Math.round(kiln.temperature);
  const isCoolingChallenge = thermalChallengeIndex === 1;
  thermalChallenge.dataset.state = pyrometerPowered ? "active" : "paused";
  thermalChallengeKicker.textContent =
    `TEMPERATURE CHALLENGE ${thermalChallengeIndex + 1} / ${thermalChallengeSteps.length}`;
  thermalChallengeTitle.textContent = challenge.title;
  thermalChallengeDescription.textContent = challenge.description;

  if (!pyrometerPowered) {
    thermalChallengeStatus.textContent = "POWER OFF · PAUSED";
  } else if (isCoolingChallenge) {
    thermalChallengeStatus.textContent = kiln.ventOpen
      ? `COOLING · ${temperature}°C / 620°C`
      : "OPEN THE COOLING VENT";
    setThermalProgress(((680 - kiln.temperature) / 60) * 100);
    return;
  } else if (kiln.ventOpen !== challenge.ventOpen) {
    thermalChallengeStatus.textContent = challenge.ventOpen
      ? "OPEN THE COOLING VENT"
      : "CLOSE THE COOLING VENT";
  } else if (kiln.temperature < challenge.minimum) {
    thermalChallengeStatus.textContent = `CORE TOO COLD · ${temperature}°C`;
  } else if (kiln.temperature > challenge.maximum) {
    thermalChallengeStatus.textContent = `CORE TOO HOT · ${temperature}°C`;
  } else {
    thermalChallengeStatus.textContent = `HOLDING ${thermalHoldTime.toFixed(1)} / 5.0 SEC`;
  }

  setThermalProgress((thermalHoldTime / 5) * 100);
}

function setThermalProgress(progress) {
  const value = Math.max(0, Math.min(100, Math.round(progress)));
  thermalProgressFill.style.width = `${value}%`;
  thermalProgressTrack.setAttribute("aria-valuenow", String(value));
}

function cycleFilamentColor(index) {
  if (!pyrometerPowered || pyrometerPanel.dataset.match === "true" || alignmentComplete) return;
  filamentColorIndexes[index] = (filamentColorIndexes[index] + 1) % filamentColors.length;
  renderColorMatch();
}

function handleAlignmentPuzzleAction() {
  if (!pyrometerPowered || currentLevel !== 1 || gate.open) return;

  if (alignmentComplete) {
    currentPuzzleIndex = 0;
    alignmentComplete = false;
    resetAlignmentPuzzle();
  } else if (isAlignmentPuzzleSolved()) {
    playSoundEffect("calibration");
    if (currentPuzzleIndex === alignmentPuzzles.length - 1) {
      alignmentComplete = true;
    } else {
      currentPuzzleIndex += 1;
      resetAlignmentPuzzle();
    }
  } else {
    resetAlignmentPuzzle();
  }

  renderColorMatch();
  updateLevelOneWin();
}

function resetAlignmentPuzzle() {
  const targets = alignmentPuzzles[currentPuzzleIndex];
  targets.forEach((target, index) => {
    filamentColorIndexes[index] = (target + index + 1) % filamentColors.length;
  });
}

function isAlignmentPuzzleSolved() {
  return alignmentPuzzles[currentPuzzleIndex].every(
    (target, index) => filamentColorIndexes[index] === target,
  );
}

function renderColorMatch() {
  const targets = alignmentPuzzles[currentPuzzleIndex];
  const matchedCount = targets.filter(
    (target, index) => filamentColorIndexes[index] === target,
  ).length;
  const matched = matchedCount === targets.length;
  targetColorName.textContent = alignmentComplete
    ? "ALL PUZZLES COMPLETE"
    : `PUZZLE ${currentPuzzleIndex + 1} / ${alignmentPuzzles.length}`;
  puzzleProgress.textContent = String(currentPuzzleIndex + 1).padStart(2, "0");
  puzzleProgress.setAttribute(
    "aria-label",
    alignmentComplete ? "All three puzzles complete" : `Puzzle ${currentPuzzleIndex + 1} of ${alignmentPuzzles.length}`,
  );
  pyrometerPanel.dataset.match = String(matched);

  filamentIndicators.forEach((filament, index) => {
    const colorIndex = filamentColorIndexes[index];
    const color = filamentColors[colorIndex];
    const targetColor = filamentColors[targets[index]];
    const control = filamentControls[index];
    const target = alignmentTargets[index];
    target.querySelector(".alignment-target-glass").style.setProperty("--target-color", targetColor.color);
    target.querySelector(".alignment-target-glass").style.setProperty("--target-glow", targetColor.glow);
    target.setAttribute(
      "aria-label",
      `Filament ${filament.dataset.level} target: ${targetColor.name.toLowerCase()}`,
    );
    control.disabled = !pyrometerPowered || matched;
    control.style.setProperty("--filament-color", color.color);
    control.style.setProperty("--filament-glow", color.glow);
    control.setAttribute(
      "aria-label",
      `Filament ${filament.dataset.level}, ${color.name.toLowerCase()}, target ${targetColor.name.toLowerCase()}${colorIndex === targets[index] ? ", aligned" : ""}`,
    );
    filamentColorNames[index].textContent = color.name;
  });

  if (alignmentComplete) {
    colorMatchStatus.textContent = "CALIBRATION COMPLETE · ALL PUZZLES SOLVED";
  } else if (matched) {
    colorMatchStatus.textContent = "PATTERN ALIGNED · PRESS NEXT";
  } else {
    colorMatchStatus.textContent = `${matchedCount} / 4 FILAMENTS ALIGNED`;
  }

  newColorTargetButton.textContent = alignmentComplete
    ? "REPLAY"
    : matched
      ? currentPuzzleIndex === alignmentPuzzles.length - 1
        ? "FINISH"
        : "NEXT"
      : "RESET";
  newColorTargetButton.setAttribute(
    "aria-label",
    alignmentComplete
      ? "Replay filament alignment puzzles"
      : matched
        ? currentPuzzleIndex === alignmentPuzzles.length - 1
          ? "Finish filament alignment puzzles"
          : "Load the next filament alignment puzzle"
        : "Reset this filament alignment puzzle",
  );
}

function scanBasaltCrust() {
  if (!pyrometerPowered) return;

  const ventDistance = Math.hypot(player.x - testVent.x, player.y - testVent.y);
  const playerHasReachedVent = currentLevel === 1 ? tutorial.moved : levelTwo.moved;
  if (!playerHasReachedVent || !testVent.inspected || ventDistance > 180) {
    pyrometerStatus.textContent = !playerHasReachedVent
      ? currentLevel === 1 ? "MOVE TO THE MARKED TEST VENT" : "MOVE TO FAULT VENT 02"
      : !testVent.inspected
        ? "INSPECT VENT WITH E BEFORE SCANNING"
        : currentLevel === 1 ? "MOVE CLOSER TO THE TEST VENT" : "MOVE CLOSER TO VENT 02";
    return;
  }

  const heatSources = [
    {
      x: testVent.x,
      y: testVent.y,
      temperature: currentLevel === 1 ? 980 : 1080,
      radius: 170,
    },
  ];

  const ambientTemperature = 310;
  const measuredTemperature = Math.max(
    ...heatSources.map((source) => {
      const distance = Math.hypot(player.x - source.x, player.y - source.y);
      return ambientTemperature
        + (source.temperature - ambientTemperature) * Math.exp(-distance / source.radius);
    }),
  );
  const roundedTemperature = Math.round(measuredTemperature / 5) * 5;

  pyrometerReading.textContent = String(roundedTemperature);
  if (currentLevel === 1) tutorial.scanned = true;
  else levelTwo.scanned = true;
  playSoundEffect("scan");
  pyrometerStatus.textContent = roundedTemperature >= 1000
    ? "DANGER · EXTREME CRUST HEAT"
    : roundedTemperature >= 700
      ? "HOT · ACTIVE MAGMA FIELD"
      : "SCAN COMPLETE · STABLE";
  const thresholds = [420, 600, 780, 960];
  filamentIndicators.forEach((filament, index) => {
    const active = roundedTemperature >= thresholds[index];
    filament.dataset.lit = String(active);
  });
  updateTutorial();
}

function drawCave(time) {
  const sky = context.createLinearGradient(0, 0, 0, canvas.height);
  sky.addColorStop(0, "#171416");
  sky.addColorStop(0.52, "#34201a");
  sky.addColorStop(1, "#100d0c");
  context.fillStyle = sky;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const glowX = currentLevel === 1 ? 715 : 700;
  const farGlow = context.createRadialGradient(glowX, 350, 8, glowX, 350, 380);
  farGlow.addColorStop(0, currentLevel === 1 ? "rgba(227, 94, 37, 0.42)" : "rgba(166, 82, 214, 0.38)");
  farGlow.addColorStop(0.42, currentLevel === 1 ? "rgba(147, 54, 29, 0.18)" : "rgba(91, 47, 126, 0.2)");
  farGlow.addColorStop(1, "rgba(30, 18, 17, 0)");
  context.fillStyle = farGlow;
  context.fillRect(0, 0, canvas.width, canvas.height);

  drawCeiling();
  drawBackWall();
  drawContainmentFixtures(time);
  drawHangingChain();
  drawRockColumns();
  drawStalagmites();
  drawLavaFissures(time);
  drawLava(time);
  drawPath();
  if (currentLevel === 2) drawSplitVolcanicLanes(time);
  drawContainmentFloorMarkings();
  drawLavaIslands();
  drawPathFissures(time);
  drawBasaltVents(time);
  if (currentLevel === 1) drawCaveProps();
  if (currentLevel === 2) {
    context.fillStyle = "rgba(46, 26, 70, 0.16)";
    context.fillRect(0, 0, canvas.width, canvas.height);
    drawLevelTwoKilnTargets(time);
  }
  drawPlayer(time);
  drawAtmosphere(time);
}

function drawSplitVolcanicLanes(time) {
  context.save();

  const channel = context.createLinearGradient(0, 354, 0, 390);
  channel.addColorStop(0, "#8d3026");
  channel.addColorStop(0.35, "#e65a34");
  channel.addColorStop(1, "#4c1b19");
  context.fillStyle = channel;
  context.fillRect(0, 354, canvas.width, 36);

  context.globalAlpha = 0.38;
  context.strokeStyle = "#ffb56a";
  context.lineWidth = 2;
  for (let index = 0; index < 7; index += 1) {
    const x = (index * 157 + (time / 40) % 157) % canvas.width;
    const y = 361 + (index % 3) * 9;
    context.beginPath();
    context.ellipse(x, y, 13 + (index % 2) * 8, 2, 0, 0, Math.PI * 2);
    context.stroke();
  }
  context.globalAlpha = 1;

  context.fillStyle = "#211b1b";
  context.fillRect(0, 336, canvas.width, 18);
  context.strokeStyle = "rgba(203, 137, 89, 0.58)";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(0, 337);
  context.lineTo(canvas.width, 337);
  context.stroke();

  context.fillStyle = "#302a29";
  context.beginPath();
  context.moveTo(438, 341);
  context.lineTo(522, 341);
  context.lineTo(514, 400);
  context.lineTo(446, 400);
  context.closePath();
  context.fill();
  context.strokeStyle = "#8c6250";
  context.lineWidth = 2;
  context.stroke();

  context.strokeStyle = "rgba(202, 164, 125, 0.32)";
  context.lineWidth = 1;
  for (let y = 350; y < 395; y += 11) {
    context.beginPath();
    context.moveTo(444, y);
    context.lineTo(516, y - 2);
    context.stroke();
  }

  context.fillStyle = "rgba(218, 172, 125, 0.62)";
  context.font = "8px monospace";
  context.fillText("UPPER LANE · KILN A", 18, 328);
  context.fillText("BRIDGE", 458, 378);
  context.fillText("LOWER LANE · KILN B", 18, 410);
  context.restore();
}

function drawLevelTwoKilnTargets(time) {
  kilnTargets.forEach((target) => {
    const color = target.safetyTrip
      ? "#ff6552"
      : target.stabilized
        ? "#a8d69c"
        : target.temperature < target.minimum
          ? "#72bde3"
          : target.temperature > target.maximum
            ? "#ef7850"
            : "#f1b86d";
    const pulse = 0.75 + Math.sin(time / 190 + target.x) * 0.15;
    const glow = context.createRadialGradient(target.x, target.y - 12, 1, target.x, target.y - 12, 48);
    glow.addColorStop(0, `${color}66`);
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    context.fillStyle = glow;
    context.fillRect(target.x - 50, target.y - 62, 100, 92);

    context.fillStyle = "rgba(4, 4, 6, 0.64)";
    context.beginPath();
    context.ellipse(target.x, target.y + 3, 25, 6, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#242426";
    context.fillRect(target.x - 19, target.y - 25, 38, 26);
    context.strokeStyle = "#80624d";
    context.lineWidth = 2;
    context.strokeRect(target.x - 19, target.y - 25, 38, 26);
    context.fillStyle = "#101114";
    context.fillRect(target.x - 12, target.y - 19, 24, 15);
    context.globalAlpha = pulse;
    context.fillStyle = color;
    context.beginPath();
    context.arc(target.x, target.y - 11, 5, 0, Math.PI * 2);
    context.fill();
    context.globalAlpha = 1;
    context.fillStyle = "#e0c4a4";
    context.font = "7px monospace";
    context.fillText(target.name.toUpperCase(), target.x - 18, target.y - 31);
    context.fillStyle = color;
    context.font = "6px monospace";
    context.fillText(`${target.minimum}-${target.maximum} C`, target.x - 21, target.y + 12);
  });
}

function drawContainmentFixtures(time) {
  context.save();

  const supportXs = [76, 336, 624, 884];
  supportXs.forEach((x, index) => {
    const support = context.createLinearGradient(x, 0, x + 17, 0);
    support.addColorStop(0, "#171819");
    support.addColorStop(0.5, "#4a4038");
    support.addColorStop(1, "#171819");
    context.fillStyle = support;
    context.fillRect(x, 174, 13, 214);

    context.strokeStyle = "rgba(201, 140, 91, 0.3)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(x + 2, 185);
    context.lineTo(x + 2, 374);
    context.stroke();

    const lampPulse = 0.45 + Math.sin(time / 300 + index * 2) * 0.18;
    context.fillStyle = `rgba(242, 123, 61, ${lampPulse})`;
    context.fillRect(x + 4, 223, 5, 3);
    context.fillRect(x + 4, 362, 5, 3);
  });

  context.strokeStyle = "#403b36";
  context.lineWidth = 8;
  context.beginPath();
  context.moveTo(80, 196);
  context.lineTo(880, 196);
  context.moveTo(88, 229);
  context.lineTo(872, 229);
  context.stroke();

  context.strokeStyle = "rgba(193, 139, 94, 0.35)";
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(80, 191);
  context.lineTo(880, 191);
  context.moveTo(88, 224);
  context.lineTo(872, 224);
  context.stroke();

  context.fillStyle = "#211d1b";
  context.fillRect(660, 264, 90, 72);
  context.strokeStyle = "#6b5947";
  context.lineWidth = 2;
  context.strokeRect(660, 264, 90, 72);
  context.fillStyle = "#131516";
  context.fillRect(670, 274, 70, 38);
  context.strokeStyle = "rgba(199, 144, 96, 0.52)";
  context.lineWidth = 1;
  context.strokeRect(670, 274, 70, 38);
  context.fillStyle = "#d2a176";
  context.font = "8px monospace";
  context.fillText(currentLevel === 1 ? "VENT 01" : "DUAL KILN", 676, 287);
  context.fillStyle =
    currentLevel === 1
      ? kiln.temperature >= 700 ? "#ef8060" : "#b9d19a"
      : "#b9d19a";
  context.font = "10px monospace";
  context.fillText(
    currentLevel === 1 ? `${Math.round(kiln.temperature)} C` : "A+B LINKED",
    676,
    303,
  );
  context.fillStyle = `rgba(245, 139, 72, ${0.5 + Math.sin(time / 240) * 0.25})`;
  context.beginPath();
  context.arc(730, 324, 3, 0, Math.PI * 2);
  context.fill();

  context.restore();
}

function drawContainmentFloorMarkings() {
  context.save();
  context.setLineDash([7, 6]);
  context.strokeStyle = "rgba(221, 165, 99, 0.48)";
  context.lineWidth = 2;
  context.beginPath();
  context.ellipse(testVent.x, testVent.groundY + 1, 52, 16, 0, 0, Math.PI * 2);
  context.stroke();
  context.setLineDash([]);

  context.fillStyle = "rgba(197, 138, 82, 0.42)";
  context.font = "8px monospace";
  context.fillText(
    currentLevel === 1 ? "TEST ZONE 01" : "FAULT ZONE 02",
    testVent.x - 39,
    currentLevel === 1 ? testVent.groundY + 27 : testVent.groundY - 12,
  );
  context.restore();
}

function drawCeiling() {
  context.beginPath();
  context.moveTo(0, 0);
  context.lineTo(canvas.width, 0);
  context.lineTo(canvas.width, 118);
  context.lineTo(892, 143);
  context.lineTo(841, 125);
  context.lineTo(804, 176);
  context.lineTo(773, 128);
  context.lineTo(716, 151);
  context.lineTo(679, 111);
  context.lineTo(622, 141);
  context.lineTo(572, 91);
  context.lineTo(530, 135);
  context.lineTo(480, 102);
  context.lineTo(428, 142);
  context.lineTo(386, 112);
  context.lineTo(340, 158);
  context.lineTo(298, 121);
  context.lineTo(249, 149);
  context.lineTo(202, 108);
  context.lineTo(167, 146);
  context.lineTo(121, 115);
  context.lineTo(81, 157);
  context.lineTo(42, 127);
  context.lineTo(0, 151);
  context.closePath();
  const ceiling = context.createLinearGradient(0, 0, 0, 180);
  ceiling.addColorStop(0, "#100e10");
  ceiling.addColorStop(1, "#231a19");
  context.fillStyle = ceiling;
  context.fill();

  const teeth = [
    [107, 125, 18, 65],
    [219, 112, 23, 86],
    [322, 131, 16, 54],
    [461, 117, 24, 93],
    [566, 104, 18, 68],
    [684, 123, 22, 79],
    [806, 139, 16, 61],
    [912, 128, 22, 76],
  ];

  teeth.forEach(([x, y, width, length], index) => {
    context.beginPath();
    context.moveTo(x - width, y);
    context.lineTo(x + width, y);
    context.lineTo(x + (index % 2 ? 3 : -4), y + length);
    context.closePath();
    context.fillStyle = index % 2 ? "#20191a" : "#1a1718";
    context.fill();
    context.strokeStyle = "rgba(204, 104, 66, 0.09)";
    context.stroke();
  });
}

function drawBackWall() {
  context.beginPath();
  context.moveTo(0, 178);
  context.lineTo(83, 158);
  context.lineTo(144, 187);
  context.lineTo(217, 171);
  context.lineTo(282, 200);
  context.lineTo(348, 168);
  context.lineTo(414, 191);
  context.lineTo(473, 164);
  context.lineTo(538, 190);
  context.lineTo(608, 158);
  context.lineTo(673, 184);
  context.lineTo(740, 152);
  context.lineTo(805, 180);
  context.lineTo(875, 153);
  context.lineTo(960, 174);
  context.lineTo(960, 414);
  context.lineTo(0, 414);
  context.closePath();
  const wall = context.createLinearGradient(0, 150, 0, 430);
  wall.addColorStop(0, "#342522");
  wall.addColorStop(0.48, "#241a19");
  wall.addColorStop(1, "#211716");
  context.fillStyle = wall;
  context.fill();

  context.save();
  context.globalAlpha = 0.38;
  for (let i = 0; i < 13; i += 1) {
    const x = i * 83 - 22;
    const y = 205 + ((i * 47) % 126);
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + 24, y - 15);
    context.lineTo(x + 71, y + 6);
    context.lineTo(x + 48, y + 17);
    context.closePath();
    context.fillStyle = i % 2 ? "#47302a" : "#161415";
    context.fill();
  }
  context.restore();

  drawBasaltWall();

  context.fillStyle = "rgba(249, 131, 63, 0.07)";
  context.beginPath();
  context.ellipse(715, 338, 187, 94, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = gate.open ? "#24120f" : "#170f10";
  context.beginPath();
  context.moveTo(745, 374);
  context.lineTo(752, 297);
  context.lineTo(779, 270);
  context.lineTo(809, 298);
  context.lineTo(816, 374);
  context.closePath();
  context.fill();
  context.fillRect(776, 320, 9, 54);

  if (gate.open) {
    const portal = context.createLinearGradient(0, 294, 0, 376);
    portal.addColorStop(0, "rgba(242, 138, 72, 0.03)");
    portal.addColorStop(0.7, "rgba(241, 101, 48, 0.35)");
    portal.addColorStop(1, "rgba(255, 190, 103, 0.68)");
    context.fillStyle = portal;
    context.fillRect(762, 300, 35, 74);
  }

  context.strokeStyle = gate.open
    ? "rgba(255, 164, 91, 0.78)"
    : "rgba(228, 123, 72, 0.3)";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(752, 374);
  context.lineTo(758, 300);
  context.lineTo(779, 276);
  context.lineTo(802, 300);
  context.lineTo(809, 374);
  context.stroke();
}

function drawBasaltWall() {
  let x = 89;
  let index = 0;

  while (x < 920) {
    const width = 34 + ((index * 17) % 21);
    const top = 190 + Math.sin(index * 2.4) * 13 + Math.cos(index * 0.8) * 6;
    const bottom = 405 + Math.sin(index * 1.7) * 8;
    const shade = 27 + (index * 7) % 13;

    context.beginPath();
    context.moveTo(x, top + 8);
    context.lineTo(x + width * 0.22, top);
    context.lineTo(x + width * 0.83, top + 5);
    context.lineTo(x + width, top + 18);
    context.lineTo(x + width * 0.94, bottom - 18);
    context.lineTo(x + width * 0.74, bottom);
    context.lineTo(x + width * 0.13, bottom - 4);
    context.lineTo(x + 2, bottom - 20);
    context.closePath();
    context.fillStyle = `rgb(${shade} ${shade - 2} ${shade - 1})`;
    context.fill();
    context.strokeStyle = "rgba(8, 8, 10, 0.72)";
    context.lineWidth = 2;
    context.stroke();

    context.beginPath();
    context.moveTo(x + width * 0.18, top + 7);
    context.lineTo(x + width * 0.49, top + 10);
    context.lineTo(x + width * 0.54, bottom - 5);
    context.lineTo(x + width * 0.15, bottom - 8);
    context.lineTo(x + 3, bottom - 22);
    context.closePath();
    context.fillStyle = `rgba(111, 101, 94, ${0.08 + (index % 3) * 0.025})`;
    context.fill();

    context.beginPath();
    context.moveTo(x + width * 0.55, top + 10);
    context.lineTo(x + width * 0.82, top + 7);
    context.lineTo(x + width - 2, top + 20);
    context.lineTo(x + width * 0.94, bottom - 18);
    context.lineTo(x + width * 0.75, bottom - 2);
    context.lineTo(x + width * 0.57, bottom - 7);
    context.closePath();
    context.fillStyle = `rgba(4, 5, 7, ${0.28 + (index % 4) * 0.04})`;
    context.fill();

    if (index % 2 === 0) {
      const crackY = top + 74 + (index % 4) * 23;
      context.strokeStyle = "rgba(8, 8, 9, 0.8)";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(x + width * 0.13, crackY);
      context.lineTo(x + width * 0.37, crackY + 5);
      context.lineTo(x + width * 0.44, crackY + 13);
      context.stroke();
    }

    context.strokeStyle = "rgba(232, 118, 65, 0.11)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(x + width * 0.85, top + 18);
    context.lineTo(x + width * 0.79, top + 54);
    context.stroke();

    x += width + 3;
    index += 1;
  }
}

function drawRockColumns() {
  const columns = [
    [0, 155, 95, 445, "#191718"],
    [58, 174, 48, 430, "#21191a"],
    [877, 168, 83, 438, "#191718"],
    [830, 193, 44, 424, "#21191a"],
  ];

  columns.forEach(([x, top, width, bottom, color], index) => {
    context.beginPath();
    context.moveTo(x, top);
    context.lineTo(x + width * 0.48, top + 39);
    context.lineTo(x + width * 0.72, top + 121);
    context.lineTo(x + width * 0.55, top + 197);
    context.lineTo(x + width, bottom);
    context.lineTo(x, bottom);
    context.closePath();
    context.fillStyle = color;
    context.fill();

    context.strokeStyle = index % 2 ? "rgba(173, 93, 61, 0.16)" : "rgba(0, 0, 0, 0.5)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(x + width * 0.48, top + 40);
    context.lineTo(x + width * 0.65, top + 112);
    context.lineTo(x + width * 0.5, top + 184);
    context.stroke();
  });
}

function drawHangingChain() {
  context.save();
  context.strokeStyle = "#342b29";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(615, 146);
  context.bezierCurveTo(610, 169, 622, 184, 615, 205);
  context.stroke();

  context.strokeStyle = "rgba(201, 133, 91, 0.28)";
  context.lineWidth = 1;
  for (let y = 151; y < 201; y += 9) {
    const x = 615 + Math.sin(y * 0.12) * 4;
    context.beginPath();
    context.ellipse(x, y, 3, 5, 0.25, 0, Math.PI * 2);
    context.stroke();
  }
  context.beginPath();
  context.moveTo(615, 203);
  context.lineTo(622, 213);
  context.lineTo(617, 219);
  context.stroke();
  context.restore();
}

function drawStalagmites() {
  const formations = [
    [107, 401, 38, 63],
    [376, 397, 27, 44],
    [584, 397, 43, 69],
    [887, 400, 40, 58],
  ];

  formations.forEach(([x, base, width, height], index) => {
    context.beginPath();
    context.moveTo(x - width, base);
    context.lineTo(x - width * 0.55, base - height * 0.34);
    context.lineTo(x - width * 0.25, base - height * 0.3);
    context.lineTo(x + width * 0.08, base - height);
    context.lineTo(x + width * 0.28, base - height * 0.48);
    context.lineTo(x + width * 0.62, base - height * 0.56);
    context.lineTo(x + width, base);
    context.closePath();
    context.fillStyle = index % 2 ? "#201a1b" : "#191719";
    context.fill();
    context.strokeStyle = "rgba(171, 106, 75, 0.15)";
    context.lineWidth = 1;
    context.stroke();

    context.beginPath();
    context.moveTo(x + width * 0.08, base - height);
    context.lineTo(x + width * 0.28, base - height * 0.48);
    context.lineTo(x + width * 0.1, base - 4);
    context.lineTo(x - width * 0.16, base - 5);
    context.closePath();
    context.fillStyle = "rgba(105, 78, 69, 0.2)";
    context.fill();
  });
}

function drawLavaFissures(time) {
  const fissures = [[testVent.x, 356, 0.8]];

  fissures.forEach(([x, y, intensity], index) => {
    const flicker = 0.82 + Math.sin(time / 180 + index * 2) * 0.12;
    const glow = context.createRadialGradient(x, y + 23, 1, x, y + 23, 42);
    glow.addColorStop(0, `rgba(255, 104, 35, ${0.34 * intensity * flicker})`);
    glow.addColorStop(1, "rgba(255, 75, 24, 0)");
    context.fillStyle = glow;
    context.fillRect(x - 45, y - 22, 90, 90);

    context.save();
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x - 5, y + 12);
    context.lineTo(x + 3, y + 21);
    context.lineTo(x - 3, y + 31);
    context.lineTo(x + 1, y + 42);
    context.strokeStyle = `rgba(235, 75, 28, ${0.45 * intensity * flicker})`;
    context.lineWidth = 7;
    context.stroke();

    context.beginPath();
    context.moveTo(x, y + 2);
    context.lineTo(x - 4, y + 13);
    context.lineTo(x + 2, y + 22);
    context.lineTo(x - 2, y + 31);
    context.strokeStyle = `rgba(255, 174, 76, ${0.65 * intensity * flicker})`;
    context.lineWidth = 1.5;
    context.stroke();
    context.restore();
  });
}

function drawLava(time) {
  const surface = 457 + Math.sin(time / 650) * 3 + Math.sin(time / 230) * 1.2;
  const lava = context.createLinearGradient(0, surface - 30, 0, canvas.height);
  lava.addColorStop(0, "#e65c2d");
  lava.addColorStop(0.16, "#9d321d");
  lava.addColorStop(0.55, "#4a1b16");
  lava.addColorStop(1, "#1c1112");
  context.beginPath();
  context.moveTo(0, surface);
  for (let x = 0; x <= canvas.width; x += 40) {
    const y =
      surface +
      Math.sin(x * 0.025 + time / 480) * 6 +
      Math.sin(x * 0.061 - time / 760) * 2.5;
    context.lineTo(x, y);
  }
  context.lineTo(canvas.width, canvas.height);
  context.lineTo(0, canvas.height);
  context.closePath();
  context.fillStyle = lava;
  context.fill();

  context.save();
  context.globalAlpha = 0.3;
  context.strokeStyle = "#ffb56a";
  context.lineWidth = 2;
  for (let i = 0; i < 7; i += 1) {
    const x = (i * 157 + (time / 40) % 157) % canvas.width;
    const y = surface + 23 + (i % 3) * 26;
    context.beginPath();
    context.ellipse(x, y, 15 + (i % 2) * 9, 2, 0, 0, Math.PI * 2);
    context.stroke();
  }
  context.restore();

  const glow = context.createRadialGradient(520, surface, 5, 520, surface, 250);
  glow.addColorStop(0, "rgba(255, 104, 42, 0.23)");
  glow.addColorStop(1, "rgba(255, 104, 42, 0)");
  context.fillStyle = glow;
  context.fillRect(0, surface - 160, canvas.width, 260);

  context.save();
  context.globalCompositeOperation = "screen";
  context.lineCap = "round";
  for (let index = 0; index < 5; index += 1) {
    const travel = (time * 0.028 + index * 207) % (canvas.width + 150) - 75;
    const y = surface + 19 + (index % 3) * 25 + Math.sin(time / 520 + index) * 4;
    const shimmer = 0.14 + (Math.sin(time / 270 + index * 1.8) + 1) * 0.08;
    context.beginPath();
    context.moveTo(travel - 42, y);
    context.bezierCurveTo(
      travel - 12,
      y - 5,
      travel + 16,
      y + 5,
      travel + 48,
      y - 1,
    );
    context.strokeStyle = `rgba(255, ${133 + (index % 3) * 18}, 57, ${shimmer})`;
    context.lineWidth = 1.5 + (index % 2);
    context.shadowColor = "rgba(255, 113, 42, 0.72)";
    context.shadowBlur = 8;
    context.stroke();
  }

  for (let index = 0; index < 5; index += 1) {
    const phase = (time / 1250 + index * 0.23) % 1;
    const x = (index * 193 + Math.sin(time / 570 + index) * 24) % canvas.width;
    const baseY = surface + 32 + (index % 3) * 24;
    const y = baseY - phase * 22;
    const bubble = Math.sin(phase * Math.PI);
    if (bubble < 0.12) continue;

    context.beginPath();
    context.ellipse(x, y, 2 + bubble * 2, 1.5 + bubble * 1.5, 0, 0, Math.PI * 2);
    context.strokeStyle = `rgba(255, 192, 106, ${bubble * 0.42})`;
    context.lineWidth = 1;
    context.shadowColor = "rgba(255, 126, 46, 0.8)";
    context.shadowBlur = 7;
    context.stroke();
  }
  context.restore();
}

function drawLavaIslands() {
  const islands = [[520, 495, 184, 45]];

  islands.forEach(([x, y, width, height], index) => {
    context.beginPath();
    context.moveTo(x - width * 0.65, canvas.height);
    context.lineTo(x - width * 0.57, y + 12);
    context.lineTo(x - width * 0.22, y + 3);
    context.lineTo(x - width * 0.03, y - 10);
    context.lineTo(x + width * 0.18, y + 1);
    context.lineTo(x + width * 0.52, y - 3);
    context.lineTo(x + width * 0.65, y + 11);
    context.lineTo(x + width * 0.72, canvas.height);
    context.closePath();
    context.fillStyle = index % 2 ? "#171719" : "#1d1919";
    context.fill();

    context.strokeStyle = "rgba(229, 111, 58, 0.42)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(x - width * 0.57, y + 12);
    context.lineTo(x - width * 0.22, y + 3);
    context.lineTo(x - width * 0.03, y - 10);
    context.lineTo(x + width * 0.18, y + 1);
    context.lineTo(x + width * 0.52, y - 3);
    context.stroke();

    context.strokeStyle = "rgba(7, 7, 9, 0.75)";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(x - width * 0.2, y + 4);
    context.lineTo(x - width * 0.13, y + 17);
    context.lineTo(x - width * 0.3, y + 25);
    context.moveTo(x + width * 0.28, y + 2);
    context.lineTo(x + width * 0.22, y + 14);
    context.stroke();
  });
}

function drawPath() {
  context.beginPath();
  context.moveTo(0, 401);
  context.lineTo(82, 392);
  context.lineTo(169, 401);
  context.lineTo(252, 390);
  context.lineTo(344, 397);
  context.lineTo(428, 386);
  context.lineTo(519, 394);
  context.lineTo(616, 386);
  context.lineTo(704, 395);
  context.lineTo(790, 387);
  context.lineTo(874, 398);
  context.lineTo(960, 387);
  context.lineTo(960, 465);
  context.lineTo(0, 465);
  context.closePath();
  const ground = context.createLinearGradient(0, 390, 0, 466);
  ground.addColorStop(0, "#30211c");
  ground.addColorStop(0.22, "#1d1716");
  ground.addColorStop(1, "#211515");
  context.fillStyle = ground;
  context.fill();

  context.strokeStyle = "rgba(197, 117, 73, 0.32)";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(0, 401);
  context.lineTo(82, 392);
  context.lineTo(169, 401);
  context.lineTo(252, 390);
  context.lineTo(344, 397);
  context.lineTo(428, 386);
  context.lineTo(519, 394);
  context.lineTo(616, 386);
  context.lineTo(704, 395);
  context.lineTo(790, 387);
  context.lineTo(874, 398);
  context.lineTo(960, 387);
  context.stroke();

  const stones = [
    [122, 412, 47, 10],
    [315, 405, 38, 8],
    [561, 410, 59, 11],
    [760, 405, 42, 8],
    [906, 413, 33, 7],
  ];
  stones.forEach(([x, y, width, height]) => {
    context.beginPath();
    context.ellipse(x, y, width / 2, height / 2, 0, 0, Math.PI * 2);
    context.fillStyle = "#493128";
    context.fill();
    context.strokeStyle = "rgba(231, 154, 97, 0.2)";
    context.stroke();
  });
}

function drawPathFissures(time) {
  const cracks = [[testVent.x - 26, currentLevel === 1 ? 393 : 356]];

  cracks.forEach(([x, y], index) => {
    const pulse = 0.5 + (Math.sin(time / 240 + index * 2) + 1) * 0.2;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + 8, y + 3);
    context.lineTo(x + 12, y - 1);
    context.lineTo(x + 22, y + 2);
    context.strokeStyle = `rgba(255, 128, 57, ${pulse})`;
    context.lineWidth = 1.5;
    context.stroke();
  });
}

function updateBasaltVents(deltaTime) {
  ventClock += deltaTime;

  basaltVents.forEach((vent) => {
    vent.pulse = Math.max(0, vent.pulse - deltaTime * 1.8);
    if (ventClock >= vent.nextBurst) {
      vent.nextBurst += vent.interval;
      vent.pulse = 1;
      vent.emission += 1;
      emitVentBurst(vent);
      playSoundEffect("vent");
    }
  });

  for (let index = ventParticles.length - 1; index >= 0; index -= 1) {
    const particle = ventParticles[index];
    particle.age += deltaTime;
    particle.x += particle.vx * deltaTime;
    particle.y += particle.vy * deltaTime;
    particle.vx *= Math.max(0, 1 - deltaTime * 0.7);
    particle.vy += particle.gravity * deltaTime;

    if (particle.kind === "magma" && particle.y >= particle.groundY) {
      ventCrust.push({
        x: particle.x,
        y: particle.groundY - 2,
        size: particle.size * (0.8 + (particle.seed % 4) * 0.08),
        age: 0,
        seed: particle.seed,
      });
      if (ventCrust.length > 42) ventCrust.shift();
      ventParticles.splice(index, 1);
    } else if (particle.age >= particle.life) {
      ventParticles.splice(index, 1);
    }
  }

  ventCrust.forEach((fragment) => {
    fragment.age += deltaTime;
  });
}

function emitVentBurst(vent) {
  const seed = vent.emission * 17 + vent.x;
  for (let index = 0; index < 8; index += 1) {
    const variation = Math.sin(seed * 0.11 + index * 2.4);
    const magma = index < 5;
    ventParticles.push({
      kind: magma ? "magma" : "steam",
      x: vent.x + variation * 9,
      y: vent.groundY - 9,
      vx: variation * (magma ? 49 : 25),
      vy: magma ? -94 - (index % 3) * 21 : -37 - (index % 3) * 11,
      gravity: magma ? 190 : -4,
      groundY: vent.groundY,
      size: magma ? 3 + (index % 3) * 1.2 : 9 + (index % 3) * 4,
      age: 0,
      life: magma ? 1.35 : 1.2 + (index % 3) * 0.25,
      seed: index + vent.emission,
    });
  }
}

function drawBasaltVents(time) {
  basaltVents.forEach((vent) => {
    const pulse = vent.pulse > 0
      ? Math.min(1, vent.pulse + Math.sin(time / 95 + vent.x) * 0.05)
      : 0;
    const glow = context.createRadialGradient(
      vent.x,
      vent.groundY - 7,
      1,
      vent.x,
      vent.groundY - 7,
      34 + pulse * 34,
    );
    glow.addColorStop(0, `rgba(255, 91, 37, ${0.22 + pulse * 0.37})`);
    glow.addColorStop(0.45, `rgba(199, 61, 32, ${0.1 + pulse * 0.16})`);
    glow.addColorStop(1, "rgba(132, 38, 27, 0)");
    context.fillStyle = glow;
    context.fillRect(vent.x - 70, vent.groundY - 75, 140, 120);

    context.beginPath();
    context.moveTo(vent.x - 28, vent.groundY + 1);
    context.lineTo(vent.x - 23, vent.groundY - 8);
    context.lineTo(vent.x - 14, vent.groundY - 6);
    context.lineTo(vent.x - 8, vent.groundY - 14);
    context.lineTo(vent.x + 1, vent.groundY - 9);
    context.lineTo(vent.x + 11, vent.groundY - 15);
    context.lineTo(vent.x + 19, vent.groundY - 7);
    context.lineTo(vent.x + 27, vent.groundY - 9);
    context.lineTo(vent.x + 31, vent.groundY + 1);
    context.closePath();
    context.fillStyle = "#191719";
    context.fill();
    context.strokeStyle = "rgba(120, 74, 56, 0.62)";
    context.lineWidth = 1.5;
    context.stroke();

    context.beginPath();
    context.ellipse(vent.x, vent.groundY - 8, 12 + pulse * 2, 4 + pulse, 0, 0, Math.PI * 2);
    context.fillStyle = "#09090b";
    context.fill();
    context.strokeStyle = `rgba(245, 103, 48, ${0.28 + pulse * 0.6})`;
    context.lineWidth = 1.5;
    context.stroke();

    context.save();
    context.globalCompositeOperation = "screen";
    const core = context.createRadialGradient(vent.x, vent.groundY - 8, 0, vent.x, vent.groundY - 8, 13);
    core.addColorStop(0, `rgba(255, 188, 94, ${0.24 + pulse * 0.68})`);
    core.addColorStop(0.35, `rgba(255, 93, 38, ${0.13 + pulse * 0.55})`);
    core.addColorStop(1, "rgba(255, 71, 29, 0)");
    context.fillStyle = core;
    context.fillRect(vent.x - 15, vent.groundY - 23, 30, 30);
    context.restore();
  });

  ventCrust.forEach((fragment) => {
    drawCrustedFragment(fragment);
  });

  ventParticles.forEach((particle) => {
    const lifeRatio = particle.age / particle.life;
    if (particle.kind === "steam") {
      const opacity = (1 - lifeRatio) * 0.22;
      context.fillStyle = `rgba(170, 155, 143, ${opacity})`;
      context.beginPath();
      context.ellipse(
        particle.x,
        particle.y,
        particle.size * (0.55 + lifeRatio * 0.8),
        particle.size * (0.4 + lifeRatio * 0.65),
        0,
        0,
        Math.PI * 2,
      );
      context.fill();
      return;
    }

    const cooling = Math.min(1, lifeRatio * 1.5);
    const red = Math.round(255 - cooling * 210);
    const green = Math.round(146 - cooling * 110);
    const blue = Math.round(62 - cooling * 42);
    context.save();
    context.shadowColor = `rgba(255, 105, 46, ${1 - cooling * 0.8})`;
    context.shadowBlur = (1 - cooling * 0.8) * 11;
    context.fillStyle = `rgb(${red} ${green} ${blue})`;
    context.beginPath();
    context.ellipse(
      particle.x,
      particle.y,
      particle.size * (1 - lifeRatio * 0.2),
      particle.size * 0.8,
      particle.age * 4,
      0,
      Math.PI * 2,
    );
    context.fill();
    context.restore();
  });

  if (ventParticles.length > 100) {
    ventParticles.splice(0, ventParticles.length - 100);
  }
}

function drawCrustedFragment(fragment) {
  const size = fragment.size;
  const glow = Math.max(0, 1 - fragment.age / 8);
  const points = 6;

  context.beginPath();
  for (let index = 0; index <= points; index += 1) {
    const angle = (index / points) * Math.PI * 2;
    const variation = 0.72 + ((index * 7 + fragment.seed) % 5) * 0.07;
    const x = fragment.x + Math.cos(angle) * size * variation;
    const y = fragment.y + Math.sin(angle) * size * variation * 0.62;
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.closePath();
  context.fillStyle = fragment.age < 1.4 ? "#493024" : "#1d1b1c";
  context.fill();
  context.strokeStyle = `rgba(232, 93, 47, ${glow * 0.72})`;
  context.lineWidth = 1;
  context.stroke();
}

function drawCaveProps() {
  const x = 706;
  const y = 386;

  context.fillStyle = "rgba(5, 5, 6, 0.6)";
  context.beginPath();
  context.ellipse(x, y + 5, 34, 7, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#272728";
  context.fillRect(x - 24, y - 25, 48, 25);
  context.strokeStyle = "#7b6149";
  context.lineWidth = 2;
  context.strokeRect(x - 24, y - 25, 48, 25);

  context.fillStyle = "#121516";
  context.fillRect(x - 18, y - 20, 36, 13);
  context.fillStyle = "#c29b70";
  context.font = "6px monospace";
  context.fillText("PYROMETER", x - 16, y - 12);

  context.strokeStyle = "#a37c55";
  context.lineWidth = 2;
  context.beginPath();
  context.arc(x, y - 32, 8, Math.PI, Math.PI * 2);
  context.lineTo(x + 8, y - 25);
  context.moveTo(x, y - 32);
  context.lineTo(x + 4, y - 37);
  context.stroke();

  context.fillStyle = "#ed9855";
  context.beginPath();
  context.arc(x + 4, y - 37, 1.5, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#4a4038";
  context.fillRect(x - 19, y, 5, 9);
  context.fillRect(x + 14, y, 5, 9);
}

function drawCrystalCluster(x, y, scale, time) {
  const glow = context.createRadialGradient(x, y - 16, 1, x, y - 16, 45 * scale);
  glow.addColorStop(0, "rgba(238, 133, 64, 0.2)");
  glow.addColorStop(1, "rgba(238, 133, 64, 0)");
  context.fillStyle = glow;
  context.fillRect(x - 48 * scale, y - 65 * scale, 96 * scale, 80 * scale);

  const crystals = [
    [-14, 0, 27, 0.68],
    [0, -4, 39, 0.94],
    [13, 1, 23, 0.58],
    [-24, 4, 17, 0.5],
  ];

  crystals.forEach(([offset, baseOffset, height, brightness], index) => {
    const flicker = 0.88 + Math.sin(time / 310 + index) * 0.08;
    const crystalX = x + offset * scale;
    const baseY = y + baseOffset * scale;
    const crystalWidth = (7 + index % 2) * scale;
    const crystalHeight = height * scale;

    context.beginPath();
    context.moveTo(crystalX - crystalWidth, baseY);
    context.lineTo(crystalX - crystalWidth * 0.65, baseY - crystalHeight * 0.68);
    context.lineTo(crystalX, baseY - crystalHeight);
    context.lineTo(crystalX + crystalWidth * 0.7, baseY - crystalHeight * 0.63);
    context.lineTo(crystalX + crystalWidth, baseY);
    context.closePath();
    context.fillStyle = `rgba(135, 67, 39, ${brightness * flicker})`;
    context.fill();
    context.strokeStyle = "rgba(255, 178, 98, 0.62)";
    context.lineWidth = 1;
    context.stroke();

    context.beginPath();
    context.moveTo(crystalX, baseY - crystalHeight + 2);
    context.lineTo(crystalX + crystalWidth * 0.7, baseY - crystalHeight * 0.63);
    context.lineTo(crystalX + crystalWidth * 0.18, baseY - 2);
    context.closePath();
    context.fillStyle = "rgba(255, 174, 91, 0.33)";
    context.fill();
  });
}

function drawAbandonedMineCart() {
  const x = 518;
  const y = 389;

  context.fillStyle = "rgba(5, 5, 6, 0.46)";
  context.beginPath();
  context.ellipse(x, y + 6, 39, 7, 0, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "#292526";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(x - 25, y + 1);
  context.lineTo(x + 28, y + 1);
  context.stroke();

  [-18, 19].forEach((wheelX) => {
    context.beginPath();
    context.arc(x + wheelX, y + 2, 6, 0, Math.PI * 2);
    context.fillStyle = "#171719";
    context.fill();
    context.strokeStyle = "#72513d";
    context.lineWidth = 1.5;
    context.stroke();
  });

  context.beginPath();
  context.moveTo(x - 25, y - 22);
  context.lineTo(x + 25, y - 22);
  context.lineTo(x + 18, y - 3);
  context.lineTo(x - 19, y - 3);
  context.closePath();
  context.fillStyle = "#302725";
  context.fill();
  context.strokeStyle = "#77503a";
  context.lineWidth = 2;
  context.stroke();

  context.strokeStyle = "rgba(177, 115, 77, 0.65)";
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(x - 17, y - 17);
  context.lineTo(x + 16, y - 17);
  context.moveTo(x - 14, y - 11);
  context.lineTo(x + 14, y - 11);
  context.stroke();

  context.fillStyle = "#40332c";
  context.beginPath();
  context.moveTo(x - 16, y - 23);
  context.lineTo(x - 9, y - 32);
  context.lineTo(x - 1, y - 24);
  context.lineTo(x + 9, y - 34);
  context.lineTo(x + 19, y - 22);
  context.closePath();
  context.fill();
}

function drawSparks(time) {
  context.save();
  context.globalCompositeOperation = "screen";
  sparks.forEach((spark) => {
    const drift = (time / 35 + spark.phase * 9) % 42;
    const alpha = 0.25 + (Math.sin(time / 280 + spark.phase) + 1) * 0.28;
    const x = spark.x + Math.sin(time / 900 + spark.phase) * 7;
    const y = spark.y - drift;
    context.shadowColor = `rgba(255, 127, 54, ${alpha})`;
    context.shadowBlur = 4 + spark.size * 2;
    context.fillStyle = `rgba(255, ${139 + (spark.phase % 70)}, 72, ${alpha})`;
    context.beginPath();
    context.arc(x, y, spark.size, 0, Math.PI * 2);
    context.fill();

    if (spark.size > 1.5) {
      context.beginPath();
      context.moveTo(x, y + spark.size);
      context.lineTo(x - Math.sin(time / 420 + spark.phase) * 2, y + spark.size + 4);
      context.strokeStyle = `rgba(255, 151, 77, ${alpha * 0.42})`;
      context.lineWidth = 1;
      context.stroke();
    }
  });
  context.restore();
}

function drawPlayer(time) {
  const stride = player.moving ? Math.sin(player.walkTime) : 0;
  const bob = player.moving ? Math.abs(stride) * 1.7 : Math.sin(time / 520) * 0.55;
  const lanternX = player.x + Math.cos(player.spotlightAngle) * 17;
  const lanternY = player.y - 28 + Math.sin(player.spotlightAngle) * 8;
  const glow = context.createRadialGradient(lanternX, lanternY, 3, lanternX, lanternY, 132);
  glow.addColorStop(0, "rgba(255, 187, 105, 0.38)");
  glow.addColorStop(0.35, "rgba(222, 101, 48, 0.16)");
  glow.addColorStop(1, "rgba(222, 101, 48, 0)");
  context.fillStyle = glow;
  context.fillRect(lanternX - 135, lanternY - 135, 270, 270);

  context.save();
  context.translate(player.x, player.y + bob);
  context.scale(player.direction, 1);

  context.fillStyle = "rgba(3, 4, 6, 0.64)";
  context.beginPath();
  context.ellipse(0, 3, 17, 5, 0, 0, Math.PI * 2);
  context.fill();

  context.lineCap = "round";
  context.lineJoin = "round";

  context.fillStyle = "#272a2b";
  context.beginPath();
  context.moveTo(-12, -38);
  context.lineTo(-20, -35);
  context.lineTo(-21, -19);
  context.lineTo(-14, -17);
  context.lineTo(-8, -29);
  context.closePath();
  context.fill();

  context.fillStyle = "#69503b";
  context.beginPath();
  context.ellipse(-16, -38, 6, 9, -0.2, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#b28a5d";
  context.beginPath();
  context.ellipse(-16, -39, 5, 7, -0.2, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#343536";
  context.beginPath();
  context.moveTo(-8, -40);
  context.lineTo(3, -43);
  context.lineTo(9, -36);
  context.lineTo(10, -23);
  context.lineTo(7, -16);
  context.lineTo(-8, -16);
  context.lineTo(-12, -24);
  context.closePath();
  context.fill();

  context.fillStyle = "#514338";
  context.beginPath();
  context.moveTo(-10, -37);
  context.lineTo(-4, -39);
  context.lineTo(3, -20);
  context.lineTo(-3, -18);
  context.closePath();
  context.fill();

  context.strokeStyle = "#aa855e";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(-8, -34);
  context.lineTo(-4, -22);
  context.stroke();

  context.fillStyle = "#bd9a68";
  context.fillRect(-8, -22, 16, 3);
  context.fillStyle = "#252728";
  context.fillRect(-2, -23, 5, 5);
  context.fillStyle = "#d7a45e";
  context.fillRect(-1, -22, 3, 3);

  const rearLeg = stride * 4;
  const frontLeg = -stride * 4;
  context.strokeStyle = "#242628";
  context.lineWidth = 6;
  context.beginPath();
  context.moveTo(-4, -18);
  context.lineTo(-5 + rearLeg, -7);
  context.lineTo(-7 + rearLeg, -1);
  context.moveTo(4, -18);
  context.lineTo(5 + frontLeg, -7);
  context.lineTo(7 + frontLeg, -1);
  context.stroke();

  context.strokeStyle = "#49372d";
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(-7 + rearLeg, -1);
  context.lineTo(-11 + rearLeg, 0);
  context.lineTo(-4 + rearLeg, 0);
  context.moveTo(7 + frontLeg, -1);
  context.lineTo(4 + frontLeg, 0);
  context.lineTo(11 + frontLeg, 0);
  context.stroke();

  context.beginPath();
  context.moveTo(-6, -40);
  context.lineTo(-2, -47);
  context.lineTo(7, -45);
  context.lineTo(10, -39);
  context.lineTo(6, -35);
  context.lineTo(-5, -35);
  context.closePath();
  context.fillStyle = "#352b27";
  context.fill();

  context.fillStyle = "#b47c52";
  context.beginPath();
  context.ellipse(4, -43, 4.5, 5.5, 0.2, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#b28a5d";
  context.beginPath();
  context.moveTo(-8, -48);
  context.quadraticCurveTo(-7, -57, 2, -58);
  context.quadraticCurveTo(10, -58, 12, -51);
  context.lineTo(8, -49);
  context.lineTo(-5, -50);
  context.closePath();
  context.fill();

  context.fillStyle = "#d1a96e";
  context.beginPath();
  context.moveTo(-7, -51);
  context.quadraticCurveTo(-4, -60, 4, -59);
  context.quadraticCurveTo(12, -57, 13, -52);
  context.lineTo(10, -51);
  context.quadraticCurveTo(3, -54, -7, -51);
  context.closePath();
  context.fill();

  context.fillStyle = "#493b32";
  context.fillRect(4, -52, 9, 2);
  context.fillStyle = "#f4ca7c";
  context.beginPath();
  context.arc(11, -52, 2.1, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#4a3024";
  context.beginPath();
  context.moveTo(5, -38);
  context.lineTo(13, -36);
  context.lineTo(15, -28);
  context.lineTo(9, -27);
  context.closePath();
  context.fill();

  context.strokeStyle = "#b28a5d";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(11, -31);
  context.lineTo(17, -25 + stride * 1.5);
  context.stroke();

  context.strokeStyle = "#45352d";
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(17, -25 + stride * 1.5);
  context.lineTo(20, -22 + stride * 1.5);
  context.stroke();

  const lanternBob = player.moving ? stride * 1.5 : Math.sin(time / 380) * 0.4;
  context.save();
  context.translate(21, -18 + lanternBob);
  context.fillStyle = "#6b4a31";
  context.fillRect(-4, -7, 8, 11);
  context.fillStyle = "#f4b65f";
  context.fillRect(-2, -5, 4, 7);
  context.strokeStyle = "#c18a50";
  context.lineWidth = 1.5;
  context.strokeRect(-4, -7, 8, 11);
  context.beginPath();
  context.moveTo(-2, -8);
  context.quadraticCurveTo(0, -12, 2, -8);
  context.stroke();
  context.restore();

  context.restore();
}

function drawAtmosphere(time) {
  drawFog(time);
  drawLightBounce(time);
  drawDarkness(time);
  drawLavaAfterglow(time);
  drawVolcanicSmoke(time);
  drawSparks(time);
  if (currentLevel === 2) drawRotatingSpotlight();
  drawVignette(time);
  drawGrain(time);
}

function drawLavaAfterglow(time) {
  const surface = 457 + Math.sin(time / 650) * 3 + Math.sin(time / 230) * 1.2;
  const pulse = 0.82 + Math.sin(time / 310) * 0.12;

  context.save();
  context.globalCompositeOperation = "screen";
  const glow = context.createLinearGradient(0, surface - 12, 0, surface + 94);
  glow.addColorStop(0, `rgba(255, 103, 39, ${0.16 * pulse})`);
  glow.addColorStop(0.35, `rgba(213, 67, 33, ${0.09 * pulse})`);
  glow.addColorStop(1, "rgba(100, 34, 24, 0)");
  context.fillStyle = glow;
  context.fillRect(0, surface - 12, canvas.width, 106);

  context.lineCap = "round";
  for (let index = 0; index < 4; index += 1) {
    const x = (time * 0.035 + index * 257) % (canvas.width + 140) - 70;
    const y = surface + 15 + (index % 3) * 26 + Math.sin(time / 400 + index) * 4;
    context.beginPath();
    context.moveTo(x - 30, y);
    context.quadraticCurveTo(x, y - 4, x + 36, y + 1);
    context.strokeStyle = `rgba(255, 145, 66, ${0.18 * pulse})`;
    context.lineWidth = 2;
    context.shadowColor = "rgba(255, 96, 38, 0.72)";
    context.shadowBlur = 9;
    context.stroke();
  }
  context.restore();
}

function drawVolcanicSmoke(time) {
  const sources = currentLevel === 2
    ? [
        [testVent.x, testVent.groundY],
        [360, 354],
        [620, 390],
        [810, 390],
      ]
    : [
        [testVent.x, testVent.groundY],
        [520, 455],
        [770, 455],
      ];

  context.save();
  sources.forEach(([sourceX, sourceY], sourceIndex) => {
    for (let index = 0; index < 5; index += 1) {
      const age = (time / 5200 + index * 0.21 + sourceIndex * 0.17) % 1;
      const x =
        sourceX +
        Math.sin(time / 720 + sourceIndex * 2.4 + index) * 12 +
        Math.sin(age * 7 + sourceIndex) * 5;
      const y = sourceY - age * (92 + (sourceIndex % 2) * 18);
      const radius = 8 + age * 20 + (index % 2) * 2;
      const opacity = (1 - age) * (0.1 + (index % 3) * 0.012);
      const smoke = context.createRadialGradient(x, y, 1, x, y, radius);
      smoke.addColorStop(0, `rgba(106, 101, 101, ${opacity})`);
      smoke.addColorStop(0.58, `rgba(78, 75, 79, ${opacity * 0.48})`);
      smoke.addColorStop(1, "rgba(49, 47, 51, 0)");
      context.fillStyle = smoke;
      context.beginPath();
      context.ellipse(x, y, radius, radius * 0.68, 0, 0, Math.PI * 2);
      context.fill();
    }
  });
  context.restore();
}

function drawRotatingSpotlight() {
  context.save();
  context.globalCompositeOperation = "screen";
  context.translate(rotatingSpotlight.x, rotatingSpotlight.y);
  context.rotate(rotatingSpotlight.angle);

  const beam = context.createLinearGradient(0, 0, 345, 0);
  beam.addColorStop(0, "rgba(153, 191, 239, 0.02)");
  beam.addColorStop(0.35, "rgba(153, 191, 239, 0.1)");
  beam.addColorStop(1, "rgba(153, 191, 239, 0.015)");
  context.fillStyle = beam;
  context.beginPath();
  context.moveTo(0, -7);
  context.lineTo(345, -70);
  context.lineTo(345, 70);
  context.lineTo(0, 7);
  context.closePath();
  context.fill();

  context.strokeStyle = "rgba(176, 207, 247, 0.17)";
  context.lineWidth = 1;
  context.stroke();
  context.fillStyle = "rgba(176, 207, 247, 0.48)";
  context.beginPath();
  context.arc(0, 0, 4, 0, fullCircle);
  context.fill();
  context.restore();
}

function drawFog(time) {
  context.save();
  context.globalCompositeOperation = "screen";

  for (let index = 0; index < 3; index += 1) {
    const drift = (time * (index % 2 ? -0.009 : 0.006) + index * 390) % 1200;
    const x = drift - 120;
    const y = 303 + index * 48 + Math.sin(time / 1600 + index) * 9;
    const radius = 175 + index * 35;
    const fog = context.createRadialGradient(x, y, 4, x, y, radius);
    fog.addColorStop(0, `rgba(106, 92, 91, ${0.055 - index * 0.008})`);
    fog.addColorStop(0.55, `rgba(78, 70, 75, ${0.028 - index * 0.004})`);
    fog.addColorStop(1, "rgba(36, 34, 39, 0)");
    context.fillStyle = fog;
    context.fillRect(x - radius, y - radius * 0.42, radius * 2, radius * 0.84);
  }

  context.restore();
}

function eraseLight(x, y, radius, strength, targetContext = context) {
  const light = targetContext.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, `rgba(0, 0, 0, ${strength})`);
  light.addColorStop(0.48, `rgba(0, 0, 0, ${strength * 0.54})`);
  light.addColorStop(1, "rgba(0, 0, 0, 0)");
  targetContext.fillStyle = light;
  targetContext.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function drawDarkness(time) {
  const flicker = 0.91 + Math.sin(time / 78) * 0.025 + Math.sin(time / 193) * 0.035;

  lightingContext.save();
  lightingContext.globalCompositeOperation = "source-over";
  lightingContext.clearRect(0, 0, canvas.width, canvas.height);
  lightingContext.fillStyle = `rgba(2, 4, 8, ${0.86 + (1 - flicker) * 0.12})`;
  lightingContext.fillRect(0, 0, canvas.width, canvas.height);
  lightingContext.globalCompositeOperation = "destination-out";

  const lightX = player.x + Math.cos(player.spotlightAngle) * 12;
  const lightY = player.y - 20 + Math.sin(player.spotlightAngle) * 8;
  eraseLight(lightX, lightY, 24 * flicker, 0.9, lightingContext);
  eraseLight(player.x, player.y - 28, 32, 0.96, lightingContext);

  lightingContext.save();
  lightingContext.translate(lightX, lightY);
  lightingContext.rotate(player.spotlightAngle);
  lightingContext.beginPath();
  lightingContext.moveTo(0, -11);
  lightingContext.quadraticCurveTo(90, -43, 232, -58);
  lightingContext.quadraticCurveTo(250, -20, 254, 0);
  lightingContext.quadraticCurveTo(250, 20, 232, 58);
  lightingContext.quadraticCurveTo(90, 43, 0, 11);
  lightingContext.closePath();
  lightingContext.clip();

  const beam = lightingContext.createLinearGradient(0, 0, 254, 0);
  beam.addColorStop(0, "rgba(0, 0, 0, 0.98)");
  beam.addColorStop(0.38, "rgba(0, 0, 0, 0.94)");
  beam.addColorStop(0.78, "rgba(0, 0, 0, 0.75)");
  beam.addColorStop(1, "rgba(0, 0, 0, 0.18)");
  lightingContext.fillStyle = beam;
  lightingContext.fillRect(0, -60, 254, 120);
  lightingContext.restore();

  lightingContext.restore();
  context.drawImage(lightingCanvas, 0, 0);
}

function drawLightBounce(time) {
  context.save();
  context.globalCompositeOperation = "screen";

  const lanternPulse = 0.88 + Math.sin(time / 86) * 0.07 + Math.sin(time / 217) * 0.05;
  const lanternGlow = context.createRadialGradient(
    player.x,
    player.y - 19,
    2,
    player.x,
    player.y - 19,
    158 * lanternPulse,
  );
  lanternGlow.addColorStop(0, "rgba(255, 177, 103, 0.24)");
  lanternGlow.addColorStop(0.35, "rgba(232, 117, 62, 0.12)");
  lanternGlow.addColorStop(1, "rgba(232, 117, 62, 0)");
  context.fillStyle = lanternGlow;
  context.fillRect(player.x - 165, player.y - 180, 330, 330);

  context.save();
  context.translate(
    player.x + Math.cos(player.spotlightAngle) * 10,
    player.y - 20 + Math.sin(player.spotlightAngle) * 10,
  );
  context.rotate(player.spotlightAngle);
  context.beginPath();
  context.moveTo(0, -13);
  context.quadraticCurveTo(100, -58, 244, -72);
  context.lineTo(272, 0);
  context.lineTo(244, 72);
  context.quadraticCurveTo(100, 58, 0, 13);
  context.closePath();
  context.clip();
  const beam = context.createLinearGradient(0, 0, 272, 0);
  beam.addColorStop(0, "rgba(255, 188, 121, 0.14)");
  beam.addColorStop(0.45, "rgba(244, 157, 96, 0.055)");
  beam.addColorStop(1, "rgba(226, 127, 75, 0)");
  context.fillStyle = beam;
  context.fillRect(0, -75, 272, 150);
  context.restore();

  const lavaGlow = context.createRadialGradient(520, 472, 8, 520, 472, 245);
  lavaGlow.addColorStop(0, "rgba(255, 92, 36, 0.2)");
  lavaGlow.addColorStop(0.42, "rgba(200, 57, 34, 0.09)");
  lavaGlow.addColorStop(1, "rgba(200, 57, 34, 0)");
  context.fillStyle = lavaGlow;
  context.fillRect(275, 300, 490, 260);

  context.restore();
}

function drawVignette(time) {
  const pulse = 0.6 + Math.sin(time / 900) * 0.015;
  const vignette = context.createRadialGradient(
    canvas.width / 2,
    canvas.height * 0.47,
    canvas.height * 0.2,
    canvas.width / 2,
    canvas.height * 0.47,
    canvas.width * 0.72,
  );
  vignette.addColorStop(0, "rgba(5, 6, 9, 0.035)");
  vignette.addColorStop(0.58, "rgba(5, 6, 9, 0.17)");
  vignette.addColorStop(1, `rgba(2, 3, 7, ${pulse})`);
  context.fillStyle = vignette;
  context.fillRect(0, 0, canvas.width, canvas.height);
}

function drawGrain(time) {
  context.save();
  grain.forEach((speck) => {
    const alpha = 0.018 + (Math.sin(time / 170 + speck.phase) + 1) * 0.012;
    context.fillStyle = `rgba(226, 211, 192, ${alpha})`;
    context.fillRect(speck.x, speck.y, 1.4, 1.4);
  });
  context.restore();
}

function draw(time) {
  drawCave(time);
}

let previousTime = 0;

function gameLoop(time) {
  const deltaTime = Math.min((time - previousTime) / 1000, 0.05);
  previousTime = time;

  update(deltaTime);
  draw(time);
  window.requestAnimationFrame(gameLoop);
}

window.requestAnimationFrame(gameLoop);
