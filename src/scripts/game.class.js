"use strict";

const GRID_SIZE = 4;
const WIN_VALUE = 2048;

export class Game {
  constructor(
    initialState = [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
  ) {
    this.initialState = initialState.map((row) => [...row]);
    this.state = this.initialState.map((row) => [...row]);
    this.score = 0;
    this.status = "idle";
  }

  mergeLine(line) {
    const filteredLine = line.filter((cell) => cell !== 0);
    const mergedLine = [];

    for (let i = 0; i < filteredLine.length; i++) {
      if (filteredLine[i] === filteredLine[i + 1]) {
        const value = filteredLine[i] * 2;

        mergedLine.push(value);
        this.score += value;
        i++;
      } else {
        mergedLine.push(filteredLine[i]);
      }
    }

    return mergedLine.concat(Array(GRID_SIZE - mergedLine.length).fill(0));
  }

  // Transpose a matrix (rows become columns, columns become rows)
  transpose(matrix) {
    return matrix[0].map((_, colIndex) => matrix.map((row) => row[colIndex]));
  }

  move(direction) {
    if (this.status !== "playing") {
      return;
    }

    const vertical = direction === "up" || direction === "down";
    const reverse = direction === "right" || direction === "down";
    const lines = vertical ? this.transpose(this.state) : this.getState();

    const next = lines.map((line) => {
      if (!reverse) {
        return this.mergeLine(line);
      }
      return this.mergeLine([...line].reverse()).reverse();
    });

    const changed = next.some((line, i) =>
      line.some((v, j) => v !== lines[i][j])
    );

    if (!changed) {
      return;
    }

    this.state = vertical ? this.transpose(next) : next;
    this.spawnRandomTile();
    this.updateStatus();
  }

  hasAvailableMoves() {
    for (let row = 0; row < GRID_SIZE; row++) {
      for (let col = 0; col < GRID_SIZE; col++) {
        if (this.state[row][col] === 0) {
          return true;
        }

        if (row < GRID_SIZE - 1 && this.state[row][col] === this.state[row + 1][col]) {
          return true;
        }

        if (col < GRID_SIZE - 1 && this.state[row][col] === this.state[row][col + 1]) {
          return true;
        }
      }
    }

    return false;
  }

  updateStatus() {
    if (this.state.flat().includes(WIN_VALUE)) {
      this.status = "win";

      return;
    }

    this.status = this.hasAvailableMoves() ? "playing" : "lose";
  }

  spawnRandomTile() {
    const emptyCells = [];

    for (let row = 0; row < GRID_SIZE; row++) {
      for (let col = 0; col < GRID_SIZE; col++) {
        if (this.state[row][col] === 0) {
          emptyCells.push([row, col]);
        }
      }
    }

    if (emptyCells.length === 0) {
      return;
    }

    const [row, col] =
      emptyCells[Math.floor(Math.random() * emptyCells.length)];

    this.state[row][col] = Math.random() < 0.1 ? 4 : 2;
  }

  getScore() {
    return this.score;
  }

  getState() {
    return this.state.map((row) => [...row]);
  }

  getStatus() {
    return this.status;
  }

  start() {
    if (this.status !== "idle") {
      return;
    }

    this.status = "playing";

    const emptyCells = [];

    for (let row = 0; row < GRID_SIZE; row++) {
      for (let col = 0; col < GRID_SIZE; col++) {
        if (this.state[row][col] === 0) {
          emptyCells.push([row, col]);
        }
      }
    }

    if (emptyCells.length < 2) {
      return;
    }

    // Fisher-Yates shuffle for unbiased randomization
    for (let i = emptyCells.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [emptyCells[i], emptyCells[j]] = [emptyCells[j], emptyCells[i]];
    }

    const [first, second] = emptyCells.slice(0, 2);

    const value1 = Math.random() < 0.1 ? 4 : 2;
    const value2 = Math.random() < 0.1 ? 4 : 2;

    this.state[first[0]][first[1]] = value1;
    this.state[second[0]][second[1]] = value2;
  }

  restart() {
    this.state = this.initialState.map((row) => [...row]);
    this.score = 0;
    this.status = "idle";
  }
}
