/**
 * 首次登录引导核心逻辑测试
 *
 * 固定三件事：
 * 1. 登录后路由决策：未完成引导时直接去 /onboarding，不闪首页
 * 2. 默认工具不再按阶段过滤，所有阶段使用同一组默认工具
 * 3. 默认工具始终包含在可用列表中，避免选中不存在的工具
 */
import type { ToolDefinition } from '../../components/tools/ToolBase';
import { resolvePostLoginRoute } from '../onboardingRouting';
import { DEFAULT_ONBOARDING_TOOL_IDS, getDefaultToolIds } from '../onboardingTools';

const TOOLS: ToolDefinition[] = [
  { id: 'food-safety', name: '食物禁忌', icon: 'restaurant-outline', description: '' },
  { id: 'prenatal-timeline', name: '产检时间轴', icon: 'checkmark-circle-outline', description: '' },
  { id: 'hospital-bag', name: '待产包清单', icon: 'bag-check-outline', description: '' },
];

describe('首次登录路由决策', () => {
  it('老用户直接进入首页', () => {
    expect(resolvePostLoginRoute(true)).toBe('/(tabs)');
  });

  it('新用户直接进入引导页，不闪首页', () => {
    expect(resolvePostLoginRoute(false)).toBe('/onboarding');
  });
});

describe('默认工具选择', () => {
  it('返回全部默认工具', () => {
    const ids = getDefaultToolIds(TOOLS);
    expect(ids).toEqual(['prenatal-timeline', 'food-safety', 'hospital-bag']);
  });

  it('忽略注册表中不存在的默认工具', () => {
    const ids = getDefaultToolIds(TOOLS.filter(tool => tool.id !== 'hospital-bag'));
    expect(ids).toEqual(['prenatal-timeline', 'food-safety']);
  });

  it('默认工具集合与注册表保持同步', () => {
    expect(new Set(DEFAULT_ONBOARDING_TOOL_IDS)).toEqual(
      new Set(TOOLS.map(tool => tool.id))
    );
  });
});
