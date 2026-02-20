/* ===================================================
   CODE CATCHER — Game Logic
   code-catcher.js

   This file is the entire brain of the game.
   It's organized into 5 clear sections so you can
   follow along with what each part does.
   =================================================== */


/* ===================================================
   SECTION 1: CONFIGURATION
   These are the "settings" for the game.
   const = a value that never changes
   let   = a value that will change during the game
   =================================================== */

const CANVAS_WIDTH  = 600;
const CANVAS_HEIGHT = 500;
const PADDLE_WIDTH  = 110;
const PADDLE_HEIGHT = 14;
const PADDLE_SPEED  = 7;
const SPAWN_INTERVAL_MS = 1800; // How often a new keyword appears (milliseconds)

let score       = 0;
let lives       = 3;
let level       = 1;
let gameRunning = false;
let paddleX     = (CANVAS_WIDTH - PADDLE_WIDTH) / 2; // Start paddle in center

// Tracks which arrow keys are currently held down
let keys = {
  ArrowLeft:  false,
  ArrowRight: false
};

// This will hold all the falling keyword objects on screen
let fallingKeywords = [];

// This stores the ID returned by setInterval so we can stop it later
let spawnTimer = null;


/* ===================================================
   SECTION 2: KEYWORD DATA
   An array of objects. Each object has:
   - word:   the JavaScript keyword text
   - color:  the display color (hex code)
   - points: how many points catching it earns
   - teach:  the explanation shown in the concept panel
   =================================================== */

const KEYWORDS = [
  {
    word:   'let',
    color:  '#FF6B6B',
    points: 10,
    teach:  'let declares a variable whose value can change over time. Example: let score = 0; — then later you can do score = 100;'
  },
  {
    word:   'const',
    color:  '#4ECDC4',
    points: 10,
    teach:  'const declares a variable that cannot be reassigned after creation. Use it when a value should stay fixed. Example: const CANVAS_WIDTH = 600;'
  },
  {
    word:   'function',
    color:  '#45B7D1',
    points: 20,
    teach:  'function defines a reusable block of code you can call by name. Example: function greet() { ... } — then call it with greet();'
  },
  {
    word:   'for',
    color:  '#96CEB4',
    points: 20,
    teach:  'for creates a loop — code that repeats a set number of times. Example: for (let i = 0; i < 5; i++) { ... } runs the block 5 times.'
  },
  {
    word:   'if',
    color:  '#FFEAA7',
    points: 15,
    teach:  'if runs a block of code only when a condition is true. Example: if (score > 100) { levelUp(); } — levelUp only runs when score exceeds 100.'
  },
  {
    word:   'return',
    color:  '#DDA0DD',
    points: 25,
    teach:  'return sends a value back out of a function. Example: function double(n) { return n * 2; } — calling double(5) gives you 10.'
  },
  {
    word:   'class',
    color:  '#98D8C8',
    points: 30,
    teach:  'class is a blueprint for creating objects. Like a template. Example: class Paddle { ... } — then new Paddle() creates a Paddle object from that template.'
  },
  {
    word:   'import',
    color:  '#F7DC6F',
    points: 20,
    teach:  'import brings code from another file into the current file. Example: import { drawPaddle } from "./draw.js"; — reuses code without copying it.'
  },
  {
    word:   'typeof',
    color:  '#FF8C69',
    points: 25,
    teach:  'typeof tells you what type a value is: "number", "string", "boolean", "object", etc. Example: typeof 42 returns "number".'
  },
  {
    word:   'true',
    color:  '#90EE90',
    points: 10,
    teach:  'true is one of two boolean values (the other is false). Booleans represent yes/no, on/off. Example: let gameRunning = true;'
  },
];


/* ===================================================
   SECTION 3: DOM SETUP
   DOM = Document Object Model — the HTML elements on the page.
   getElementById finds a specific element by its id="..." attribute.
   We store references to elements we'll need to update frequently.
   =================================================== */

const canvas     = document.getElementById('gameCanvas');
const ctx        = canvas.getContext('2d'); // This is the 2D drawing tool

const scoreEl    = document.getElementById('score');
const livesEl    = document.getElementById('lives');
const levelEl    = document.getElementById('level');

const overlay    = document.getElementById('gameOverlay');
const overlayTitle   = document.getElementById('overlayTitle');
const overlayMessage = document.getElementById('overlayMessage');
const startBtn   = document.getElementById('startBtn');

const conceptPanel   = document.getElementById('conceptPanel');
const conceptKeyword = document.getElementById('conceptKeyword');
const conceptText    = document.getElementById('conceptText');


/* ===================================================
   SECTION 4: GAME FUNCTIONS
   Each function does one specific job.
   This is called "separation of concerns" — a key coding principle.
   =================================================== */

// --- updateHUD ---
// Updates the score, lives, and level shown above the canvas.
// innerHTML sets the HTML content of an element.
function updateHUD() {
  scoreEl.textContent = score;
  levelEl.textContent = level;

  // Build the hearts string based on how many lives remain
  let hearts = '';
  for (let i = 0; i < lives; i++) {
    hearts += '❤️';
  }
  livesEl.textContent = hearts || '💀'; // Show skull if 0 lives
}

// --- showConcept ---
// Fills the concept panel with info about the caught keyword,
// then makes it visible by adding the CSS class "visible".
function showConcept(keyword) {
  conceptKeyword.textContent = keyword.word;
  conceptKeyword.style.color = keyword.color;
  conceptText.textContent    = keyword.teach;
  conceptPanel.classList.add('visible');
}

// --- spawnKeyword ---
// Creates a new falling keyword and adds it to the fallingKeywords array.
// Math.random() gives a random decimal between 0 and 1.
// Math.floor() rounds down to the nearest whole number.
function spawnKeyword() {
  if (!gameRunning) return;

  // Pick a random keyword from the KEYWORDS array
  const template = KEYWORDS[Math.floor(Math.random() * KEYWORDS.length)];

  // Create a new object for this instance of the falling keyword
  const keyword = {
    word:   template.word,
    color:  template.color,
    points: template.points,
    teach:  template.teach,
    x:      Math.random() * (CANVAS_WIDTH - 90) + 5,  // Random horizontal position
    y:      -30,                                        // Start above the canvas
    speed:  1.5 + (level * 0.5) + (Math.random() * 0.8) // Speed increases with level
  };

  fallingKeywords.push(keyword); // Add to the array
}

// --- drawPaddle ---
// Draws the player's paddle onto the canvas using the 2D drawing API.
// ctx.fillRect(x, y, width, height) draws a filled rectangle.
function drawPaddle() {
  const paddleY = CANVAS_HEIGHT - 36;

  // Glow effect: set a shadow before drawing
  ctx.shadowColor = '#4ECDC4';
  ctx.shadowBlur  = 20;

  // Draw the paddle body
  ctx.fillStyle = '#4ECDC4';
  ctx.beginPath();
  ctx.roundRect(paddleX, paddleY, PADDLE_WIDTH, PADDLE_HEIGHT, 6);
  ctx.fill();

  // Reset shadow so it doesn't affect other drawings
  ctx.shadowBlur = 0;
}

// --- drawKeyword ---
// Draws a single falling keyword box onto the canvas.
function drawKeyword(kw) {
  const padding = 12;
  const boxHeight = 32;

  // Measure the text width so we can size the box around it
  ctx.font = 'bold 14px monospace';
  const textWidth = ctx.measureText(kw.word).width;
  const boxWidth  = textWidth + (padding * 2);

  // Draw the colored background box with slight transparency
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = kw.color;
  ctx.shadowColor = kw.color;
  ctx.shadowBlur  = 12;
  ctx.beginPath();
  ctx.roundRect(kw.x, kw.y, boxWidth, boxHeight, 6);
  ctx.fill();
  ctx.shadowBlur  = 0;
  ctx.globalAlpha = 1;

  // Draw a slightly darker border around the box
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth   = 1;
  ctx.stroke();

  // Draw the keyword text in dark color so it's readable on bright backgrounds
  ctx.fillStyle   = '#0D0D1A';
  ctx.font        = 'bold 14px monospace';
  ctx.textAlign   = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(kw.word, kw.x + boxWidth / 2, kw.y + boxHeight / 2);
}

// --- updateKeywords ---
// Moves each falling keyword down, checks if it was caught or missed.
// array.filter() keeps only the keywords that return true.
// It's a clean way to remove items from an array without a manual loop.
function updateKeywords() {
  fallingKeywords = fallingKeywords.filter(function(kw) {
    kw.y += kw.speed; // Move the keyword down

    // Calculate the keyword's bounding box
    ctx.font = 'bold 14px monospace';
    const textWidth = ctx.measureText(kw.word).width;
    const kwWidth   = textWidth + 24;
    const kwHeight  = 32;
    const paddleY   = CANVAS_HEIGHT - 36;

    // Check for collision with the paddle
    // hitX: the keyword's horizontal range overlaps with the paddle's horizontal range
    // hitY: the keyword's bottom has reached the paddle's top
    const hitX = (kw.x + kwWidth  >= paddleX) && (kw.x <= paddleX + PADDLE_WIDTH);
    const hitY = (kw.y + kwHeight >= paddleY)  && (kw.y <= paddleY + PADDLE_HEIGHT);

    if (hitX && hitY) {
      // CAUGHT! Add points and show the concept.
      score += kw.points;
      showConcept(kw);
      updateHUD();
      spawnCatchEffect(kw.x + kwWidth / 2, paddleY); // Visual pop effect
      checkLevelUp();
      return false; // Remove this keyword from the array
    }

    // Check if it fell past the bottom of the canvas
    if (kw.y > CANVAS_HEIGHT) {
      lives--;
      updateHUD();
      if (lives <= 0) {
        endGame();
      }
      return false; // Remove this keyword from the array
    }

    return true; // Keep it — still falling
  });
}

// --- spawnCatchEffect ---
// Draws a brief burst of particles when a keyword is caught.
// This is stored as an array of particle objects that fade out.
let particles = [];

function spawnCatchEffect(x, y) {
  for (let i = 0; i < 8; i++) {
    particles.push({
      x:      x,
      y:      y,
      vx:     (Math.random() - 0.5) * 6,  // Random horizontal velocity
      vy:     (Math.random() - 0.8) * 5,  // Random upward velocity
      alpha:  1,                            // Starts fully visible
      color:  '#4ECDC4'
    });
  }
}

function updateParticles() {
  particles = particles.filter(function(p) {
    p.x     += p.vx;
    p.y     += p.vy;
    p.vy    += 0.2;   // Gravity pulls particles down
    p.alpha -= 0.06;  // Fade out

    if (p.alpha <= 0) return false; // Remove when invisible

    ctx.globalAlpha = p.alpha;
    ctx.fillStyle   = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur  = 6;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur  = 0;
    ctx.globalAlpha = 1;

    return true;
  });
}

// --- checkLevelUp ---
// Increases the level (and difficulty) as the score grows.
function checkLevelUp() {
  const newLevel = Math.floor(score / 150) + 1;
  if (newLevel > level) {
    level = newLevel;
    updateHUD();
  }
}

// --- movePaddle ---
// Moves the paddle based on which keys are held down.
// Called on every frame so the movement is smooth.
function movePaddle() {
  if (keys.ArrowLeft) {
    paddleX = Math.max(0, paddleX - PADDLE_SPEED);
  }
  if (keys.ArrowRight) {
    paddleX = Math.min(CANVAS_WIDTH - PADDLE_WIDTH, paddleX + PADDLE_SPEED);
  }
}

// --- drawBackground ---
// Draws a subtle grid pattern on the canvas background.
// This gives the game a retro feel without an image file.
function drawBackground() {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT); // Clear previous frame

  // Draw subtle grid lines
  ctx.strokeStyle = 'rgba(78, 205, 196, 0.04)';
  ctx.lineWidth   = 1;

  for (let x = 0; x < CANVAS_WIDTH; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, CANVAS_HEIGHT);
    ctx.stroke();
  }
  for (let y = 0; y < CANVAS_HEIGHT; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
    ctx.stroke();
  }
}

// --- gameLoop ---
// This is the MAIN LOOP. It runs ~60 times per second.
// requestAnimationFrame is the browser's built-in way to
// animate smoothly — it syncs with the screen's refresh rate.
// Each call clears the canvas, updates everything, redraws, and
// then asks the browser to call it again on the next frame.
function gameLoop() {
  if (!gameRunning) return;

  // 1. Clear and redraw the background
  drawBackground();

  // 2. Move the paddle
  movePaddle();

  // 3. Update keyword positions and check collisions
  updateKeywords();

  // 4. Draw all falling keywords
  fallingKeywords.forEach(function(kw) {
    drawKeyword(kw);
  });

  // 5. Draw particles
  updateParticles();

  // 6. Draw the paddle on top of everything
  drawPaddle();

  // 7. Ask the browser to call gameLoop again on the next screen refresh
  requestAnimationFrame(gameLoop);
}

// --- startGame ---
// Resets all game state and kicks off the game.
function startGame() {
  // Reset everything
  score            = 0;
  lives            = 3;
  level            = 1;
  paddleX          = (CANVAS_WIDTH - PADDLE_WIDTH) / 2;
  fallingKeywords  = [];
  particles        = [];
  gameRunning      = true;

  // Update the display
  updateHUD();

  // Hide the overlay so the canvas is visible
  overlay.style.display = 'none';

  // Reset the concept panel
  conceptPanel.classList.remove('visible');

  // Start spawning keywords on a timer
  if (spawnTimer) clearInterval(spawnTimer);
  spawnTimer = setInterval(spawnKeyword, SPAWN_INTERVAL_MS);

  // Spawn the first keyword immediately (don't wait for the interval)
  spawnKeyword();

  // Start the game loop
  requestAnimationFrame(gameLoop);
}

// --- endGame ---
// Stops the game and shows the game over screen.
function endGame() {
  gameRunning = false;
  clearInterval(spawnTimer);

  // Update the overlay with game over info
  overlayTitle.textContent   = 'Game Over!';
  overlayMessage.innerHTML   =
    'Final Score: <strong style="color:#FFEAA7; font-family: var(--font-display); font-size: 1.1em;">' +
    score + '</strong><br><br>Level reached: ' + level;
  startBtn.textContent = 'Play Again';

  // Show the overlay
  overlay.style.display = 'flex';
}


/* ===================================================
   SECTION 5: EVENT LISTENERS
   Event listeners wait for something to happen (a key press,
   a mouse click) and then run a function in response.
   =================================================== */

// Keyboard: track which keys are currently held down
// keydown fires when a key is pressed, keyup fires when released.
// Storing the state (true/false) lets us move the paddle smoothly
// rather than jumping in steps.
document.addEventListener('keydown', function(event) {
  if (event.key === 'ArrowLeft'  || event.key === 'ArrowRight') {
    keys[event.key] = true;
    event.preventDefault(); // Stops the page from scrolling on arrow keys
  }
});

document.addEventListener('keyup', function(event) {
  if (event.key === 'ArrowLeft'  || event.key === 'ArrowRight') {
    keys[event.key] = false;
  }
});

// Start button: clicking it starts (or restarts) the game
startBtn.addEventListener('click', startGame);

// Touch support: allow left/right taps to move the paddle on mobile
canvas.addEventListener('touchmove', function(event) {
  event.preventDefault();
  const touch = event.touches[0];
  const rect  = canvas.getBoundingClientRect();
  const touchX = (touch.clientX - rect.left) * (CANVAS_WIDTH / rect.width);
  paddleX = Math.min(
    Math.max(touchX - PADDLE_WIDTH / 2, 0),
    CANVAS_WIDTH - PADDLE_WIDTH
  );
}, { passive: false });
