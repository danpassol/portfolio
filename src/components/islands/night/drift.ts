/** Slow astronaut drift: position (top-left, px) and rotation (deg) at second `t`, always inside the w×h scene. */
export function driftAt(t: number, w: number, h: number, size: number) {
  // Sums of slow sines with unrelated periods: never repeats visibly, stays in [0, 1], no bounces
  const fx = 0.5 + 0.3 * Math.sin((2 * Math.PI * t) / 47) + 0.2 * Math.sin((2 * Math.PI * t) / 83 + 1);
  const fy = 0.5 + 0.3 * Math.sin((2 * Math.PI * t) / 61 + 2) + 0.2 * Math.sin((2 * Math.PI * t) / 37 + 4);
  return {
    x: fx * Math.max(0, w - size),
    y: fy * Math.max(0, h - size),
    angle: t * 4,
  };
}
