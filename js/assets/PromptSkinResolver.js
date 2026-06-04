import {
  matchAsset,
  getAssetById,
  scanTextForAssets,
  createDynamicAsset,
  TEMPLATE_ASSET_IDS,
} from './AssetPack.js';
import { parseSlots } from '../intent/SemanticParser.js';

/**
 * 从孩子原文解析素材（与 SemanticParser 槽位一致）
 * @param {string} rawPrompt
 * @param {import('../intent/IntentSchema.js').GameIntent} intent
 */
export function resolveRolesFromPrompt(rawPrompt, intent) {
  const text = (rawPrompt || '').trim();
  const template = intent.template;
  const ids = TEMPLATE_ASSET_IDS[template];
  const slots = parseSlots(text, template);
  const scanned = scanTextForAssets(text);

  return {
    player: resolveEntry(slots.player, ids.player),
    target: resolveEntry(slots.target, ids.target),
    enemy: resolveEntry(slots.enemy, ids.enemy),
    matchedLabels: scanned.map((s) => s.entry.label),
  };
}

/**
 * @param {string} keyword
 * @param {string} fallbackId
 */
function resolveEntry(keyword, fallbackId) {
  return (
    matchAsset(keyword) ||
    createDynamicAsset(keyword) ||
    getAssetById(fallbackId) ||
    getAssetById('star')
  );
}
