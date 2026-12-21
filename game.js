const canvas = document.querySelector("#game");
const context = canvas.getContext("2d");

const keys = new Set();
const player = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  radius: 9,
  speed: 180,
};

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

  player.x = Math.max(player.radius, Math.min(canvas.width - player.radius, player.x));
  player.y = Math.max(player.radius, Math.min(canvas.height - player.radius, player.y));
}

function draw() {
  context.fillStyle = "#111214";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = "#292426";
  context.fillRect(48, 48, canvas.width - 96, canvas.height - 96);

  context.strokeStyle = "#544448";
  context.lineWidth = 2;
  context.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);

  context.fillStyle = "#d8c8a9";
  context.beginPath();
  context.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "rgb(0 0 0 / 62%)";
  context.fillRect(0, 0, canvas.width, canvas.height);

  const light = context.createRadialGradient(
    player.x,
    player.y,
    14,
    player.x,
    player.y,
    125,
  );
  light.addColorStop(0, "rgb(0 0 0 / 0%)");
  light.addColorStop(1, "rgb(0 0 0 / 92%)");
  context.fillStyle = light;
  context.fillRect(0, 0, canvas.width, canvas.height);
}

let previousTime = 0;

function gameLoop(time) {
  const deltaTime = Math.min((time - previousTime) / 1000, 0.05);
  previousTime = time;

  update(deltaTime);
  draw();
  window.requestAnimationFrame(gameLoop);
}

window.requestAnimationFrame(gameLoop);
