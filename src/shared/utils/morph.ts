/**
 * Pure SVG path generators for scroll-morphing.
 * Every generator returns paths with the SAME command structure for a
 * given point count, so Motion can interpolate between them.
 */

const round = (n: number) => Math.round(n * 100) / 100;

/** Deterministic pseudo-random so shapes are stable between renders. */
const seeded = (seed: number) => {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

/**
 * Closed organic blob made of cubic béziers (Catmull-Rom → Bézier).
 * size: viewBox size; variance: 0–1 how wobbly.
 */
export const blobPath = (seed: number, points = 8, size = 400, variance = 0.28): string => {
  const rand = seeded(seed);
  const c = size / 2;
  const r = size * 0.38;
  const pts = Array.from({ length: points }, (_, i) => {
    const a = (i / points) * Math.PI * 2;
    const rr = r * (1 - variance / 2 + rand() * variance);
    return [c + Math.cos(a) * rr, c + Math.sin(a) * rr] as const;
  });
  let d = `M${round(pts[0][0])},${round(pts[0][1])}`;
  for (let i = 0; i < points; i++) {
    const p0 = pts[(i - 1 + points) % points];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % points];
    const p3 = pts[(i + 2) % points];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${round(c1x)},${round(c1y)} ${round(c2x)},${round(c2y)} ${round(p2[0])},${round(p2[1])}`;
  }
  return `${d} Z`;
};

/**
 * River wave that fills downward from the curve.
 * width/height = viewBox; amp = wave height; phase shifts the crests.
 */
export const wavePath = (
  { width = 1440, height = 160, amp = 40, phase = 0, segments = 6, baseline = 0.5 } = {},
): string => {
  const step = width / segments;
  const y0 = height * baseline;
  const y = (i: number) => round(y0 + Math.sin(i * 1.1 + phase) * amp);
  let d = `M0,${y(0)}`;
  for (let i = 0; i < segments; i++) {
    const x1 = i * step;
    const x2 = (i + 1) * step;
    d += ` C${round(x1 + step / 2)},${y(i)} ${round(x2 - step / 2)},${y(i + 1)} ${round(x2)},${y(i + 1)}`;
  }
  return `${d} L${width},${height} L0,${height} Z`;
};

/** A 10-tooth gear (like the seal's) as a single path. */
export const gearPath = (teeth = 10, size = 200, outer = 0.48, inner = 0.38, hole = 0.2): string => {
  const c = size / 2;
  const ro = size * outer;
  const ri = size * inner;
  const step = (Math.PI * 2) / teeth;
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const pts = [
      [a - step * 0.5, ri],
      [a - step * 0.22, ri],
      [a - step * 0.15, ro],
      [a + step * 0.15, ro],
      [a + step * 0.22, ri],
    ] as const;
    pts.forEach(([ang, rad], j) => {
      const x = round(c + Math.cos(ang) * rad);
      const y = round(c + Math.sin(ang) * rad);
      d += `${i === 0 && j === 0 ? 'M' : 'L'}${x},${y} `;
    });
  }
  d += 'Z ';
  const h = size * hole;
  d += `M${c + h},${c} A${h},${h} 0 1,0 ${c - h},${c} A${h},${h} 0 1,0 ${c + h},${c} Z`;
  return d;
};

/** Five-point star path centred in a 24×24 box. */
export const STAR_PATH =
  'M12 1.8l2.9 6.5 7.1.7-5.3 4.8 1.5 7-6.2-3.6-6.2 3.6 1.5-7L2 9l7.1-.7z';
