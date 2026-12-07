import { interpolate } from 'remotion';
import { EASE_IN, EASE_MOVE, RISE, SPRING, D } from './theme';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const lerp = (f: number, a: number, b: number, from: number, to: number, ease = EASE_IN) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: ease });
export const move = (f: number, a: number, b: number, from: number, to: number) => lerp(f, a, b, from, to, EASE_MOVE);
export const spring = (f: number, a: number, from: number, to: number, len = 15) => lerp(f, a, a + len, from, to, SPRING);

// Enter: rise 14 px and fade in. Optional exit (70% of the enter duration).
export function enter(f: number, at: number, dur: number = D.normal, outAt?: number) {
  let o = lerp(f, at, at + dur, 0, 1);
  let y = lerp(f, at, at + dur, RISE, 0);
  if (outAt != null) {
    const d = Math.round(dur * 0.7);
    o *= lerp(f, outAt, outAt + d, 1, 0);
    y += lerp(f, outAt, outAt + d, 0, -RISE / 2);
  }
  return { opacity: o, translate: `0px ${y}px` };
}
// Grow from 96% instead of rising (frames, cards).
export function grow(f: number, at: number, dur: number = D.normal) {
  return { opacity: lerp(f, at, at + dur, 0, 1), scale: lerp(f, at, at + dur, 0.96, 1) };
}
// A point on a quadratic arc (the dot never crosses more than a third of the screen in a straight line).
export function arc(t: number, a: [number, number], b: [number, number], lift: number): [number, number] {
  const m: [number, number] = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - lift];
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * m[0] + t * t * b[0], u * u * a[1] + 2 * u * t * m[1] + t * t * b[1]];
}
