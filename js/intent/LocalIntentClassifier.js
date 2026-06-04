import { TEMPLATE_META, TEMPLATE_IDS } from '../config/templates.js';
import { normalizeIntent } from './IntentSchema.js';
import { matchAsset, TEMPLATE_ASSET_IDS, getAssetById } from '../assets/AssetPack.js';

/**
 * 离线关键词打分 — API 不可用时的兜底
 */
export class LocalIntentClassifier {
  /**
   * @param {string} childSpeech
   */
  classify(childSpeech) {
    const text = childSpeech.trim();
    const scores = /** @type {Record<string, number>} */ ({});
    for (const id of TEMPLATE_IDS) {
      scores[id] = 0;
      for (const kw of TEMPLATE_META[id].keywords) {
        if (text.includes(kw)) scores[id] += kw.length;
      }
    }
    let template = 'CATCH';
    let best = -1;
    for (const id of TEMPLATE_IDS) {
      if (scores[id] > best) {
        best = scores[id];
        template = id;
      }
    }
    if (best <= 0) template = 'CATCH';

    const meta = TEMPLATE_META[/** @type {keyof typeof TEMPLATE_META} */ (template)];
    const extracted = extractEntities(text, meta.defaults, /** @type {keyof typeof TEMPLATE_ASSET_IDS} */ (template));

    return normalizeIntent({
      template,
      gameTitle: buildTitle(extracted, template),
      player: extracted.player,
      target: extracted.target,
      enemy: extracted.enemy,
      background: extracted.background,
    });
  }
}

/**
 * @param {string} text
 * @param {import('../config/templates.js').TemplateDefaults} defaults
 */
/**
 * @param {string} text
 * @param {import('../config/templates.js').TemplateDefaults} defaults
 * @param {keyof typeof TEMPLATE_ASSET_IDS} templateId
 */
function extractEntities(text, defaults, templateId) {
  const ids = TEMPLATE_ASSET_IDS[templateId];
  const player = matchAsset(text)?.label || pickKeyword(text, defaults.player) || defaults.player;
  const target =
    matchAsset(text.replace(player, ''))?.label || pickKeywordTarget(text) || defaults.target;
  const enemy = pickEnemy(text) || defaults.enemy;
  const bg = matchAsset(pickBackground(text) || text)?.label || pickBackground(text) || defaults.background;
  const fb = (id) => getAssetById(id)?.label;
  return {
    player: player || fb(ids.player) || defaults.player,
    target: target || fb(ids.target) || defaults.target,
    enemy: enemy || fb(ids.enemy) || defaults.enemy,
    background: bg,
  };
}

/** @param {string} text @param {string} fallback */
function pickKeyword(text, fallback) {
  const m = text.match(/(?:主角|英雄|我是|当)(.{1,8}?)(?:[，,]|$)/);
  if (m) return m[1].replace(/[的了]/g, '').trim() || fallback;
  return fallback;
}

/** @param {string} text */
function pickBackground(text) {
  const m = text.match(/(?:在|去|背景|世界)(.{1,10}?)(?:里|中|上|玩|游戏)/);
  return m ? m[1].trim() : null;
}

/** @param {string} text */
function pickKeywordTarget(text) {
  const m = text.match(/(?:接|吃|收集|捡|打)(.{1,8}?)(?:[，,]|$|躲|避)/);
  return m ? m[1].trim() : null;
}

/** @param {string} text */
function pickEnemy(text) {
  const m = text.match(/(?:躲|避|躲开|躲避|避开|消灭|打)(.{1,10}?)(?:[，,。！]|$)/);
  if (m) {
    const a = matchAsset(m[1]);
    if (a) return a.label;
    return m[1].trim();
  }
  return null;
}

/**
 * @param {{ player: string, target: string }} ex
 * @param {string} template
 */
function buildTitle(ex, template) {
  const verbs = { CATCH: '接', RUN: '冲冲', SHOOT: '保卫', CLICK: '喂养' };
  const v = verbs[/** @type {keyof typeof verbs} */ (template)] || '冒险';
  if (template === 'CATCH') return `${ex.player}${v}${ex.target}大冒险`;
  if (template === 'RUN') return `${ex.player}${v}记`;
  if (template === 'SHOOT') return `${ex.player}大战${ex.enemy}`;
  return `${ex.player}的${v}时光`;
}
