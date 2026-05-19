import test from "node:test";
import assert from "node:assert/strict";

import {
  createInitialState,
  placeFood,
  queueDirection,
  stepGame
} from "./snake.js";

test("queueDirection blocks immediate reversal", () => {
  assert.equal(queueDirection("right", "left"), "right");
  assert.equal(queueDirection("up", "left"), "left");
});

test("stepGame moves the snake head in the queued direction", () => {
  const state = createInitialState(() => 0.5);
  const nextState = stepGame(state, () => 0.5);

  assert.deepEqual(nextState.snake[0], { x: 3, y: 8 });
  assert.equal(nextState.score, 0);
  assert.equal(nextState.isGameOver, false);
});

test("stepGame grows the snake and increments score after eating food", () => {
  const state = {
    ...createInitialState(() => 0.5),
    snake: [
      { x: 3, y: 3 },
      { x: 2, y: 3 },
      { x: 1, y: 3 }
    ],
    food: { x: 4, y: 3 }
  };

  const nextState = stepGame(state, () => 0);

  assert.equal(nextState.snake.length, 4);
  assert.deepEqual(nextState.snake[0], { x: 4, y: 3 });
  assert.equal(nextState.score, 1);
  assert.notDeepEqual(nextState.food, { x: 4, y: 3 });
});

test("stepGame marks game over on wall collision", () => {
  const state = {
    ...createInitialState(() => 0.5),
    snake: [
      { x: 15, y: 8 },
      { x: 14, y: 8 },
      { x: 13, y: 8 }
    ],
    direction: "right",
    pendingDirection: "right"
  };

  const nextState = stepGame(state, () => 0.5);

  assert.equal(nextState.isGameOver, true);
});

test("stepGame marks game over on self collision", () => {
  const state = {
    ...createInitialState(() => 0.5),
    snake: [
      { x: 3, y: 3 },
      { x: 3, y: 4 },
      { x: 2, y: 4 },
      { x: 2, y: 3 }
    ],
    direction: "left",
    pendingDirection: "down"
  };

  const nextState = stepGame(state, () => 0.5);

  assert.equal(nextState.isGameOver, true);
});

test("placeFood only returns open cells", () => {
  const snake = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 1 }
  ];

  const food = placeFood(snake, 2, () => 0);

  assert.deepEqual(food, { x: 1, y: 1 });
});
