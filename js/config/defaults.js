/** @typedef {{ player: string, scoreItem: string, obstacle: string, title: string }} GameTheme */

/** @type {GameTheme} */
export const DEFAULT_THEME = {
  player: '小熊',
  scoreItem: '苹果',
  obstacle: '炸弹',
  title: '小熊接苹果冒险记',
};

export const GAME_CONFIG = {
  canvasWidth: 480,
  canvasHeight: 640,
  playerWidth: 88,
  playerHeight: 56,
  playerSpeed: 7,
  itemRadius: 22,
  spawnIntervalMs: 1100,
  gameDurationMs: 60000,
  initialLives: 3,
  scorePerCatch: 10,
  penaltyScore: 5,
};
