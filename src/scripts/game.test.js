import { Game } from './game.class.js';
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

describe('Game', () => {
  let game;

  beforeEach(() => {
    game = new Game();
  });

  describe('mergeLine', () => {
    it('should return empty line as zeros', () => {
      const result = game.mergeLine([0, 0, 0, 0]);
      assert.deepEqual(result, [0, 0, 0, 0]);
    });

    it('should not merge different values', () => {
      const result = game.mergeLine([2, 4, 2, 4]);
      assert.deepEqual(result, [2, 4, 2, 4]);
    });

    it('should merge adjacent equal values', () => {
      const result = game.mergeLine([2, 2, 0, 0]);
      assert.deepEqual(result, [4, 0, 0, 0]);
    });

    it('should merge with zeros in between', () => {
      const result = game.mergeLine([2, 0, 2, 0]);
      assert.deepEqual(result, [4, 0, 0, 0]);
    });

    it('should merge three equal values correctly (only first pair)', () => {
      const result = game.mergeLine([2, 2, 2, 0]);
      assert.deepEqual(result, [4, 2, 0, 0]);
    });

    it('should merge four equal values into two pairs', () => {
      const result = game.mergeLine([2, 2, 2, 2]);
      assert.deepEqual(result, [4, 4, 0, 0]);
    });

    it('should merge with values at the end', () => {
      const result = game.mergeLine([0, 0, 2, 2]);
      assert.deepEqual(result, [4, 0, 0, 0]);
    });

    it('should handle larger values', () => {
      const result = game.mergeLine([128, 128, 256, 256]);
      assert.deepEqual(result, [256, 512, 0, 0]);
    });

    it('should update score when merging', () => {
      const testGame = new Game();
      testGame.mergeLine([2, 2, 0, 0]);
      assert.equal(testGame.getScore(), 4);
    });

    it('should accumulate score across multiple merges', () => {
      const testGame = new Game();
      testGame.mergeLine([2, 2, 0, 0]); // +4
      testGame.mergeLine([4, 4, 0, 0]); // +8
      assert.equal(testGame.getScore(), 12);
    });

    it('should not merge non-adjacent equal values after sliding', () => {
      const result = game.mergeLine([2, 0, 0, 2]);
      assert.deepEqual(result, [4, 0, 0, 0]);
    });
  });

  describe('move', () => {
    it('should not move when game is idle', () => {
      const testGame = new Game();
      testGame.move('left');
      assert.equal(testGame.getStatus(), 'idle');
    });

    it('should merge tiles to the left', () => {
      const testGame = new Game();
      testGame.start();
      testGame.state = [
        [2, 2, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ];
      testGame.status = 'playing';
      testGame.move('left');
      // First position should have merged value (4)
      assert.equal(testGame.getState()[0][0], 4);
      // Should have exactly 2 filled tiles (merged 4 + new tile)
      const filled = testGame.getState().flat().filter(v => v !== 0).length;
      assert.equal(filled, 2);
    });

    it('should merge tiles to the right', () => {
      const testGame = new Game();
      testGame.start();
      testGame.state = [
        [0, 0, 2, 2],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ];
      testGame.status = 'playing';
      testGame.move('right');
      // Last position should have merged value (4)
      assert.equal(testGame.getState()[0][3], 4);
      // Should have exactly 2 filled tiles (merged 4 + new tile)
      const filled = testGame.getState().flat().filter(v => v !== 0).length;
      assert.equal(filled, 2);
    });

    it('should merge tiles upward', () => {
      const testGame = new Game();
      testGame.start();
      testGame.state = [
        [2, 0, 0, 0],
        [2, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ];
      testGame.status = 'playing';
      testGame.move('up');
      assert.equal(testGame.getState()[0][0], 4);
      assert.equal(testGame.getState()[1][0], 0);
    });

    it('should merge tiles downward', () => {
      const testGame = new Game();
      testGame.start();
      testGame.state = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [2, 0, 0, 0],
        [2, 0, 0, 0],
      ];
      testGame.status = 'playing';
      testGame.move('down');
      // Merged tile should be at bottom
      assert.equal(testGame.getState()[3][0], 4);
      // Position [2][0] might have new tile spawn, so check it's not the original 2
      assert.notEqual(testGame.getState()[2][0], 2);
    });

    it('should not change state when no moves possible', () => {
      const testGame = new Game();
      testGame.start();
      testGame.state = [
        [2, 4, 2, 4],
        [4, 2, 4, 2],
        [2, 4, 2, 4],
        [4, 2, 4, 2],
      ];
      testGame.status = 'playing';
      const before = testGame.getState();
      testGame.move('left');
      assert.deepEqual(testGame.getState(), before);
    });

    it('should spawn new tile after valid move', () => {
      const testGame = new Game();
      testGame.start();
      testGame.state = [
        [2, 2, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ];
      testGame.status = 'playing';
      // Before: 2 tiles (the two 2s), after merge: 1 tile (4), after spawn: 2 tiles
      const filledBefore = testGame.getState().flat().filter(v => v !== 0).length;
      testGame.move('left');
      const filledAfter = testGame.getState().flat().filter(v => v !== 0).length;
      // Should have 2 filled tiles (merged 4 + new tile)
      assert.equal(filledAfter, 2);
    });
  });

  describe('win condition', () => {
    it('should detect win when 2048 is reached', () => {
      const testGame = new Game();
      testGame.start();
      testGame.state = [
        [2048, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ];
      testGame.status = 'playing';
      testGame.updateStatus();
      assert.equal(testGame.getStatus(), 'win');
    });
  });

  describe('lose condition', () => {
    it('should detect lose when no moves available', () => {
      const testGame = new Game();
      testGame.start();
      testGame.state = [
        [2, 4, 2, 4],
        [4, 2, 4, 2],
        [2, 4, 2, 4],
        [4, 2, 4, 2],
      ];
      testGame.status = 'playing';
      testGame.updateStatus();
      assert.equal(testGame.getStatus(), 'lose');
    });

    it('should not lose when empty cells exist', () => {
      const testGame = new Game();
      testGame.start();
      testGame.state = [
        [2, 4, 2, 4],
        [4, 2, 4, 2],
        [2, 4, 2, 4],
        [4, 2, 0, 2],
      ];
      testGame.status = 'playing';
      testGame.updateStatus();
      assert.equal(testGame.getStatus(), 'playing');
    });

    it('should not lose when adjacent equal tiles exist', () => {
      const testGame = new Game();
      testGame.start();
      testGame.state = [
        [2, 4, 2, 4],
        [4, 2, 4, 2],
        [2, 4, 2, 4],
        [4, 2, 2, 2],
      ];
      testGame.status = 'playing';
      testGame.updateStatus();
      assert.equal(testGame.getStatus(), 'playing');
    });
  });

  describe('restart', () => {
    it('should reset state to initial state', () => {
      const testGame = new Game();
      testGame.start();
      testGame.state = [
        [2, 4, 8, 16],
        [32, 64, 128, 256],
        [512, 1024, 2048, 0],
        [0, 0, 0, 0],
      ];
      testGame.score = 1000;
      testGame.restart();
      assert.deepEqual(testGame.getState(), [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ]);
      assert.equal(testGame.getScore(), 0);
      assert.equal(testGame.getStatus(), 'idle');
    });
  });

  describe('start', () => {
    it('should place two tiles on empty board', () => {
      const testGame = new Game();
      testGame.start();
      const nonZero = testGame.getState().flat().filter(v => v !== 0);
      assert.equal(nonZero.length, 2);
      assert.ok(nonZero.every(v => v === 2 || v === 4));
    });

    it('should not start if already playing', () => {
      const testGame = new Game();
      testGame.start();
      const stateAfterFirstStart = testGame.getState();
      testGame.start();
      assert.deepEqual(testGame.getState(), stateAfterFirstStart);
    });
  });
});