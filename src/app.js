import {
  GRID_SIZE,
  TICK_MS,
  createInitialState,
  queueDirection,
  stepGame,
  togglePause,
  positionsEqual
} from "./snake.js";

const boardElement = document.querySelector("#board");
const scoreElement = document.querySelector("#score");
const statusElement = document.querySelector("#status");
const restartButton = document.querySelector("#restart-button");
const pauseButton = document.querySelector("#pause-button");
const controlButtons = document.querySelectorAll("[data-direction]");

let state = createInitialState();
let timerId = null;

function ensureTimer() {
  if (timerId !== null) {
    return;
  }

  timerId = window.setInterval(() => {
    const nextState = stepGame(state);
    state = nextState;
    render();

    if (state.isGameOver) {
      stopTimer();
    }
  }, TICK_MS);
}

function stopTimer() {
  if (timerId === null) {
    return;
  }

  window.clearInterval(timerId);
  timerId = null;
}

function handleDirectionChange(nextDirection) {
  if (state.isGameOver) {
    return;
  }

  const queuedDirection = queueDirection(state.direction, nextDirection);
  state = {
    ...state,
    pendingDirection: queuedDirection,
    isStarted: true,
    isPaused: false
  };
  ensureTimer();
  render();
}

function restartGame() {
  state = createInitialState();
  stopTimer();
  render();
}

function pauseGame() {
  state = togglePause(state);

  if (state.isPaused) {
    stopTimer();
  } else {
    ensureTimer();
  }

  render();
}

function render() {
  scoreElement.textContent = String(state.score);
  pauseButton.textContent = state.isPaused ? "Resume" : "Pause";

  if (state.isGameOver) {
    statusElement.textContent = "Game over. Press restart to play again.";
  } else if (state.isPaused) {
    statusElement.textContent = "Paused.";
  } else if (!state.isStarted) {
    statusElement.textContent = "Press an arrow key or WASD to start.";
  } else {
    statusElement.textContent = "Use arrow keys or WASD to keep moving.";
  }

  const cells = [];

  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const cell = document.createElement("div");
      cell.className = "cell";

      if (positionsEqual(state.food, { x, y })) {
        cell.classList.add("cell--food");
      }

      const segmentIndex = state.snake.findIndex((segment) =>
        positionsEqual(segment, { x, y })
      );

      if (segmentIndex >= 0) {
        cell.classList.add("cell--snake");
      }

      if (segmentIndex === 0) {
        cell.classList.add("cell--head");
      }

      cells.push(cell);
    }
  }

  boardElement.replaceChildren(...cells);
}

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const directionByKey = {
    arrowup: "up",
    w: "up",
    arrowdown: "down",
    s: "down",
    arrowleft: "left",
    a: "left",
    arrowright: "right",
    d: "right"
  };

  if (key === " ") {
    event.preventDefault();
    pauseGame();
    return;
  }

  const nextDirection = directionByKey[key];
  if (!nextDirection) {
    return;
  }

  event.preventDefault();
  handleDirectionChange(nextDirection);
});

restartButton.addEventListener("click", restartGame);
pauseButton.addEventListener("click", pauseGame);

controlButtons.forEach((button) => {
  button.addEventListener("click", () => {
    handleDirectionChange(button.dataset.direction);
  });
});

render();
