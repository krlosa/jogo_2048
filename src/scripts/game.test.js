import { describe, it, expect, beforeEach } from 'vitest';
import { Game } from './game.class.js';

describe('Game', () => {
  let game;

  beforeEach(() => {
    game = new Game();
  });

  describe('mergeLine', () => {
    it('should return empty line as zeros', () => {
      const result = game.mergeLine([0, 0, 0, 0]);
      expect(result).toEqual([0, 0, 0, 0]);
    });

    it('should not merge different values', () => {
      const result = game.mergeLine([2, 4, 2, 4]);
      expect(result).toEqual([2, 4, 2, 4]);
    });

    it('should merge adjacent equal values', () => {
      const result = game.mergeLine([2, 2, 0, 0]);
      expect(result).toEqual([4, 0, 0, 0]);
    });

    it('should merge with zeros in between', () => {
      const result = game.mergeLine([2, 0, 2, 0]);
      expect(result).toEqual([4, 0, 0, 0]);
    });

    it('should merge three equal values correctly (only first pair)', () => {
      const result = game.mergeLine([2, 2, 2, 0]);
      expect(result).toEqual([4, 2, 0, 0]);
    });

    it('should merge four equal values into two pairs', () => {
      const result = game.mergeLine([2, 2, 2, 2]);
      expect(result).toEqual([4, 4, 0, 0]);
    });

    it('should merge with values at the end', () => {
      const result = game.mergeLine([0, 0, 2, 2]);
      expect(result).toEqual([4, 0, 0, 0]);
    });

    it('should handle larger values', () => {
      const result = game.mergeLine([128, 128, 256, 256]);
      expect(result).toEqual([256, 512, 0, 0]);
    });

    it('should update score when merging', () => {
      game.mergeLine([2, 2, 0, 0]);
      expect(game.getScore()).toBe(4);
    });

    it('should accumulate score across multiple merges', () => {
      game.mergeLine([2, 2, 0, 0]); // +4
      game.mergeLine([4, 4, 0, 0]); // +8
      expect(game.getScore()).toBe(12);
    });

    it('should not merge non-adjacent equal values after sliding', () => {
      const result = game.mergeLine([2, 0, 0, 2]);
      expect(result).toEqual([4, 0, 0, 0]);
    });
  });

  describe('moveLeft', () => {
    it('should not move when game is idle', () => {
      game.moveLeft();
      expect(game.getStatus()).toBe('idle');
    });

    it('should merge tiles to the left', () => {
      game.start();
      // Set a specific state
      game.state = [
        [2, 2, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ];
      game.status = 'playing';
      game.moveLeft();
      expect(game.getState()[0]).toEqual([4, 0, 0, 0]);
    });

    it('should not change state when no moves possible', () => {
      game.start();
      game.state = [
        [2, 4, 2, 4],
        [4, 2, 4, 2],
        [2, 4, 2, 4],
        [4, 2, 4, 2],
      ];
      game.status = 'playing';
      const before = game.getState();
      game.moveLeft();
      expect(game.getState()).toEqual(before);
    });

    it('should spawn new tile after valid move', () => {
      game.start();
      game.state = [
        [2, 2, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ];
      game.status = 'playing';
      const emptyBefore = game.getState().flat().filter(v => v === 0).length;
      game.moveLeft();
      const emptyAfter = game.getState().flat().filter(v => v === 0).length;
      expect(emptyAfter).toBeLessThan(emptyBefore);
    });
  });

  describe('moveRight', () => {
    it('should merge tiles to the right', () => {
      game.start();
      game.state = [
        [0, 0, 2, 2],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ];
      game.status = 'playing';
      game.moveRight();
      expect(game.getState()[0]).toEqual([0, 0, 0, 4]);
    });
  });

  describe('moveUp', () => {
    it('should merge tiles upward', () => {
      game.start();
      game.state = [
        [2, 0, 0, 0],
        [2, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ];
      game.status = 'playing';
      game.moveUp();
      expect(game.getState()[0][0]).toBe(4);
      expect(game.getState()[1][0]).toBe(0);
    });
  });

  describe('moveDown', () => {
    it('should merge tiles downward', () => {
      game.start();
      game.state = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [2, 0, 0, 0],
        [2, 0, 0, 0],
      ];
      game.status = 'playing';
      game.moveDown();
      expect(game.getState()[3][0]).toBe(4);
      expect(game.getState()[2][0]).toBe(0);
    });
  });

  describe('win condition', () => {
    it('should detect win when 2048 is reached', () => {
      game.start();
      game.state = [
        [2048, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ];
      game.status = 'playing';
      game.updateStatus();
      expect(game.getStatus()).toBe('win');
    });
  });

  describe('lose condition', () => {
    it('should detect lose when no moves available', () => {
      game.start();
      game.state = [
        [2, 4, 2, 4],
        [4, 2, 4, 2],
        [2, 4, 2, 4],
        [4, 2, 4, 2],
      ];
      game.status = 'playing';
      game.updateStatus();
      expect(game.getStatus()).toBe('lose');
    });

    it('should not lose when empty cells exist', () => {
      game.start();
      game.state = [
        [2, 4, 2, 4],
        [4, 2, 4, 2],
        [2, 4, 2, 4],
        [4, 2, 0, 2],
      ];
      game.status = 'playing';
      game.updateStatus();
      expect(game.getStatus()).toBe('playing');
    });

    it('should not lose when adjacent equal tiles exist', () => {
      game.start();
      game.state = [
        [2, 4, 2, 4],
        [4, 2, 4, 2],
        [2, 4, 2, 4],
        [4, 2, 2, 2],
      ];
      game.status = 'playing';
      game.updateStatus();
      expect(game.getStatus()).toBe('playing');
    });
  });

  describe('restart', () => {
    it('should reset state to initial state', () => {
      game.start();
      game.state = [
        [2, 4, 8, 16],
        [32, 64, 128, 256],
        [512, 1024, 2048, 0],
        [0, 0, 0, 0],
      ];
      game.score = 1000;
      game.restart();
      expect(game.getState()).toEqual([
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ]);
      expect(game.getScore()).toBe(0);
      expect(game.getStatus()).toBe('idle');
    });
  });

  describe('start', () => {
    it('should place two tiles on empty board', () => {
      game.start();
      const nonZero = game.getState().flat().filter(v => v !== 0);
      expect(nonZero.length).toBe(2);
      expect(nonZero.every(v => v === 2 || v === 4)).toBe(true);
    });

    it('should not start if already playing', () => {
      game.start();
      const stateAfterFirstStart = game.getState();
      game.start();
      expect(game.getState()).toEqual(stateAfterFirstStart);
    });
  });
});