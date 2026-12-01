import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCompositionProbability } from '../src/features/balls/balls-probability.js';

test('calculates an exact two-red, two-yellow composition without replacement', () => {
  const probability = calculateCompositionProbability(
    [5, 3, 2, 4],
    [2, 0, 2, 0],
    false,
  );

  assert.ok(Math.abs(probability - 10 / 1001) < 1e-12);
});

test('calculates an exact color composition with replacement', () => {
  const probability = calculateCompositionProbability(
    [5, 3, 2, 4],
    [2, 0, 2, 0],
    true,
  );

  assert.ok(Math.abs(probability - (600 / 14 ** 4)) < 1e-12);
});

test('returns zero for an impossible composition and rejects malformed counts', () => {
  assert.equal(calculateCompositionProbability([2, 3], [3, 0], false), 0);
  assert.throws(() => calculateCompositionProbability([2], [1, 0], false), /kategori populasi/);
  assert.throws(() => calculateCompositionProbability([2], [-1], false), /bilangan bulat/);
});
