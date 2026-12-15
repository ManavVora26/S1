/** Parse an integer query parameter; falls back (never NaN) and clamps to [min, max]. */
export function intParam(
  value: string | null | undefined,
  fallback: number,
  min: number,
  max: number
): number {
  const n = Number.parseInt(value ?? "", 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}
