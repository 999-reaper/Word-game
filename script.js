(function () {
  const WORDS = [
    "apple","banana","orange","computer","river","mountain","planet","ocean","science","keyboard",
    "javascript","python","school","teacher","student","library","history","future","puzzle","guitar"
  ];

  // Elements
  const startButton = document.getElementById('start-button');
  const startScreen = document.getElementById('start-screen');
  const gameScreen = document.getElementById('game-screen');
  const gameArea = document.getElementById('game-area');
  const inputBox = document.getElementById('input-box');
  const scoreEl = document.getElementById('score');
  const livesEl = document.getElementById('lives');
  const levelEl = document.getElementById('level');
  const pauseBtn = document.getElementById('pause-button');
  const restartBtn = document.getElementById('restart-button');
  const clearBtn = document.getElementById('clear-button');
  const highScoreEl = document.getElementById('high-score');
  const pauseOverlay = document.getElementById('pause-overlay');
  const gameOverOverlay = document.getElementById('game-over-overlay');
  const finalScoreEl = document.getElementById('final-score');
  const finalHighEl = document.getElementById('final-high');
  const goRestartBtn = document.getElementById('go-restart');
  const resumeBtn = document.getElementById('resume-button');
  const difficultySelect = document.getElementById('difficulty');
  const livesSelect = document.getElementById('lives-select');

  // State
  let state = null;
  let rafId = null;
  let lastTime = 0;

  const HS_KEY = 'typing_fall_highscore_v1';
  highScoreEl.textContent = localStorage.getItem(HS_KEY) || 0;

  const rand = (a, b) => Math.random() * (b - a) + a;
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];

  function resetState() {
    gameArea.innerHTML = "";
    state = {
      running: false,
      paused: false,
      score: 0,
      lives: parseInt(livesSelect.value, 10) || 3,
      level: 1,
      words: [],
      spawnTimer: 0,
      spawnInterval: difficultySelect.value === "hard" ? 1000 : difficultySelect.value === "easy" ? 1600 : 1300,
      baseSpeed: difficultySelect.value === "hard" ? 95 : difficultySelect.value === "easy" ? 50 : 70,
    };
    updateHUD();
  }

  function updateHUD(){
    scoreEl.textContent = state.score;
    livesEl.textContent = state.lives;
    levelEl.textContent = state.level;
  }

  function spawnWord() {
    const text = pick(WORDS);
    const el = document.createElement('div');
    el.className = 'falling-word';
    el.textContent = text;
    gameArea.appendChild(el);

    const containerW = gameArea.clientWidth;
    const elW = el.offsetWidth;
    const x = rand(6, Math.max(0, containerW - elW - 6));
    el.style.left = x + 'px';

    const speed = state.baseSpeed * (1 + (state.level - 1) * 0.12) * rand(0.8, 1.3);
    state.words.push({ text, el, x, y: -40, speed });
  }

  function removeWord(wordObj, typed) {
    wordObj.el.remove();
    state.words.splice(state.words.indexOf(wordObj), 1);
    if (typed) {
      state.score += wordObj.text.length * 10;
      state.level = Math.floor(state.score / 200) + 1;
    } else {
      state.lives--;
    }
    updateHUD();
    if (state.lives <= 0) endGame();
    if (state.score > (localStorage.getItem(HS_KEY) || 0)) {
      localStorage.setItem(HS_KEY, state.score);
      highScoreEl.textContent = state.score;
    }
  }

  function endGame() {
    state.running = false;
    cancelAnimationFrame(rafId);
    finalScoreEl.textContent = state.score;
    finalHighEl.textContent = localStorage.getItem(HS_KEY) || 0;
    gameOverOverlay.style.display = 'flex';
    inputBox.disabled = true;
    pauseBtn.disabled = true;
  }

  function gameLoop(now) {
    if (!state.running || state.paused) return;
    const dt = now - lastTime;
    lastTime = now;
    state.spawnTimer += dt;

    if (state.spawnTimer >= state.spawnInterval) {
      state.spawnTimer = 0;
      spawnWord();
    }

    const containerH = gameArea.clientHeight;
    for (let i = state.words.length - 1; i >= 0; i--) {
      const w = state.words[i];
      w.y += w.speed * (dt / 1000);
      w.el.style.top = Math.round(w.y) + 'px';
      if (w.y + w.el.offsetHeight >= containerH) removeWord(w, false);
    }
    rafId = requestAnimationFrame(gameLoop);
  }

  function startGame() {
    resetState();
    startScreen.style.display = 'none';
    gameScreen.style.display = 'block';
    gameOverOverlay.style.display = 'none';
    inputBox.disabled = false;
    inputBox.value = '';
    inputBox.focus();
    state.running = true;
    lastTime = performance.now();
    rafId = requestAnimationFrame(gameLoop);
  }

  // Input handling
  inputBox.addEventListener('input', () => {
    const val = inputBox.value.trim().toLowerCase();
    if (!val) return;
    const match = state.words.find(w => w.text.toLowerCase() === val);
    if (match) {
      removeWord(match, true);
      inputBox.value = '';
    }
  });

  // Buttons
  startButton.addEventListener('click', startGame);
  restartBtn.addEventListener('click', () => startGame());
  goRestartBtn.addEventListener('click', () => {
    gameOverOverlay.style.display = 'none';
    startScreen.style.display = 'block';
    gameScreen.style.display = 'none';
  });
  clearBtn.addEventListener('click', () => inputBox.value = '');
  pauseBtn.addEventListener('click', () => {
    state.paused = !state.paused;
    pauseOverlay.style.display = state.paused ? 'flex' : 'none';
    if (!state.paused) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(gameLoop);
    }
  });
  resumeBtn.addEventListener('click', () => {
    pauseOverlay.style.display = 'none';
    state.paused = false;
    lastTime = performance.now();
    rafId = requestAnimationFrame(gameLoop);
  });

  resetState();
})();
