import { matchAsset, getAssetById, TEMPLATE_ASSET_IDS } from './AssetPack.js';
import { TEMPLATE_META } from '../config/templates.js';

/**
 * @typedef {Object} GameSkin
 * @property {import('../intent/IntentSchema.js').GameIntent['template']} template
 * @property {string} gameTitle
 * @property {string} backgroundKeyword
 * @property {import('./AssetPack.js').AssetEntry} player
 * @property {import('./AssetPack.js').AssetEntry} target
 * @property {import('./AssetPack.js').AssetEntry} enemy
 * @property {{ top: string, mid: string, bottom: string }} background
 */

const BG_PRESETS = {
  grass: { top: '#87CEEB', mid: '#B8E8FC', bottom: '#90EE90' },
  road: { top: '#74C0FC', mid: '#A5D8FF', bottom: '#495057' },
  castle: { top: '#5C4D7D', mid: '#9B5DE5', bottom: '#3D405B' },
  room: { top: '#FFE5EC', mid: '#FFC8DD', bottom: '#FFB3C6' },
  space: { top: '#0D1B2A', mid: '#1B263B', bottom: '#415A77' },
  default: { top: '#B8E8FC', mid: '#DFF6FF', bottom: '#FFF5E4' },
};

/**
 * @param {import('../intent/IntentSchema.js').GameIntent} intent
 * @param {import('./ImageLoader.js').ImageLoader} imageLoader
 */
export async function buildGameSkin(intent, imageLoader) {
  const ids = TEMPLATE_ASSET_IDS[intent.template];
  const meta = TEMPLATE_META[intent.template];

  const player = resolveAsset(intent.player, ids.player, meta.defaults.player);
  const target = resolveAsset(intent.target, ids.target, meta.defaults.target);
  const enemy = resolveAsset(intent.enemy, ids.enemy, meta.defaults.enemy);
  const background = resolveBackground(intent.background, ids.background, meta.defaults.background);

  await Promise.all([
    imageLoader.loadForAsset(player, 'player'),
    imageLoader.loadForAsset(target, 'target'),
    imageLoader.loadForAsset(enemy, 'enemy'),
  ]);

  return {
    template: intent.template,
    gameTitle: intent.gameTitle,
    backgroundKeyword: intent.background,
    player,
    target,
    enemy,
    background,
  };
}

/**
 * @param {string} keyword
 * @param {string} fallbackId
 * @param {string} defaultLabel
 */
function resolveAsset(keyword, fallbackId, defaultLabel) {
  return matchAsset(keyword) || matchAsset(defaultLabel) || getAssetById(fallbackId) || getAssetById('star');
}

/**
 * @param {string} keyword
 * @param {string} fallbackId
 * @param {string} defaultLabel
 */
function resolveBackground(keyword, fallbackId, defaultLabel) {
  const entry = matchAsset(keyword) || matchAsset(defaultLabel) || getAssetById(fallbackId);
  const id = entry?.id ?? 'default';
  return BG_PRESETS[id] ?? BG_PRESETS.default;
}
