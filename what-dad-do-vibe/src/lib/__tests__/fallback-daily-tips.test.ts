/**
 * @jest-environment node
 *
 * 每日贴士本地兜底数据：每个阶段均有文案、按天稳定轮转、未知阶段安全回退。
 */
import { getFallbackDailyTip } from '../fallback-daily-tips';

const STAGES = ['preconception', 'first', 'second', 'third', 'postpartum'];

describe('getFallbackDailyTip', () => {
  it.each(STAGES)('%s 阶段返回非空文案', stage => {
    const tip = getFallbackDailyTip(stage, 0);
    expect(typeof tip).toBe('string');
    expect(tip.length).toBeGreaterThan(0);
  });

  it('同一天同一阶段结果稳定', () => {
    expect(getFallbackDailyTip('third', 123)).toBe(getFallbackDailyTip('third', 123));
  });

  it('按天轮转不同文案', () => {
    const tips = new Set([0, 1, 2].map(day => getFallbackDailyTip('first', day)));
    expect(tips.size).toBeGreaterThan(1);
  });

  it('未知阶段回退到备孕文案且不抛错', () => {
    expect(getFallbackDailyTip('unknown', 5)).toBe(getFallbackDailyTip('preconception', 5));
  });

  it('负数天数安全取模', () => {
    expect(typeof getFallbackDailyTip('first', -1)).toBe('string');
  });
});
