/**
 * 首次登录默认工具选择（纯函数）
 *
 * 默认项按阶段过滤，避免产后用户预选只在孕期展示的产检/宫缩工具；
 * 同时把结果约束在可见工具集合内，防止默认值与注册表漂移。
 */
import type { ToolDefinition } from '../components/tools/ToolBase';

export const DEFAULT_ONBOARDING_TOOL_IDS = [
  'prenatal-timeline',
  'food-safety',
  'hospital-bag',
] as const;

export function getDefaultToolIds(
  stage: string,
  tools: readonly ToolDefinition[]
): string[] {
  return DEFAULT_ONBOARDING_TOOL_IDS.filter(id => {
    const tool = tools.find(t => t.id === id);
    if (!tool) return false;
    return !tool.hideInStages?.includes(stage);
  });
}
