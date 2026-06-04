import { TEMPLATE_META, TEMPLATE_IDS } from '../config/templates.js';
import { matchAsset, scanTextForAssets } from '../assets/AssetPack.js';

/** @typedef {'CATCH' | 'RUN' | 'SHOOT' | 'CLICK'} GameTemplateId */

const VEHICLE_IDS = new Set(['car']);

const VERB_DETECTORS = [
  { template: 'SHOOT', test: (t) => /打|射击|开枪|消灭|击败|干掉|击中/.test(t) },
  {
    template: 'RUN',
    test: (t) =>
      /跑|飞|跳|冲|躲|避|赛车|跑酷|驾驶|骑/.test(t) ||
      /开.{0,2}(?:汽车|车|赛车|摩托|飞机)/.test(t) ||
      /(?:汽车|赛车|小车|车子)(?:开|跑)/.test(t),
  },
  { template: 'CATCH', test: (t) => /接|捡|收集|接住|捡起|掉落|篮/.test(t) || /吃(?!鱼)/.test(t) },
  { template: 'CLICK', test: (t) => /喂|养|点碎|点击|点一下|消除/.test(t) || /养宠物/.test(t) },
];

/**
 * @param {string} text
 * @returns {GameTemplateId}
 */
export function detectTemplate(text) {
  const t = text.trim();
  for (const { template, test } of VERB_DETECTORS) {
    if (test(t)) return /** @type {GameTemplateId} */ (template);
  }
  return scoreTemplateByKeywords(t);
}

/** @param {string} text */
function scoreTemplateByKeywords(text) {
  let best = 'CATCH';
  let bestScore = -1;
  for (const id of TEMPLATE_IDS) {
    let s = 0;
    for (const kw of TEMPLATE_META[id].keywords) {
      if (text.includes(kw)) s += kw.length;
    }
    if (s > bestScore) {
      bestScore = s;
      best = id;
    }
  }
  return /** @type {GameTemplateId} */ (best);
}

/** @param {string} phrase */
function cleanRolePhrase(phrase) {
  return (phrase || '')
    .replace(/^(我|你要|让|请)+/, '')
    .replace(/[的了吗啊呀！。，,!？?]/g, '')
    .trim();
}

/**
 * @param {GameTemplateId} template
 * @param {'player'|'target'|'enemy'|'background'} field
 * @param {string} value
 */
function isDefaultSlot(template, field, value) {
  return TEMPLATE_META[template].defaults[field] === value;
}

/**
 * @param {string} text
 * @param {GameTemplateId} template
 */
export function parseSlots(text, template) {
  const t = text.trim();
  const meta = TEMPLATE_META[template];
  const scanned = scanTextForAssets(t);

  const slots = {
    player: meta.defaults.player,
    target: meta.defaults.target,
    enemy: meta.defaults.enemy,
    background: meta.defaults.background,
  };

  const shoot = t.match(/(.{1,10}?)打(.{1,12})/);
  const catchP = t.match(/(.{1,10}?)(?:接|收集|捡|捡起|接住)(.{1,12})/);
  const catchEat = t.match(/(.{1,10}?)吃(?!鱼)(.{1,10})/);
  const runOpen = t.match(/(.{1,10}?)开(.{1,10})/);
  const runMove = t.match(/(.{1,10}?)(?:跑|飞|跳|冲|躲|驾驶|骑)/);
  const feedEat = t.match(/(?:喂|养)(.{1,8}?)吃(.{1,10})/);
  const feedSimple = t.match(/(?:喂|养)(.{1,10})/);
  const feedWho = t.match(/(.{1,8}?)(?:喂|养)/);
  const dodge = t.match(/(?:躲|避|躲开|躲避|避开)(.{1,10})/);

  switch (template) {
    case 'SHOOT':
      if (shoot) {
        slots.player = cleanRolePhrase(shoot[1]) || slots.player;
        slots.enemy = cleanRolePhrase(shoot[2]) || slots.enemy;
      }
      break;
    case 'CATCH':
      if (catchP) {
        slots.player = cleanRolePhrase(catchP[1]) || slots.player;
        slots.target = cleanRolePhrase(catchP[2]) || slots.target;
      } else if (catchEat) {
        slots.player = cleanRolePhrase(catchEat[1]) || slots.player;
        slots.target = cleanRolePhrase(catchEat[2]) || slots.target;
      }
      if (dodge) slots.enemy = cleanRolePhrase(dodge[1]) || slots.enemy;
      break;
    case 'RUN':
      if (runOpen) slots.player = cleanRolePhrase(runOpen[1]) || slots.player;
      else if (runMove) slots.player = cleanRolePhrase(runMove[1]) || slots.player;
      assignRunFromScanned(scanned, slots);
      break;
    case 'CLICK':
      if (feedEat) {
        slots.player = cleanRolePhrase(feedEat[1]) || slots.player;
        slots.target = cleanRolePhrase(feedEat[2]) || slots.target;
      } else if (feedSimple) {
        slots.player = cleanRolePhrase(feedSimple[1]) || slots.player;
      } else if (feedWho) slots.player = cleanRolePhrase(feedWho[1]) || slots.player;
      break;
    default:
      break;
  }

  mergeScannedIntoSlots(scanned, template, slots);

  const bg = t.match(/(?:在|去|到)(.{1,10}?)(?:里|中|上|玩|打|开)/);
  if (bg) slots.background = cleanRolePhrase(bg[1]) || slots.background;

  return slots;
}

/**
 * @param {ReturnType<typeof scanTextForAssets>} scanned
 * @param {{ player: string, target: string, enemy: string, background: string }} slots
 */
function assignRunFromScanned(scanned, slots) {
  let character = null;
  let vehicle = null;
  for (const { entry } of scanned) {
    if (VEHICLE_IDS.has(entry.id)) vehicle = entry.label;
    else if (!character) character = entry.label;
  }
  if (character) slots.player = character;
  else if (vehicle) slots.player = vehicle;
}

/**
 * @param {ReturnType<typeof scanTextForAssets>} scanned
 * @param {GameTemplateId} template
 * @param {{ player: string, target: string, enemy: string, background: string }} slots
 */
function mergeScannedIntoSlots(scanned, template, slots) {
  if (scanned.length === 0) return;
  const first = scanned[0].entry;
  const second = scanned[1]?.entry;
  const third = scanned[2]?.entry;

  if (template === 'SHOOT') {
    if (isDefaultSlot(template, 'player', slots.player) && !matchAsset(slots.player) && first) {
      slots.player = first.label;
    }
    if (isDefaultSlot(template, 'enemy', slots.enemy) && second) slots.enemy = second.label;
    else if (second && !matchAsset(slots.enemy)) slots.enemy = second.label;
  } else if (template === 'CATCH') {
    if (isDefaultSlot(template, 'player', slots.player) && !matchAsset(slots.player) && first) {
      slots.player = first.label;
    }
    if (isDefaultSlot(template, 'target', slots.target) && !matchAsset(slots.target) && second) {
      slots.target = second.label;
    }
    if (third && isDefaultSlot(template, 'enemy', slots.enemy)) slots.enemy = third.label;
  } else if (template === 'RUN') {
    assignRunFromScanned(scanned, slots);
  } else if (template === 'CLICK') {
    if (isDefaultSlot(template, 'player', slots.player) && !matchAsset(slots.player) && first) {
      slots.player = first.label;
    }
    if (isDefaultSlot(template, 'target', slots.target) && !matchAsset(slots.target) && second) {
      slots.target = second.label;
    }
  }
}

/**
 * @param {{ player: string, target: string, enemy: string }} slots
 * @param {GameTemplateId} template
 */
export function buildGameTitleFromSlots(slots, template) {
  if (template === 'SHOOT') return `${slots.player}打${slots.enemy}大作战`;
  if (template === 'CATCH') return `${slots.player}接${slots.target}大冒险`;
  if (template === 'RUN') return `${slots.player}冲冲冒险记`;
  return `喂${slots.player}吃${slots.target}`;
}

/**
 * @param {string} childSpeech
 */
export function parseChildSpeech(childSpeech) {
  const text = childSpeech.trim();
  const template = detectTemplate(text);
  const slots = parseSlots(text, template);
  return {
    template,
    ...slots,
    gameTitle: buildGameTitleFromSlots(slots, template),
  };
}
