import { TEMPLATE_META, TEMPLATE_IDS } from '../config/templates.js';
import { normalizeIntent } from './IntentSchema.js';
import { resolveRolesFromPrompt } from '../assets/PromptSkinResolver.js';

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
    const draft = {
      template,
      gameTitle: '',
      player: meta.defaults.player,
      target: meta.defaults.target,
      enemy: meta.defaults.enemy,
      background: meta.defaults.background,
    };
    const roles = resolveRolesFromPrompt(text, draft);

    const shootHit = text.match(/(.{1,8}?)打(.{1,10})/);
    const title = shootHit
      ? `${roles.player.label}打${roles.enemy.label}大作战`
      : buildTitle(roles, template);

    return normalizeIntent({
      template,
      gameTitle: title,
      player: roles.player.label,
      target: roles.target.label,
      enemy: roles.enemy.label,
      background: meta.defaults.background,
    });
  }
}

/**
 * @param {{ player: {label:string}, enemy: {label:string} }} roles
 * @param {string} template
 */
function buildTitle(roles, template) {
  if (template === 'SHOOT') return `${roles.player.label}大战${roles.enemy.label}`;
  if (template === 'CATCH') return `${roles.player.label}接${roles.target?.label || '宝贝'}大冒险`;
  if (template === 'RUN') return `${roles.player.label}冲冲记`;
  return `${roles.player.label}的欢乐时光`;
}
