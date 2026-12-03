import type { FC } from 'react';

import type { ToolDefinition } from './ToolBase';
import { FeedingTimer } from './FeedingTimer';
import { GrowthTracker } from './GrowthTracker';
import { VaccineTracker } from './VaccineTracker';
import { VaccineCalendar } from './VaccineCalendar';
import { FoodSafetyTool } from './FoodSafety';
import { PrenatalTimeline } from './PrenatalTimeline';
import { ContractionTimer } from './ContractionTimer';
import { KickCounter } from './KickCounter';
import { HospitalBag } from './HospitalBag';
import { MedicationSafetyTool } from './MedicationSafety';
import { BabyMedicationSafetyTool } from './BabyMedicationSafety';
import { BabyFoodRecipeTool } from './BabyFoodRecipe';
import { ChildCheckupTool } from './ChildCheckup';
import { DadDeliveryPrep } from './DadDeliveryPrep';
import { BookRecommendations } from './BookRecommendations';

export type ToolComponent = FC<{
  userId: string;
  babyGender?: string;
  expanded?: boolean;
}>;

export const AVAILABLE_TOOLS: ToolDefinition[] = [
  { id: 'feeding-timer', name: '喂奶计时器', icon: 'timer-outline', description: '记录每次喂奶时间', hideInStages: ['preconception', 'first', 'second', 'third'] },
  { id: 'growth-tracker', name: '宝宝身高体重', icon: 'trending-up-outline', description: '宝宝身高体重生长曲线', hideInStages: ['preconception', 'first', 'second', 'third'] },
  { id: 'vaccine-tracker', name: '疫苗本', icon: 'medkit-outline', description: '疫苗接种记录和提醒', hideInStages: ['preconception', 'first', 'second', 'third'] },
  { id: 'vaccine-calendar', name: '疫苗日历', icon: 'calendar-outline', description: '按月查看疫苗接种时间线', hideInStages: ['preconception', 'first', 'second', 'third'] },
  { id: 'food-safety', name: '食物禁忌', icon: 'restaurant-outline', description: '孕期+婴儿食物安全查询' },
  { id: 'prenatal-timeline', name: '产检时间轴', icon: 'checkmark-circle-outline', description: '标准产检流程及完成进度', hideInStages: ['postpartum'] },
  { id: 'contraction-timer', name: '宫缩计时器', icon: 'fitness-outline', description: '记录宫缩持续时间和间隔', hideInStages: ['postpartum'] },
  { id: 'kick-counter', name: '胎动计数器', icon: 'pulse-outline', description: '记录胎动次数和时段', hideInStages: ['postpartum'] },
  { id: 'hospital-bag', name: '待产包清单', icon: 'bag-check-outline', description: '待产物品准备清单及进度', hideInStages: ['preconception', 'first', 'second'] },
  { id: 'medication-safety', name: '用药安全', icon: 'medical-outline', description: '孕期用药禁忌查询，搜药品名/商品名' },
  { id: 'baby-medication-safety', name: '婴儿用药', icon: 'bandage-outline', description: '婴幼儿用药禁忌查询，按月龄筛选', hideInStages: ['preconception', 'first', 'second', 'third'] },
  { id: 'baby-food-recipe', name: '辅食食谱库', icon: 'nutrition-outline', description: '按月龄查找辅食食谱', hideInStages: ['preconception', 'first', 'second', 'third'] },
  { id: 'child-checkup', name: '儿童保健', icon: 'medical-outline', description: '记录42天体检、半年、一年等儿童保健检查', hideInStages: ['preconception', 'first', 'second', 'third'] },
  { id: 'dad-delivery-prep', name: '爸爸分娩准备', icon: 'man-outline', description: '爸爸专属分娩准备清单', hideInStages: ['postpartum'] },
  { id: 'book-recommendations', name: '书籍推荐', icon: 'book-outline', description: '按宝宝年龄推荐绘本与家长书单', hideInStages: ['preconception', 'first', 'second', 'third'] },
];

export const TOOL_COMPONENTS: Record<string, ToolComponent> = {
  'feeding-timer': FeedingTimer,
  'growth-tracker': GrowthTracker,
  'vaccine-tracker': VaccineTracker,
  'vaccine-calendar': VaccineCalendar,
  'food-safety': FoodSafetyTool,
  'prenatal-timeline': PrenatalTimeline,
  'contraction-timer': ContractionTimer,
  'kick-counter': KickCounter,
  'hospital-bag': HospitalBag,
  'medication-safety': MedicationSafetyTool,
  'baby-medication-safety': BabyMedicationSafetyTool,
  'baby-food-recipe': BabyFoodRecipeTool,
  'child-checkup': ChildCheckupTool,
  'dad-delivery-prep': DadDeliveryPrep,
  'book-recommendations': BookRecommendations,
};

export const TOOL_JUSTIFY: Record<string, 'center' | 'flex-start'> = {
  'hospital-bag': 'flex-start',
  'food-safety': 'flex-start',
  'medication-safety': 'flex-start',
  'baby-medication-safety': 'flex-start',
  'baby-food-recipe': 'flex-start',
  'child-checkup': 'flex-start',
  'book-recommendations': 'flex-start',
};

export function getToolDefinition(toolId?: string): ToolDefinition | undefined {
  return toolId ? AVAILABLE_TOOLS.find(tool => tool.id === toolId) : undefined;
}

export function getToolComponent(toolId?: string): ToolComponent | undefined {
  return toolId ? TOOL_COMPONENTS[toolId] : undefined;
}

export function getToolJustify(toolId?: string): 'center' | 'flex-start' {
  return (toolId && TOOL_JUSTIFY[toolId]) || 'center';
}
