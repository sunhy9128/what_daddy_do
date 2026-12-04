import type { PresetItem, UserPreparation } from './supabase';

/**
 * 按未完成优先排列物品，供首页牌堆使用。
 *
 * prepared 视为已完成，其余状态（含无准备记录）排在上方；
 * 同组内保持传入顺序，不修改原数组。
 */
export function orderItemsByUnpreparedFirst(
  items: readonly PresetItem[],
  preparations: readonly UserPreparation[],
): PresetItem[] {
  const preparedIds = new Set(
    preparations.filter(p => p.status === 'prepared').map(p => p.item_id),
  );
  const unprepared: PresetItem[] = [];
  const prepared: PresetItem[] = [];
  for (const item of items) {
    if (preparedIds.has(item.id)) prepared.push(item);
    else unprepared.push(item);
  }
  return [...unprepared, ...prepared];
}
