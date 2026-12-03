export function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function getTodayStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const CATEGORY_LABELS: Record<string, string> = {
  measurement: '体格测量',
  physical_exam: '体格检查',
  development: '发育评估',
  lab_test: '实验室检查',
  screening: '专项筛查',
  vaccination_check: '疫苗接种',
  guidance: '指导',
  oral_health: '口腔保健',
};
