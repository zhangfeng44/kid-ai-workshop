import { findInPhrase, matchAsset, DEFAULT_ASSETS } from '../assets/AssetPack.js';

/**
 * 从孩子自然语言中提取主角 / 得分物 / 障碍物
 */

const PATTERNS = [
  /(?:我要|我想|让)?(.+?)(?:接|收集|吃|抓)(.+?)(?:[，,、\s]+)?(?:躲|避|躲开|躲避|躲开|避开|躲掉)(.+)/,
  /(.+?)(?:接|收集)(.+?)(?:和|以及|、)(.+?)(?:是|为)?(?:坏|障碍|扣分)/,
  /主角[是为:]?\s*(.+?)[，,]\s*得分[是为:]?\s*(.+?)[，,]\s*障碍[是为:]?\s*(.+)/,
];

/**
 * @param {string} rawText
 * @returns {{ player: string, scoreItem: string, obstacle: string, playerAsset: import('../assets/AssetPack.js').AssetEntry, scoreAsset: import('../assets/AssetPack.js').AssetEntry, obstacleAsset: import('../assets/AssetPack.js').AssetEntry }}
 */
export function parsePrompt(rawText) {
  const text = (rawText || '').trim();
  let playerPhrase = '';
  let scorePhrase = '';
  let obstaclePhrase = '';

  for (const re of PATTERNS) {
    const m = text.match(re);
    if (m) {
      playerPhrase = cleanPhrase(m[1]);
      scorePhrase = cleanPhrase(m[2]);
      obstaclePhrase = cleanPhrase(m[3]);
      break;
    }
  }

  let playerAsset = playerPhrase ? findInPhrase(playerPhrase, 'player') : null;
  let scoreAsset = scorePhrase ? findInPhrase(scorePhrase, 'score') : null;
  let obstacleAsset = obstaclePhrase ? findInPhrase(obstaclePhrase, 'obstacle') : null;

  if (!playerAsset || !scoreAsset || !obstacleAsset) {
    const fromFull = extractFromFullText(text);
    playerAsset = playerAsset ?? fromFull.player;
    scoreAsset = scoreAsset ?? fromFull.score;
    obstacleAsset = obstacleAsset ?? fromFull.obstacle;
  }

  playerAsset = playerAsset ?? DEFAULT_ASSETS.player;
  scoreAsset = scoreAsset ?? DEFAULT_ASSETS.score;
  obstacleAsset = obstacleAsset ?? DEFAULT_ASSETS.obstacle;

  const player = playerPhrase || playerAsset.label;
  const scoreItem = scorePhrase || scoreAsset.label;
  const obstacle = obstaclePhrase || obstacleAsset.label;

  return {
    player: normalizeDisplayName(player, playerAsset),
    scoreItem: normalizeDisplayName(scoreItem, scoreAsset),
    obstacle: normalizeDisplayName(obstacle, obstacleAsset),
    playerAsset,
    scoreAsset,
    obstacleAsset,
  };
}

/**
 * @param {string} text
 */
function extractFromFullText(text) {
  const found = [];
  const re = /[\u4e00-\u9fff]{1,6}/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const asset = matchAsset(m[0]);
    if (asset) found.push(asset);
  }
  const unique = [];
  const seen = new Set();
  for (const a of found) {
    if (!seen.has(a.id)) {
      seen.add(a.id);
      unique.push(a);
    }
  }
  return {
    player: unique[0] ?? null,
    score: unique[1] ?? null,
    obstacle: unique[2] ?? null,
  };
}

/** @param {string} s */
function cleanPhrase(s) {
  return s
    .replace(/^(一个|一只|一条|一颗|我要|我想|让)/, '')
    .replace(/(游戏|大冒险|冒险|记)$/g, '')
    .trim();
}

/**
 * @param {string} phrase
 * @param {import('../assets/AssetPack.js').AssetEntry} asset
 */
function normalizeDisplayName(phrase, asset) {
  if (!phrase || phrase.length < 2) return asset.label;
  if (phrase.includes(asset.label)) return phrase;
  return phrase.length <= 8 ? phrase : asset.label;
}

/**
 * @param {{ player: string, scoreItem: string, obstacle: string }} parsed
 */
export function buildAdventureTitle(parsed) {
  const core = `${parsed.player}接${parsed.scoreItem}`;
  return `${core}冒险记`;
}
