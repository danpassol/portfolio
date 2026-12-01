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

/** Gentle push away from the cursor: (dx, dy) in px for an astronaut centred at (ax, ay) and the mouse at (mx, my).
 *  Zero beyond `radius`; grows smoothly to at most `max` as the cursor gets closer. */
export function avoidOffset(ax: number, ay: number, mx: number, my: number, radius: number, max: number) {
  const vx = ax - mx, vy = ay - my;
  const d = Math.hypot(vx, vy);
  if (d >= radius) return { dx: 0, dy: 0 };
  const k = 1 - d / radius;
  const push = max * k * k; // ease-in: barely moves at the edge of the radius
  if (d < 1e-6) return { dx: 0, dy: -push }; // cursor right on it: float upwards
  return { dx: (vx / d) * push, dy: (vy / d) * push };
}
