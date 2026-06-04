/** @typedef {'CATCH' | 'RUN' | 'SHOOT' | 'CLICK'} GameTemplateId */

/** @typedef {{ player: string, target: string, enemy: string, background: string }} TemplateDefaults */

/** @type {Record<GameTemplateId, { label: string, defaults: TemplateDefaults, hint: string, keywords: string[] }>} */
export const TEMPLATE_META = {
  CATCH: {
    label: '接金币',
    defaults: { player: '小熊', target: '苹果', enemy: '炸弹', background: '蓝天草地' },
    hint: '← → 或鼠标移动篮子 · 接住得分物，躲开障碍！',
    keywords: ['接住', '掉落', '收集', '捡起', '接', '篮', '捡'],
  },
  RUN: {
    label: '跑酷冲刺',
    defaults: { player: '小车', target: '金币', enemy: '路障', background: '公路' },
    hint: '空格 / 点击跳跃 · 收集金币，躲开路障！',
    keywords: ['跑', '飞', '赛车', '躲避', '冲刺', '跑酷', '开车', '开汽车', '汽车', '跳'],
  },
  SHOOT: {
    label: '保卫射击',
    defaults: { player: '炮台', target: '子弹', enemy: '怪兽', background: '城堡' },
    hint: '← → 移动炮台 · 空格 / 点击发射，消灭敌人！',
    keywords: ['打', '开枪', '保卫', '射击', '魔法消灭', '炮', '激光', '消灭'],
  },
  CLICK: {
    label: '点点喂养',
    defaults: { player: '小猫', target: '小鱼', enemy: '爱心', background: '温馨房间' },
    hint: '点击飞来的小鱼喂养宠物 · 别点到坏东西哦！',
    keywords: ['喂', '点碎', '消除', '养宠物', '点', '喂养', '宠物'],
  },
};

/** @type {GameTemplateId[]} */
export const TEMPLATE_IDS = ['CATCH', 'RUN', 'SHOOT', 'CLICK'];
