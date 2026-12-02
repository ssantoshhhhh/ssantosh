/** Clamp-and-map a progress value from [a, b] to [from, to]. */
export function mapRange(v, a, b, from, to) {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return from + (to - from) * t;
}
