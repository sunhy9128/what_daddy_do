/** 平铺翻页手势的纯判定逻辑，供 Animated 手势层复用。 */

export const FLAT_SWIPE_CLAIM = 14;
export const FLAT_SWIPE_TRIGGER = 48;

/** 明显横向拖动时接管，纵向滚动与卡片自身滑动不受影响 */
export function shouldClaimFlatPageSwipe(dx: number, dy: number): boolean {
  return Math.abs(dx) > FLAT_SWIPE_CLAIM &&
    Math.abs(dx) > Math.abs(dy) * 1.2;
}

/** 按位移与当前页算出松手后的目标页，越界时停在边界页 */
export function getFlatPageSwipeTarget(
  dx: number,
  page: number,
  pageCount: number,
): number {
  if (dx <= -FLAT_SWIPE_TRIGGER) return Math.min(page + 1, pageCount - 1);
  if (dx >= FLAT_SWIPE_TRIGGER) return Math.max(page - 1, 0);
  return page;
}
