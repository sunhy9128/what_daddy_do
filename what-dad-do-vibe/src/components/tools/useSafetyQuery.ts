import { useMemo, useState } from 'react';
import { SafetyEntry, SafetyQueryConfig } from './safety-levels';

// 用药安全查询共享逻辑：搜索 / 分类 / 当前时段过滤 + 结果计数 + 展开项
// 孕期工具与婴儿工具只注入各自的数据与时段维度（孕期阶段 / 月龄）
export function useSafetyQuery<T extends SafetyEntry>(config: SafetyQueryConfig<T>) {
  const { data, periods, getLevel, currentPeriodKey, currentPeriodLabel } = config;

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [periodFilter, setPeriodFilter] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const hasSearch = search.trim().length > 0;

  // 分类列表（每个数据集只需计算一次）
  const allCategories = useMemo(() => [...new Set(data.map(m => m.category))], [data]);

  // 搜索时清空分类，选分类时清空搜索（保持两种筛选互斥，行为与原来一致）
  const onSearchChange = (text: string) => {
    setSearch(text);
    if (text) setActiveCategory(null);
  };

  const onCategoryPress = (category: string) => {
    setActiveCategory(activeCategory === category ? null : category);
    if (activeCategory !== category) setSearch('');
  };

  const onToggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  // 当前时段下被过滤（禁用）的药品数量
  const hiddenCount = useMemo(() => {
    if (!periodFilter || !currentPeriodKey) return 0;
    return data.filter(m => getLevel(m, currentPeriodKey) === 'forbidden').length;
  }, [periodFilter, currentPeriodKey, data, getLevel]);

  const filtered = useMemo(() => {
    let list = data;

    // 只看当前时段可用药：隐藏该时段禁用的药品
    if (periodFilter && currentPeriodKey) {
      list = list.filter(m => getLevel(m, currentPeriodKey) !== 'forbidden');
    }

    if (activeCategory) {
      list = list.filter(m => m.category === activeCategory);
    }

    if (hasSearch) {
      const kw = search.trim().toLowerCase();
      const exact: T[] = [];
      const fuzzy: T[] = [];
      for (const m of list) {
        const match = m.name.toLowerCase().includes(kw)
          || m.brandNames?.some(b => b.toLowerCase().includes(kw))
          || m.category.toLowerCase().includes(kw);
        if (match) {
          if (m.name === kw || m.name.startsWith(kw) || m.brandNames?.some(b => b === kw || b.startsWith(kw))) {
            exact.push(m);
          } else {
            fuzzy.push(m);
          }
        }
      }
      return [...exact, ...fuzzy].slice(0, 40);
    }
    return activeCategory || periodFilter ? list : [];
  }, [data, search, activeCategory, periodFilter, currentPeriodKey, getLevel, hasSearch]);

  // 判断某条记录在当前时段是否为禁用（供视图高亮当前行）
  const isForbidden = (entry: T, periodKey: string): boolean =>
    getLevel(entry, periodKey) === 'forbidden';

  return {
    // 状态
    search,
    activeCategory,
    periodFilter,
    expandedId,
    hasSearch,
    periods,
    allCategories,
    currentPeriodLabel,
    hiddenCount,
    filtered,
    // 操作
    setSearch: onSearchChange,
    setActiveCategory,
    setPeriodFilter,
    togglePeriodFilter: () => setPeriodFilter(v => !v),
    onCategoryPress,
    onToggleExpand,
    isForbidden,
  };
}
