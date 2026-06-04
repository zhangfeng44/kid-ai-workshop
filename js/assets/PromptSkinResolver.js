import {
  matchAsset,
  getAssetById,
  scanTextForAssets,
  createDynamicAsset,
  TEMPLATE_ASSET_IDS,
} from './AssetPack.js';

/**
 * 从孩子原文 + 意图 JSON 解析 player / target / enemy，优先原文匹配
 * @param {string} rawPrompt
 * @param {import('../intent/IntentSchema.js').GameIntent} intent
 */
export function resolveRolesFromPrompt(rawPrompt, intent) {
  const text = (rawPrompt || '').trim();
  const template = intent.template;
  const ids = TEMPLATE_ASSET_IDS[template];
  const scanned = scanTextForAssets(text);

  let playerKw = intent.player;
  let targetKw = intent.target;
  let enemyKw = intent.enemy;

  const shootHit = text.match(/(.{1,8}?)打(.{1,10})/);
  const catchHit = text.match(/(.{1,8}?)(?:接|收集|吃|捡)(.{1,10})/);
  const feedHit = text.match(/(?:喂|养)(.{1,8})/);
  const runHit = text.match(/(.{1,8}?)(?:跑|开|驾驶)/);

  if (template === 'SHOOT' && shootHit) {
    playerKw = shootHit[1].replace(/^(小|大|让|我)/, '').trim() || playerKw;
    enemyKw = shootHit[2].replace(/[！。，,!？?]/g, '').trim() || enemyKw;
    if (!matchAsset(targetKw) || targetKw === '子弹' || targetKw === '炮弹') {
      targetKw = intent.target;
    }
  } else if (template === 'CATCH' && catchHit) {
    playerKw = catchHit[1].replace(/^(小|大|让|我)/, '').trim() || playerKw;
    targetKw = catchHit[2].replace(/[，,].*/, '').trim() || targetKw;
    const dodge = text.match(/(?:躲|避|躲开|躲避)(.{1,10})/);
    if (dodge) enemyKw = dodge[1].trim();
  } else if (template === 'CLICK' && feedHit) {
    playerKw = text.match(/(.{1,6}?)(?:喂|养)/)?.[1]?.replace(/^(小|大)/, '')?.trim() || playerKw;
    targetKw = feedHit[1].trim() || targetKw;
  } else if (template === 'RUN' && runHit) {
    playerKw = runHit[1].replace(/^(小|大)/, '').trim() || playerKw;
  }

  if (scanned.length >= 1 && !matchAsset(playerKw)) {
    playerKw = scanned[0].entry.label;
  }
  if (scanned.length >= 2) {
    const second = scanned[1].entry;
    if (template === 'SHOOT') {
      enemyKw = second.label;
      if (scanned.length >= 3) targetKw = scanned[2].entry.label;
    } else if (template === 'CATCH') {
      targetKw = second.label;
      if (scanned.length >= 3) enemyKw = scanned[2].entry.label;
    } else if (template === 'RUN') {
      targetKw = second.label;
      if (scanned.length >= 3) enemyKw = scanned[2].entry.label;
    } else {
      targetKw = second.label;
      if (scanned.length >= 3) enemyKw = scanned[2].entry.label;
    }
  }

  if (template === 'SHOOT' && shootHit) {
    const a = matchAsset(shootHit[1]);
    const b = matchAsset(shootHit[2]);
    if (a) playerKw = a.label;
    if (b) enemyKw = b.label;
  }

  return {
    player: resolveEntry(playerKw, ids.player),
    target: resolveEntry(targetKw, ids.target),
    enemy: resolveEntry(enemyKw, ids.enemy),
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
