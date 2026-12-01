import test from 'node:test';
import assert from 'node:assert/strict';
import { formatMathText } from '../src/utils/math-text.js';

test('formats nested square-root fractions and barred variables as readable text', () => {
  const formula = String.raw`\sigma=\sqrt{\frac{\sum(x_i-\mu)^2}{N}},\quad
s=\sqrt{\frac{\sum(x_i-\bar{x})^2}{n-1}}`;

  assert.equal(
    formatMathText(formula),
    'σ=√((Σ(x_i-μ)^2) ÷ (N)), s=√((Σ(x_i-x̄)^2) ÷ (n-1))',
  );
});

test('formats combinations, ellipses, bounds, and grouped powers without raw LaTeX', () => {
  const formula = String.raw`\binom nr,\quad n!=n(n-1)(n-2)\cdots1,\quad
R=x_{\max}-x_{\min},\quad p^{n-k}`;

  assert.equal(
    formatMathText(formula),
    'C(n, r), n!=n(n-1)(n-2)…1, R=x_max-x_min, p^(n-k)',
  );
});
