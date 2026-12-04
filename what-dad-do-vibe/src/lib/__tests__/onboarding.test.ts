/**
 * 首次登录引导核心逻辑测试（TDD 红灯）
 *
 * 固定三件事：
 * 1. 登录后路由决策：未完成引导时直接去 /onboarding，不闪首页
 * 2. 默认工具按阶段过滤：产后阶段不应预选只适用于孕期的工具
 * 3. 默认工具始终包含在可用列表中，避免选中不存在的工具
 */
import type { ToolDefinition } from '../../components/tools/ToolBase';
import { resolvePostLoginRoute } from '../onboardingRouting';
import { DEFAULT_ONBOARDING_TOOL_IDS, getDefaultToolIds } from '../onboardingTools';

/** 测试桩：镜像 registry 中与默认工具相关的 hideInStages 配置 */
const TOOLS: ToolDefinition[] = [
  { id: 'food-safety', name: '食物禁忌', icon: 'restaurant-outline', description: '' },
  {
    id: 'prenatal-timeline', name: '产检时间轴', icon: 'checkmark-circle-outline', description: '',
    hideInStages: ['postpartum'],
  },
  {
    id: 'hospital-bag', name: '待产包清单', icon: 'bag-check-outline', description: '',
    hideInStages: ['preconception', 'first', 'second'],
  },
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
  it('产后阶段排除只适用于孕期的工具', () => {
    const ids = getDefaultToolIds('postpartum', TOOLS);
    expect(ids).toContain('food-safety');
    expect(ids).not.toContain('prenatal-timeline');
  });

  it('孕期阶段按可见工具过滤', () => {
    const ids = getDefaultToolIds('first', TOOLS);
    expect(ids).toContain('food-safety');
    expect(ids).toContain('prenatal-timeline');
    expect(ids).not.toContain('hospital-bag');
  });

  it('所有默认工具都在当前阶段的可见列表中', () => {
    for (const stage of ['preconception', 'first', 'second', 'third', 'postpartum'] as const) {
      const visible = TOOLS.filter(
        tool => !tool.hideInStages?.includes(stage)
      ).map(tool => tool.id);
      const defaults = getDefaultToolIds(stage, TOOLS);
      for (const id of defaults) {
        expect(visible).toContain(id);
      }
    }
  });

  it('默认工具集合与注册表保持同步', () => {
    expect(new Set(DEFAULT_ONBOARDING_TOOL_IDS)).toEqual(
      new Set(TOOLS.map(tool => tool.id))
    );
  });
});
