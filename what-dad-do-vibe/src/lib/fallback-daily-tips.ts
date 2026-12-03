import type { PregnancyStage } from './stages';

/**
 * 每日贴士的本地兜底数据。
 *
 * 数据库是贴士的唯一内容源；当请求失败或返回空列表时，使用这里每个阶段
 * 少量简短的贴士，避免首页出现「正在为你准备今日贴士...」的空白占位。
 * 有意保持精简，不重复原先 40 条大常量。
 */
const FALLBACK_TIPS: Record<PregnancyStage, readonly string[]> = {
  preconception: [
    '备孕期补充叶酸和锌，有助于优生优育。',
    '戒烟戒酒、规律作息，为宝宝打好基础。',
    '和准妈妈一起做孕前体检，了解双方身体状况。',
  ],
  first: [
    '孕早期注意休息，陪准妈妈清淡饮食、少食多餐。',
    '多给准妈妈拥抱和安慰，她可能情绪波动。',
    '陪准妈妈记录怀孕日记，留下美好回忆。',
  ],
  second: [
    '孕中期多和宝宝说话，开始语言胎教。',
    '陪准妈妈数胎动，了解宝宝健康状况。',
    '为准妈妈准备孕妇枕，改善睡眠质量。',
  ],
  third: [
    '准备好待产包，规划去医院的路线和时间。',
    '了解见红、破水、规律宫缩等分娩信号。',
    '和准妈妈讨论分娩计划，尊重她的意愿。',
  ],
  postpartum: [
    '喂奶后记得拍嗝，竖抱 10-15 分钟。',
    '让妈妈多休息，主动承担更多护理工作。',
    '每天给宝宝做抚触，促进发育、增进感情。',
  ],
};

/** 按阶段与当天序号取一条兜底贴士。阶段未知时回退到备孕期文案。 */
export function getFallbackDailyTip(stage: string, dayOfYear: number): string {
  const tips = FALLBACK_TIPS[stage as PregnancyStage] ?? FALLBACK_TIPS.preconception;
  return tips[((dayOfYear % tips.length) + tips.length) % tips.length];
}
