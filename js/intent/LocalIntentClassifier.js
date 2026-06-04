import { normalizeIntent } from './IntentSchema.js';
import { parseChildSpeech } from './SemanticParser.js';

/**
 * 离线意图分类 — 动词优先 + A动词B 槽位（与 SemanticParser 一致）
 */
export class LocalIntentClassifier {
  /**
   * @param {string} childSpeech
   */
  classify(childSpeech) {
    const parsed = parseChildSpeech(childSpeech);
    return normalizeIntent(parsed);
  }
}
