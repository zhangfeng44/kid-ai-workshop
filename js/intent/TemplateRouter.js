import { TEMPLATE_META } from '../config/templates.js';

/**
 * 模板路由：补全缺失字段、提供 UI 元数据
 */
export class TemplateRouter {
  /**
   * @param {import('./IntentSchema.js').GameIntent} intent
   * @returns {import('./IntentSchema.js').GameIntent}
   */
  enrich(intent) {
    const meta = TEMPLATE_META[intent.template];
    const d = meta.defaults;
    return {
      ...intent,
      player: intent.player || d.player,
      target: intent.target || d.target,
      enemy: intent.enemy || d.enemy,
      background: intent.background || d.background,
      gameTitle: intent.gameTitle || `${d.player}的${meta.label}`,
    };
  }

  /**
   * @param {import('./IntentSchema.js').GameIntent} intent
   */
  getHint(intent) {
    return TEMPLATE_META[intent.template].hint;
  }

  /**
   * @param {import('./IntentSchema.js').GameIntent} intent
   */
  getLabel(intent) {
    return TEMPLATE_META[intent.template].label;
  }
}
