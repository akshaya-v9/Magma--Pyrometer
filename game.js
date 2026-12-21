const canvas = document.querySelector("#game");
const context = canvas.getContext("2d");

const keys = new Set();
const player = {
  x: 170,
  y: 390,
  speed: 190,
};

const sparks = Array.from({ length: 34 }, (_, index) => ({
  x: (index * 173 + 47) % canvas.width,
  y: (index * 97 + 61) % 440,
  size: 1 + (index % 3) * 0.55,
  phase: index * 1.7,
}));

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
    event.preventDefault();
  }
  keys.add(key);
});

window.addEventListener("keyup", (event) => {
  keys.delete(event.key.toLowerCase());
});

function update(deltaTime) {
  let dx = 0;
  let dy = 0;

  if (keys.has("a") || keys.has("arrowleft")) dx -= 1;
  if (keys.has("d") || keys.has("arrowright")) dx += 1;
  if (keys.has("w") || keys.has("arrowup")) dy -= 1;
  if (keys.has("s") || keys.has("arrowdown")) dy += 1;

  const length = Math.hypot(dx, dy) || 1;
  player.x += (dx / length) * player.speed * deltaTime;
  player.y += (dy / length) * player.speed * deltaTime;

  player.x = Math.max(54, Math.min(canvas.width - 54, player.x));
  player.y = Math.max(270, Math.min(414, player.y));
}

function drawCave(time) {
  const sky = context.createLinearGradient(0, 0, 0, canvas.height);
  sky.addColorStop(0, "#171416");
  sky.addColorStop(0.52, "#34201a");
  sky.addColorStop(1, "#100d0c");
  context.fillStyle = sky;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const farGlow = context.createRadialGradient(715, 350, 8, 715, 350, 380);
  farGlow.addColorStop(0, "rgba(227, 94, 37, 0.42)");
  farGlow.addColorStop(0.42, "rgba(147, 54, 29, 0.18)");
  farGlow.addColorStop(1, "rgba(30, 18, 17, 0)");
  context.fillStyle = farGlow;
  context.fillRect(0, 0, canvas.width, canvas.height);

  drawCeiling();
  drawBackWall();
  drawHangingChain();
  drawRockColumns();
  drawStalagmites();
  drawLavaFissures(time);
  drawLava(time);
  drawPath();
  drawLavaIslands();
  drawPathFissures(time);
  drawCaveProps(time);
  drawSparks(time);
  drawPlayer(time);
  drawVignette();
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

  context.fillStyle = "#170f10";
  context.beginPath();
  context.moveTo(745, 374);
  context.lineTo(752, 297);
  context.lineTo(779, 270);
  context.lineTo(809, 298);
  context.lineTo(816, 374);
  context.closePath();
  context.fill();
  context.fillRect(776, 320, 9, 54);

  context.strokeStyle = "rgba(228, 123, 72, 0.3)";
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
  const fissures = [
    [184, 329, 0.65],
    [486, 309, 0.85],
    [692, 339, 0.58],
    [858, 317, 0.72],
  ];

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
  const islands = [
    [92, 495, 82, 44],
    [275, 487, 76, 52],
    [480, 499, 104, 41],
    [710, 490, 91, 49],
    [895, 500, 94, 40],
  ];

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
  const cracks = [
    [235, 396],
    [676, 393],
    [824, 398],
  ];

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

function drawCaveProps(time) {
  drawCrystalCluster(326, 390, 0.8, time);
  drawCrystalCluster(729, 386, 0.58, time + 900);
  drawAbandonedMineCart();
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
  const bob = Math.sin(time / 115) * 1.8;
  const glow = context.createRadialGradient(player.x, player.y - 7, 4, player.x, player.y - 7, 118);
  glow.addColorStop(0, "rgba(255, 175, 91, 0.32)");
  glow.addColorStop(0.35, "rgba(222, 101, 48, 0.13)");
  glow.addColorStop(1, "rgba(222, 101, 48, 0)");
  context.fillStyle = glow;
  context.fillRect(player.x - 120, player.y - 130, 240, 240);

  context.save();
  context.translate(player.x, player.y + bob);

  context.fillStyle = "rgba(5, 5, 6, 0.55)";
  context.beginPath();
  context.ellipse(0, 5, 17, 5, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#171517";
  context.beginPath();
  context.moveTo(-10, -5);
  context.lineTo(-8, -23);
  context.lineTo(-4, -30);
  context.lineTo(5, -29);
  context.lineTo(11, -20);
  context.lineTo(10, -5);
  context.closePath();
  context.fill();

  context.fillStyle = "#4a2922";
  context.beginPath();
  context.moveTo(-10, -20);
  context.lineTo(-7, -30);
  context.lineTo(1, -33);
  context.lineTo(9, -27);
  context.lineTo(10, -18);
  context.lineTo(5, -13);
  context.lineTo(-7, -14);
  context.closePath();
  context.fill();

  context.fillStyle = "#d88b52";
  context.beginPath();
  context.arc(0, -31, 7, Math.PI, Math.PI * 2);
  context.lineTo(8, -28);
  context.lineTo(-8, -28);
  context.closePath();
  context.fill();

  context.fillStyle = "#f7c37b";
  context.beginPath();
  context.arc(7, -25, 2.2, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "#a65b39";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(-5, -5);
  context.lineTo(-7 + Math.sin(time / 100) * 2, 2);
  context.moveTo(5, -5);
  context.lineTo(7 - Math.sin(time / 100) * 2, 2);
  context.stroke();

  context.restore();
}

function drawVignette() {
  const vignette = context.createRadialGradient(
    canvas.width / 2,
    canvas.height / 2,
    canvas.height * 0.24,
    canvas.width / 2,
    canvas.height / 2,
    canvas.width * 0.68,
  );
  vignette.addColorStop(0, "rgba(8, 7, 8, 0)");
  vignette.addColorStop(1, "rgba(5, 5, 7, 0.7)");
  context.fillStyle = vignette;
  context.fillRect(0, 0, canvas.width, canvas.height);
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
