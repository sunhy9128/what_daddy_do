// 孕期阶段工具 — 统一的类型、标签、映射和计算
// 本文件是阶段/年龄计算的唯一真源；所有调用点必须通过这里的函数计算，不得自行推算。

export type PregnancyStage = 'preconception' | 'first' | 'second' | 'third' | 'postpartum';
export const STAGE_LABELS: Record<PregnancyStage, string> = {
  preconception: '备孕',
  first: '孕早期',
  second: '孕中期',
  third: '孕晚期',
  postpartum: '产后',
};

export const STAGES = [
  { key: 'preconception' as const, label: '备孕', weeks: '0周' },
  { key: 'first' as const, label: '孕早期', weeks: '1-12周' },
  { key: 'second' as const, label: '孕中期', weeks: '13-27周' },
  { key: 'third' as const, label: '孕晚期', weeks: '28-40周' },
  { key: 'postpartum' as const, label: '产后', weeks: '41周+' },
];

const MS_PER_DAY = 1000 * 60 * 60 * 24;
const PREGNANCY_DAYS = 280;

/**
 * 计算宝宝出生后的年龄显示文本
 *
 * - 只以 birthDate 为出生日期；birthDate 未持久化前返回空字符串（不展示错误年龄）
 * - 历史数据中 birth_date 可能为 null，此时不再用 dueDate 冒充出生日期
 * - 未出生（出生日期在未来）返回空字符串
 * - < 1 岁：x周；1 ~ 3 岁：x年x周；>= 3 岁：x岁
 *
 * @param dueDate 预产期（保留参数以兼容调用方签名；不参与年龄计算）
 * @param birthDate 实际出生日期
 * @param now 参考时间，默认当前时间；传入固定值便于跨天重算与测试
 */
export function calculateBirthAge(
  dueDate: string,
  birthDate?: string | null,
  now: Date = new Date(),
): string {
  // 没有 birthDate 时不能显示年龄：预产期不等于出生日期，误用会显示错误周龄
  if (!birthDate) return '';
  const birth = new Date(birthDate);
  if (Number.isNaN(birth.getTime())) return '';
  const msSinceBirth = now.getTime() - birth.getTime();
  if (msSinceBirth <= 0) return ''; // 还未出生

  const totalDays = Math.floor(msSinceBirth / MS_PER_DAY);
  const years = Math.floor(totalDays / 365.25);
  const remainingDays = Math.round(totalDays - years * 365.25);
  const weeks = Math.floor(remainingDays / 7);

  if (years >= 3) {
    return `${years}岁`;
  }
  if (years > 0) {
    return `${years}年${weeks}周`;
  }
  if (weeks > 0) {
    return `${weeks}周`;
  }
  return `${totalDays}天`;
}

/**
 * 根据预产期计算当前孕期阶段
 *
 * @param dueDate 预产期（不是“今天”；不得把当前日期当参数传入）
 * @param now 参考时间，默认当前时间；跨天重算时由调用方显式传入
 */
export function calculateStageFromDueDate(
  dueDate?: string | null,
  now: Date = new Date(),
): {
  stage: PregnancyStage;
  weeksPregnant: number;
  stageLabel: string;
} {
  // dueDate 缺失时返回 'preconception' 默认值,避免 NaN 误判为 'third'
  if (!dueDate) {
    return { stage: 'preconception', weeksPregnant: 0, stageLabel: STAGE_LABELS.preconception };
  }
  const due = new Date(dueDate);
  if (Number.isNaN(due.getTime())) {
    return { stage: 'preconception', weeksPregnant: 0, stageLabel: STAGE_LABELS.preconception };
  }
  const diffMs = due.getTime() - now.getTime();
  const daysLeft = Math.ceil(diffMs / MS_PER_DAY);
  // 孕周 = (280 - 剩余天数) / 7
  const weeksPregnant = Math.max(0, Math.floor((PREGNANCY_DAYS - daysLeft) / 7));

  let stage: PregnancyStage;
  if (daysLeft > PREGNANCY_DAYS) {
    stage = 'preconception';
  } else if (daysLeft <= 0) {
    stage = 'postpartum';
  } else if (weeksPregnant <= 12) {
    stage = 'first';
  } else if (weeksPregnant <= 27) {
    stage = 'second';
  } else {
    stage = 'third';
  }

  return { stage, weeksPregnant, stageLabel: STAGE_LABELS[stage] };
}

/**
 *  babies 的完整派生状态（阶段 / 孕周 / 年龄文案）——所有 UI 与 Context 统一从这里取。
 *
 *  注意：只有 stage === 'postpartum' 且 birthDate 已持久化时才会得到年龄文案；
 *  否则 birthAgeLabel 为空字符串，避免展示错误年龄。
 */
export function calculateBabyStatus(
  dueDate?: string | null,
  birthDate?: string | null,
  now: Date = new Date(),
): {
  stage: PregnancyStage;
  weeksPregnant: number;
  stageLabel: string;
  birthAgeLabel: string;
} {
  const calc = calculateStageFromDueDate(dueDate, now);
  const birthAgeLabel = calc.stage === 'postpartum'
    ? calculateBirthAge(dueDate ?? '', birthDate, now)
    : '';
  return { ...calc, birthAgeLabel };
}
