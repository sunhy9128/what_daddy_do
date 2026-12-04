/**
 * 首页物品准备进度统计测试
 *
 * 口径：只看当前可见物品；prepared 视为已完成，not_needed 不在分母中，
 * 其余状态（含未准备记录）计入未完成数。
 */
import type { PresetItem, UserPreparation } from '../supabase';
import { countUnpreparedItems } from '../preparation-progress';

const ITEMS: PresetItem[] = [
  {
    id: 'item-1', name: '奶瓶', description: null, category: '喂养', period: 'first',
    quantity_suggestion: null, preparation_timing: null, essential_level: 'essential',
    sort_order: 1, recommendation_type: null, source: null, created_at: '',
  },
  {
    id: 'item-2', name: '睡袋', description: null, category: '睡眠', period: 'first',
    quantity_suggestion: null, preparation_timing: null, essential_level: 'recommended',
    sort_order: 2, recommendation_type: null, source: null, created_at: '',
  },
];

function prep(itemId: string, status: UserPreparation['status']): UserPreparation {
  return {
    id: `prep-${itemId}`,
    user_id: 'user-1',
    baby_id: 'baby-1',
    item_id: itemId,
    status,
    prepared_at: null,
    notes: null,
    created_at: '',
    updated_at: '',
  };
}

describe('countUnpreparedItems', () => {
  it('prepared 的可见物品不计入未完成数', () => {
    expect(countUnpreparedItems(ITEMS, [prep('item-1', 'prepared')])).toBe(1);
  });

  it('not_prepared 计入未完成数', () => {
    expect(countUnpreparedItems(ITEMS, [prep('item-1', 'not_prepared')])).toBe(2);
  });

  it('已被标记 not_needed 的物品不计入分母', () => {
    const visible = ITEMS.filter(item => item.id !== 'item-2');
    expect(countUnpreparedItems(visible, [
      prep('item-1', 'prepared'),
      prep('item-2', 'prepared'),
    ])).toBe(0);
  });

  it('状态变化后计数同步变化', () => {
    expect(countUnpreparedItems(ITEMS, [prep('item-1', 'prepared')])).toBe(1);
    expect(countUnpreparedItems(ITEMS, [prep('item-1', 'not_prepared')])).toBe(2);
  });

  it('没有准备记录时全部视为未完成', () => {
    expect(countUnpreparedItems(ITEMS, [])).toBe(2);
  });
});
