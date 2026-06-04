import { TEMPLATE_IDS } from '../config/templates.js';

/**
 * @typedef {Object} GameIntent
 * @property {'CATCH'|'RUN'|'SHOOT'|'CLICK'} template
 * @property {string} gameTitle
 * @property {string} player
 * @property {string} target
 * @property {string} enemy
 * @property {string} background
 */

/**
 * @param {string} raw
 * @returns {GameIntent}
 */
export function parseIntentJson(raw) {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '');
  const data = JSON.parse(cleaned);
  return normalizeIntent(data);
}

/**
 * @param {unknown} data
 * @returns {GameIntent}
 */
export function normalizeIntent(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('意图 JSON 无效');
  }
  const o = /** @type {Record<string, unknown>} */ (data);
  const template = String(o.template || 'CATCH').toUpperCase();
  if (!TEMPLATE_IDS.includes(/** @type {import('../config/templates.js').GameTemplateId} */ (template))) {
    throw new Error(`未知模板: ${template}`);
  }
  return {
    template: /** @type {GameIntent['template']} */ (template),
    gameTitle: clipStr(o.gameTitle, '我的奇妙冒险'),
    player: clipStr(o.player, '主角'),
    target: clipStr(o.target, '宝藏'),
    enemy: clipStr(o.enemy, '坏蛋'),
    background: clipStr(o.background, '奇妙世界'),
  };
}

/** @param {unknown} v @param {string} fallback */
function clipStr(v, fallback) {
  const s = String(v ?? '').trim();
  return s.length ? s.slice(0, 24) : fallback;
}
