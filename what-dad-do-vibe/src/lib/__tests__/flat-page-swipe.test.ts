/**
 * 平铺翻页手势与切页动画测试
 *
 * - 横向滑动阈值判定：跟手、切页、边界回弹
 * - 切页动画的连续位移：旧页滑出到边缘 -> 换页 -> 新页从另一侧滑入
 */
import {
  getFlatPageSwipeTarget,
  getFlatPageSwipeSlideOut,
  getFlatPageSwipeSlideIn,
  shouldClaimFlatPageSwipe,
  FLAT_SWIPE_TRIGGER,
} from '../flat-page-swipe';

describe('shouldClaimFlatPageSwipe', () => {
  it('明显横向拖动时接管手势', () => {
    expect(shouldClaimFlatPageSwipe(30, 5)).toBe(true);
  });

  it('纵向滚动不接管', () => {
    expect(shouldClaimFlatPageSwipe(8, 40)).toBe(false);
  });

  it('斜向拖动不接管', () => {
    expect(shouldClaimFlatPageSwipe(20, 25)).toBe(false);
  });
});

describe('getFlatPageSwipeTarget', () => {
  it('左滑超过阈值切到下一页', () => {
    expect(getFlatPageSwipeTarget(-FLAT_SWIPE_TRIGGER, 0, 3)).toBe(1);
  });

  it('右滑超过阈值切到上一页', () => {
    expect(getFlatPageSwipeTarget(FLAT_SWIPE_TRIGGER, 2, 3)).toBe(1);
  });

  it('未超过阈值回弹当前页', () => {
    expect(getFlatPageSwipeTarget(-20, 1, 3)).toBe(1);
  });

  it('首页右滑不越界', () => {
    expect(getFlatPageSwipeTarget(FLAT_SWIPE_TRIGGER, 0, 3)).toBe(0);
  });

  it('末页左滑不越界', () => {
    expect(getFlatPageSwipeTarget(-FLAT_SWIPE_TRIGGER, 2, 3)).toBe(2);
  });
});

describe('切页动画位移', () => {
  it('下一页：旧页滑出到左侧，新页从右侧滑入', () => {
    expect(getFlatPageSwipeSlideOut(1, -80)).toBeLessThan(0);
    expect(getFlatPageSwipeSlideIn(1)).toBeGreaterThan(0);
  });

  it('上一页：旧页滑出到右侧，新页从左侧滑入', () => {
    expect(getFlatPageSwipeSlideOut(-1, 80)).toBeGreaterThan(0);
    expect(getFlatPageSwipeSlideIn(-1)).toBeLessThan(0);
  });

  it('切页方向与松手时的位移方向一致', () => {
    expect(Math.sign(getFlatPageSwipeSlideOut(1, -80))).toBe(Math.sign(-80));
    expect(Math.sign(getFlatPageSwipeSlideOut(-1, 80))).toBe(Math.sign(80));
  });
});
