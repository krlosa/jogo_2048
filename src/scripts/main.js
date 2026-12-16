"use strict";

import { Game } from "./game.class.js";
import { initializeSwipe } from "./swipe.js";

const game = new Game();

const scoreElement = document.querySelector(".game-score");
const startMessage = document.querySelector(".message-start");
const winMessage = document.querySelector(".message-win");
const loseMessage = document.querySelector(".message-lose");
const cells = document.querySelectorAll(".field-cell");
const button = document.querySelector(".button");
const gameField = document.querySelector(".game-field");

// Direction mapping for keyboard and swipe
const directionMap = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
};

function render() {
  const state = game.getState();
  const score = game.getScore();
  const status = game.getStatus();

  cells.forEach((cell, index) => {
    const row = Math.floor(index / 4);
    const col = index % 4;
    const value = state[row][col];

    cell.textContent = value === 0 ? "" : value;
    cell.className = "field-cell";

    if (value) {
      cell.classList.add(`field-cell--${value}`);
    }
  });

  scoreElement.textContent = score;

  startMessage.classList.add("hidden");
  winMessage.classList.add("hidden");
  loseMessage.classList.add("hidden");

  switch (status) {
    case "idle":
      startMessage.classList.remove("hidden");
      break;
    case "win":
      winMessage.classList.remove("hidden");
      break;
    case "lose":
      loseMessage.classList.remove("hidden");
      break;
  }
}

function handleMove(direction) {
  if (game.getStatus() !== "playing") {
    return;
  }

  game.move(direction);
  render();
}

button.addEventListener("click", (event) => {
  if (game.getStatus() === "idle") {
    game.start();

    button.textContent = "Restart";
    button.classList.remove("start");
    button.classList.add("restart");
  } else {
    game.restart();
    game.start();
  }

  // Prevent Enter from triggering restart again
  if (event.detail > 0) {
    button.blur();
  }

  render();
});

document.addEventListener("keydown", (event) => {
  if (game.getStatus() !== "playing") {
    return;
  }

  const direction = directionMap[event.key];
  if (!direction) {
    return;
  }

  // Prevent page scroll with arrow keys
  event.preventDefault();

  handleMove(direction);
});

// Initialize swipe on the game field only (not entire document)
initializeSwipe(gameField, handleMove);

render();

// Replace alert with on-screen message (already handled by render)