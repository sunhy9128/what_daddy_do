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

/**
 * 切页时旧页滑出的终点：沿松手方向滑出整屏。
 * direction = target - page（下一页为 +1，上一页为 -1），
 * 视觉位移方向与之相反：下一页向左，上一页向右。
 * 若松手位移已足够大则从当前跟手位置继续，不会先回弹。
 */
export function getFlatPageSwipeSlideOut(direction: number, dx: number, panelWidth = 600): number {
  const out = -direction * panelWidth * 0.9;
  return Math.sign(dx) === Math.sign(out) && Math.abs(dx) > Math.abs(out)
    ? dx
    : out;
}

/** 换页后新页的起始位置：从滑出方向的反侧进入 */
export function getFlatPageSwipeSlideIn(direction: number, panelWidth = 600): number {
  return direction * panelWidth * 0.9;
}
