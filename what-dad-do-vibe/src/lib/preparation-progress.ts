import type { PresetItem, UserPreparation } from './supabase';

/**
 * 统计当前可见物品中尚未准备完成的数量。
 *
 * 入参 items 应已排除 not_needed；这里按 item_id 与 prepared 状态交叉匹配，
 * 保证首页入口 badge 与展开后卡片上的完成状态保持一致。
 * 无准备记录或状态为 not_prepared 都视为未完成。
 */
export function countUnpreparedItems(
  items: readonly PresetItem[],
  preparations: readonly UserPreparation[],
): number {
  const preparedIds = new Set(
    preparations.filter(p => p.status === 'prepared').map(p => p.item_id),
  );
  return items.reduce((count, item) => count + (preparedIds.has(item.id) ? 0 : 1), 0);
}
