/**
 * 平铺翻页手势判定测试
 *
 * 横向滑动时跟手位移，松手后按阈值决定切页或回弹。
 */
import {
  getFlatPageSwipeTarget,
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
