const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let cursor = { x: 200, y: 200, vx: 0, vy: 0 };
let stick = { x: 400, y: 200, vx: 0, vy: 0, health: 200 };

let fighting = false;
let grabbed = false;
let phase = 1;

// resize
function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

// touch cursor
document.addEventListener("touchmove", (e) => {
  let t = e.touches[0];

  if (!grabbed) {
    cursor.x = t.clientX;
    cursor.y = t.clientY;
  }

  document.getElementById("cursor").style.left = cursor.x + "px";
  document.getElementById("cursor").style.top = cursor.y + "px";
});

// tap
document.addEventListener("touchstart", () => {
  if (!fighting) return;

  if (grabbed) {
    grabbed = false;
    return;
  }

  let dx = stick.x - cursor.x;
  let dy = stick.y - cursor.y;
  let dist = Math.sqrt(dx * dx + dy * dy);

  if (dist < 80) {
    stick.vx += dx * 0.4;
    stick.vy += dy * 0.4;
    stick.health -= 15;
  }
});

// start
function startFight() {
  fighting = true;
  loop();
}

// loop
function loop() {
  if (!fighting) return;

  update();
  draw();

  requestAnimationFrame(loop);
}

// update
function update() {

  let dx = cursor.x - stick.x;
  let dy = cursor.y - stick.y;

  // phases
  if (stick.health < 120) phase = 2;
  if (stick.health < 60) phase = 3;

  // movement
  stick.vy += 0.6;
  stick.vx += dx * (0.01 * phase);

  // grab
  if (!grabbed && Math.abs(dx) < 30 && Math.abs(dy) < 30) {
    grabbed = true;
  }

  if (grabbed) {
    cursor.x = stick.x;
    cursor.y = stick.y - 20;

    if (Math.random() < 0.03 * phase) {
      grabbed = false;
      cursor.vx = (Math.random() - 0.5) * 30;
      cursor.vy = -15;
    }
  }

  // cursor physics
  if (!grabbed) {
    cursor.vy += 0.6;
    cursor.x += cursor.vx || 0;
    cursor.y += cursor.vy || 0;

    cursor.vx *= 0.95;
    cursor.vy *= 0.95;
  }

  // apply
  stick.x += stick.vx;
  stick.y += stick.vy;

  stick.vx *= 0.9;
  stick.vy *= 0.9;

  // ground
  if (stick.y > canvas.height - 50) {
    stick.y = canvas.height - 50;
    stick.vy = 0;
  }

  // chaos effects
  if (phase >= 2) {
    document.body.style.transform =
      `translate(${Math.random()*5}px, ${Math.random()*5}px)`;
  }

  if (phase === 3) {
    document.body.style.background =
      `rgb(${Math.random()*255},0,0)`;
  }

  // win
  if (stick.health <= 0) {
    alert("You win");
    location.reload();
  }
}

// draw
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "white";
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.arc(stick.x, stick.y - 30, 14, 0, Math.PI * 2);

  ctx.moveTo(stick.x, stick.y - 16);
  ctx.lineTo(stick.x, stick.y + 25);

  ctx.moveTo(stick.x, stick.y);
  ctx.lineTo(stick.x - 20, stick.y + 10);
  ctx.moveTo(stick.x, stick.y);
  ctx.lineTo(stick.x + 20, stick.y + 10);

  ctx.moveTo(stick.x, stick.y + 25);
  ctx.lineTo(stick.x - 12, stick.y + 45);
  ctx.moveTo(stick.x, stick.y + 25);
  ctx.lineTo(stick.x + 12, stick.y + 45);

  ctx.stroke();

  // health bar
  ctx.fillStyle = "red";
  ctx.fillRect(20, 20, stick.health * 1.5, 10);
}
