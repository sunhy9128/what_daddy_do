/**
 * 物品准备牌堆排序测试
 *
 * 口径：未完成的物品排在堆叠最上方；同组内保持原有顺序。
 */
import type { PresetItem, UserPreparation } from '../supabase';
import { orderItemsByUnpreparedFirst } from '../preparation-order';

function item(id: string, sortOrder: number): PresetItem {
  return {
    id, name: id, description: null, category: '其他', period: 'first',
    quantity_suggestion: null, preparation_timing: null, essential_level: 'recommended',
    sort_order: sortOrder, recommendation_type: null, source: null, created_at: '',
  };
}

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

describe('orderItemsByUnpreparedFirst', () => {
  it('未完成物品排在已完成物品之前', () => {
    const items = [item('done-1', 1), item('todo-1', 2), item('done-2', 3), item('todo-2', 4)];
    const result = orderItemsByUnpreparedFirst(items, [
      prep('done-1', 'prepared'),
      prep('done-2', 'prepared'),
      prep('todo-1', 'not_prepared'),
      prep('todo-2', 'not_prepared'),
    ]);
    expect(result.map(i => i.id)).toEqual(['todo-1', 'todo-2', 'done-1', 'done-2']);
  });

  it('没有准备记录的物品视为未完成', () => {
    const items = [item('done', 1), item('unknown', 2)];
    const result = orderItemsByUnpreparedFirst(items, [prep('done', 'prepared')]);
    expect(result.map(i => i.id)).toEqual(['unknown', 'done']);
  });

  it('同组内保持传入顺序', () => {
    const items = [item('a', 3), item('b', 1), item('c', 2)];
    const result = orderItemsByUnpreparedFirst(items, []);
    expect(result.map(i => i.id)).toEqual(['a', 'b', 'c']);
  });

  it('不修改原数组', () => {
    const items = [item('done', 1), item('todo', 2)];
    const original = items.map(i => i.id);
    orderItemsByUnpreparedFirst(items, [prep('done', 'prepared')]);
    expect(items.map(i => i.id)).toEqual(original);
  });
});
