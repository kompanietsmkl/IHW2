const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const finalScoreEl = document.getElementById('finalScore');
const gameOverScreen = document.getElementById('gameOverScreen');
const restartBtn = document.getElementById('restartBtn');

const roadWidth = 300; 
const roadX = (canvas.width - roadWidth) / 2;
const carWidth = 40;
const carHeight = 70;
const playerSpeed = 5;
const initialGameSpeed = 4;

let gameSpeed = initialGameSpeed;
let score = 0;
let isGameOver = false;
let animationId;
let lineOffset = 0;

let player = {
  x: canvas.width / 2 - carWidth / 2,
  y: canvas.height - 100,
  width: carWidth,
  height: carHeight,
  color: '#3498db' 
};

let npcs = [];
let keys = { ArrowLeft: false, ArrowRight: false };

document.addEventListener('keydown', (e) => {
  if (keys.hasOwnProperty(e.code)) keys[e.code] = true;
});

document.addEventListener('keyup', (e) => {
  if (keys.hasOwnProperty(e.code)) keys[e.code] = false;
});

restartBtn.addEventListener('click', startGame);

function startGame() {
  isGameOver = false;
  score = 0;
  gameSpeed = initialGameSpeed;
  npcs = [];
  player.x = canvas.width / 2 - carWidth / 2;
  
  gameOverScreen.style.display = 'none';
  scoreEl.innerText = '0';
  
  if (animationId) cancelAnimationFrame(animationId);
  update();
}

function spawnNPC() {
  if (npcs.length === 0 || npcs[npcs.length - 1].y > 150) {
    if (Math.random() < 0.02) { 
      const randomX = roadX + Math.random() * (roadWidth - carWidth);
      npcs.push({
        x: randomX,
        y: -100,
        width: carWidth,
        height: carHeight,
        color: '#e74c3c',
        speed: gameSpeed * (0.8 + Math.random() * 0.4)
      });
    }
  }
}

function drawRect(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function drawRoad() {
  drawRect(0, 0, canvas.width, canvas.height, '#2ecc71');
  drawRect(roadX, 0, roadWidth, canvas.height, '#555');
  drawRect(roadX - 5, 0, 5, canvas.height, '#fff');
  drawRect(roadX + roadWidth, 0, 5, canvas.height, '#fff');

  ctx.fillStyle = '#fff';
  const lineWidth = 4;
  const lineHeight = 20;
  const gap = 20;
  
  lineOffset += gameSpeed;
  if (lineOffset >= lineHeight + gap) {
    lineOffset = 0;
  }

  for (let y = -lineHeight; y < canvas.height; y += lineHeight + gap) {
    ctx.fillRect(canvas.width / 2 - lineWidth / 2, y + lineOffset, lineWidth, lineHeight);
  }
}

function drawCar(car) {
  drawRect(car.x, car.y, car.width, car.height, car.color);
  
  ctx.fillStyle = '#333';
  ctx.fillRect(car.x + 2, car.y + 10, car.width - 4, 15);
  ctx.fillRect(car.x + 2, car.y + 45, car.width - 4, 10);
  
  ctx.fillStyle = '#ffeb3b';
  ctx.fillRect(car.x + 2, car.y + 2, 8, 4);
  ctx.fillRect(car.x + car.width - 10, car.y + 2, 8, 4);
}

function checkCollision(rect1, rect2) {
  return (
    rect1.x < rect2.x + rect2.width &&
    rect1.x + rect1.width > rect2.x &&
    rect1.y < rect2.y + rect2.height &&
    rect1.y + rect1.height > rect2.y
  );
}

function update() {
  if (isGameOver) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawRoad();

  if (keys.ArrowLeft && player.x > roadX) {
      player.x -= playerSpeed;
  }
  if (keys.ArrowRight && player.x < roadX + roadWidth - player.width) {
      player.x += playerSpeed;
  }

  spawnNPC();
  
  for (let i = 0; i < npcs.length; i++) {
    let npc = npcs[i];
    npc.y += gameSpeed;
    
    drawCar(npc);

    if (checkCollision(player, npc)) {
      isGameOver = true;
      finalScoreEl.innerText = Math.floor(score);
      gameOverScreen.style.display = 'flex';
      return;
    }

    if (npc.y > canvas.height) {
      npcs.splice(i, 1);
      i--;
    }
  }

  drawCar(player);

  score += gameSpeed * 0.1;
  scoreEl.innerText = Math.floor(score);
  gameSpeed += 0.001;

  animationId = requestAnimationFrame(update);
}

startGame();