import test from 'node:test';
import assert from 'node:assert/strict';
import { deckDuration, deckEase } from '../src/lib/deck-motion.ts';

test('deck easing is bounded, symmetric and monotonic', () => {
  assert.equal(deckEase(-1), 0);
  assert.equal(deckEase(2), 1);
  let previous = 0;
  for (let step = 1; step <= 100; step++) {
    const progress = step / 100;
    const value = deckEase(progress);
    assert.ok(value >= previous && value <= 1);
    assert.ok(Math.abs(value + deckEase(1 - progress) - 1) < 1e-10);
    previous = value;
  }
  assert.ok(deckEase(.01) < .00002);
});

test('navigation duration stays bounded across short and long jumps', () => {
  assert.equal(deckDuration(0, 800), 360);
  assert.equal(deckDuration(800, 800), 400);
  assert.equal(deckDuration(-800, 800), 400);
  assert.equal(deckDuration(20000, 800), 850);
});
