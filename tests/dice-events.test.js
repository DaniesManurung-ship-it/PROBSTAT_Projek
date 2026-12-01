import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDiceEvent } from '../src/features/dice/dice-events.js';

test('kejadian dadu mengenali ganjil, genap, dan prima', () => {
  const odd = parseDiceEvent('ganjil');
  const even = parseDiceEvent('genap');
  const prime = parseDiceEvent('prima');
  const nonPrime = parseDiceEvent('bukan prima');
  const composite = parseDiceEvent('komposit');

  assert.equal(odd.matches(7), true);
  assert.equal(odd.matches(8), false);
  assert.equal(even.matches(8), true);
  assert.equal(prime.matches(1), false);
  assert.equal(prime.matches(11), true);
  assert.equal(nonPrime.matches(1), true);
  assert.equal(composite.matches(1), false);
  assert.equal(composite.matches(4), true);
});

test('kejadian dadu mendukung rentang inklusif, perbandingan, dan gabungan', () => {
  const range = parseDiceEvent('antara 4 dan 8');
  const comparison = parseDiceEvent('> 7');
  const combined = parseDiceEvent('genap dan > 7');

  assert.equal(range.matches(4), true);
  assert.equal(range.matches(8), true);
  assert.equal(range.matches(9), false);
  assert.equal(comparison.matches(8), true);
  assert.equal(combined.matches(8), true);
  assert.equal(combined.matches(9), false);
});

test('kejadian dadu menolak istilah yang tidak dikenal dan rentang terbalik', () => {
  assert.throws(() => parseDiceEvent('mungkin'), TypeError);
  assert.throws(() => parseDiceEvent('antara 9 dan 4'), RangeError);
});
