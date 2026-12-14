/** Allow a small amount of breathing room beyond the full-area fit, not an empty world. */
export function overviewZoomFloor(fittedZoom: number | undefined, floor = -1): number {
  return Number.isFinite(fittedZoom) ? Math.max(floor, fittedZoom! - .15) : floor;
}
