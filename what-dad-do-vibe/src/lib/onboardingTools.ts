/**
 * 首次登录默认工具选择（纯函数）
 *
 * 工具不再按孕期阶段隐藏，默认项固定；
 * 同时把结果约束在可用工具集合内，防止默认值与注册表漂移。
 */
import type { ToolDefinition } from '../components/tools/ToolBase';

export const DEFAULT_ONBOARDING_TOOL_IDS = [
  'prenatal-timeline',
  'food-safety',
  'hospital-bag',
] as const;

export function getDefaultToolIds(
  tools: readonly ToolDefinition[]
): string[] {
  return DEFAULT_ONBOARDING_TOOL_IDS.filter(id =>
    tools.some(tool => tool.id === id)
  );
}
