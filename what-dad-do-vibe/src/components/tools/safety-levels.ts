// 用药安全查询共享常量：两个用药工具（孕期 / 婴儿）共用

export type SafetyLevel = 'safe' | 'caution' | 'forbidden';

// 安全等级中文标签
export const LEVEL_LABELS: Record<SafetyLevel, string> = {
  safe: '安全',
  caution: '慎用',
  forbidden: '禁用',
};

// 浅色主题徽标颜色
export const LEVEL_COLORS: Record<SafetyLevel, string> = {
  safe: '#6B7B57',
  caution: '#A98B4F',
  forbidden: '#AE5D4C',
};

// 深色主题徽标颜色
export const DARK_LEVEL_COLORS: Record<SafetyLevel, string> = {
  safe: '#8FA375',
  caution: '#C2A96B',
  forbidden: '#C97F6C',
};

// 一条用药记录的公共字段：两个数据集都满足此结构
export interface SafetyEntry {
  id: string;
  name: string;
  brandNames?: string[];
  category: string;
  note: string;
}

// 筛选按钮的配置：孕期工具传阶段键，婴儿工具传月龄段键
export interface FilterPeriod {
  key: string;
  label: string;
}

// 查询维度配置：由各工具注入，共享 hook 只关心键与标签
export interface SafetyQueryConfig<T extends SafetyEntry> {
  // 全量数据
  data: T[];
  // 筛选按钮展示的各时段
  periods: readonly FilterPeriod[];
  // 取某条记录在某时段的安全等级
  getLevel: (entry: T, periodKey: string) => SafetyLevel;
  // 当前用户所处时段键（可能为空，例如未填出生日期）
  currentPeriodKey: string;
  // 当前时段的中文标签（用于筛选按钮文案）
  currentPeriodLabel: string;
}
