/** Smooth acceleration and deceleration with zero velocity at both ends. */
export function deckEase(progress: number) {
  const t = Math.min(1, Math.max(0, progress));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export function deckDuration(distance: number, viewportHeight: number) {
  const screens = Math.abs(distance) / Math.max(1, viewportHeight);
  return Math.min(850, Math.max(360, 300 + screens * 100));
}
