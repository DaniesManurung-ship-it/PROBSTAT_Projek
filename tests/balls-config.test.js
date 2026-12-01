import test from 'node:test';
import assert from 'node:assert/strict';
import { validateBallConfiguration } from '../src/features/balls/balls-config.js';

const defaults = [
  { id: 'red', label: 'Merah', css: '#e75059', count: 5 },
  { id: 'blue', label: 'Biru', css: '#368ce8', count: 3 },
  { id: 'yellow', label: 'Kuning', css: '#f2c94c', count: 2 },
];

test('accepts custom colors and counts within the container limit', () => {
  const result = validateBallConfiguration([
    ...defaults,
    { id: 'custom-1', label: 'Ungu', css: '#a855f7', count: 4 },
  ]);

  assert.deepEqual(result, { error: '', total: 14 });
});

test('rejects duplicate names, invalid colors, and totals outside the limit', () => {
  assert.match(validateBallConfiguration([
    ...defaults,
    { id: 'custom-1', label: ' merah ', css: '#a855f7', count: 1 },
  ]).error, /Nama warna tidak boleh sama/);

  assert.match(validateBallConfiguration([
    { id: 'custom-1', label: 'Ungu', css: 'purple', count: 1 },
  ]).error, /warna yang valid/);

  assert.match(validateBallConfiguration([
    { id: 'custom-1', label: 'Ungu', css: '#a855f7', count: 31 },
  ]).error, /antara 0–30/);

  assert.match(validateBallConfiguration([
    { id: 'custom-1', label: 'Ungu', css: '#a855f7', count: 30 },
    { id: 'custom-2', label: 'Oranye', css: '#f97316', count: 1 },
  ]).error, /Total bola harus antara 1–30/);
});
