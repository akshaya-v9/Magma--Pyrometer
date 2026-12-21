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
const playerRadius = 11;
const gate = { x: 780, y: 384, open: false };
const testVent = { x: 258, y: 386, groundY: 394, radius: 24, inspected: false };
const levelTwo = { moved: false, scanned: false };
let currentLevel = 1;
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
let pyrometerPowered = true;
let currentPuzzleIndex = 0;
let alignmentComplete = false;
let thermalChallengeIndex = 0;
let thermalHoldTime = 0;
const kiln = {
  temperature: 650,
  heat: Number(kilnHeatSlider.value),
  integrity: 100,
  ventOpen: false,
  safetyTrip: false,
};

const sparks = Array.from({ length: 34 }, (_, index) => ({
  x: (index * 173 + 47) % canvas.width,
  y: (index * 97 + 61) % 440,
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
renderColorMatch();
renderKiln();
renderThermalChallenge();

function update(deltaTime) {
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

  const nextY = Math.max(270, Math.min(414, player.y + (dy / length) * player.speed * deltaTime));
  if (!isPositionBlocked(player.x, nextY)) player.y = nextY;

  player.moving = player.x !== previousX || player.y !== previousY;
  if (player.moving) {
    player.walkTime += deltaTime * 10;
    if (currentLevel === 1) tutorial.moved = true;
    else levelTwo.moved = true;
  }
  updateInteractionTarget();
  updateKiln(deltaTime);
  updateBasaltVents(deltaTime);
  updateTutorial();
  updateThermalChallenge(deltaTime);
  updateLevelOneWin();
}

function isPositionBlocked(x, y) {
  const circleBlocked = (object) =>
    Math.hypot(x - object.x, y - object.y) < playerRadius + object.radius;

  if (rockColliders.some(circleBlocked)) return true;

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

  if (currentInteraction.kind === "exit") {
    transitionToLevelTwo();
    return;
  }

  if (currentInteraction.kind === "locked-gate") {
    showGameMessage("Exit sealed. Complete the vent scan, filament puzzles, and thermal challenges.");
    return;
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
  if (!levelTwo.moved) {
    objectiveLabel.textContent = "Move toward Fault Vent 02";
    testVentState.textContent = "UNMAPPED";
  } else if (!testVent.inspected) {
    objectiveLabel.textContent = "Inspect Fault Vent 02";
    testVentState.textContent = "UNMAPPED";
  } else if (!levelTwo.scanned) {
    objectiveLabel.textContent = "Scan Fault Vent 02 with the pyrometer";
    testVentState.textContent = "READY TO SCAN";
  } else {
    objectiveLabel.textContent = "Fault Vent 02 mapped — explore the chamber";
    testVentState.textContent = "MAPPED";
  }
}

function transitionToLevelTwo() {
  currentLevel = 2;
  gate.open = false;
  player.x = 170;
  player.y = 340;
  player.facing = 0;
  player.spotlightAngle = 0;
  testVent.x = 700;
  testVent.inspected = false;
  levelTwo.moved = false;
  levelTwo.scanned = false;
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
  updateInteractionTarget();
  updateLevelTwoObjective();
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
}

function toggleKilnVent() {
  if (!pyrometerPowered || kiln.safetyTrip) return;
  kiln.ventOpen = !kiln.ventOpen;
  if (kiln.ventOpen) tutorial.ventOpened = true;
  renderKiln();
  updateTutorial();
}

function updateKiln(deltaTime) {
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
    showGameMessage("KILN SAFETY TRIP — heat feed cut and emergency vent opened.");
  } else if (kiln.safetyTrip && kiln.temperature <= 650 && kiln.heat <= 30) {
    kiln.safetyTrip = false;
    kiln.ventOpen = false;
  }

  if (kiln.temperature > 720) {
    kiln.integrity = Math.max(0, kiln.integrity - 1.5 * deltaTime);
  } else if (kiln.temperature < 630) {
    kiln.integrity = Math.min(100, kiln.integrity + 1.5 * deltaTime);
  }

  renderKiln();
}

function renderKiln() {
  const temperature = Math.round(kiln.temperature);
  const integrity = Math.round(kiln.integrity);
  const state = kiln.safetyTrip
    ? "SAFETY TRIP"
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
  drawContainmentFloorMarkings();
  drawLavaIslands();
  drawPathFissures(time);
  drawBasaltVents(time);
  drawCaveProps();
  if (currentLevel === 2) {
    context.fillStyle = "rgba(46, 26, 70, 0.16)";
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  drawSparks(time);
  drawPlayer(time);
  drawAtmosphere(time);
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
  context.fillText(currentLevel === 1 ? "VENT 01" : "FAULT VENT 02", 671, 287);
  context.fillStyle = kiln.temperature >= 700 ? "#ef8060" : "#b9d19a";
  context.font = "10px monospace";
  context.fillText(`${Math.round(kiln.temperature)} C`, 676, 303);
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
    testVent.groundY + 27,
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
  const surface = 457 + Math.sin(time / 650) * 3;
  const lava = context.createLinearGradient(0, surface - 30, 0, canvas.height);
  lava.addColorStop(0, "#e65c2d");
  lava.addColorStop(0.16, "#9d321d");
  lava.addColorStop(0.55, "#4a1b16");
  lava.addColorStop(1, "#1c1112");
  context.beginPath();
  context.moveTo(0, surface);
  for (let x = 0; x <= canvas.width; x += 40) {
    const y = surface + Math.sin(x * 0.025 + time / 560) * 5 + Math.sin(x * 0.061) * 2;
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
  const cracks = [[testVent.x - 26, 393]];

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
  sparks.forEach((spark) => {
    const drift = (time / 35 + spark.phase * 9) % 42;
    const alpha = 0.25 + (Math.sin(time / 280 + spark.phase) + 1) * 0.28;
    context.fillStyle = `rgba(255, ${139 + (spark.phase % 70)}, 72, ${alpha})`;
    context.beginPath();
    context.arc(spark.x + Math.sin(time / 900 + spark.phase) * 7, spark.y - drift, spark.size, 0, Math.PI * 2);
    context.fill();
  });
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
  drawVignette(time);
  drawGrain(time);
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
