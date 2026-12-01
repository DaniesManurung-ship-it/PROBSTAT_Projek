export function formatMathText(value) {
  return String(value)
    .replace(/\\left|\\right/g, '')
    .replace(/\\(?:quad|,|!)/g, ' ')
    .replace(/\\bar\s*\{?\s*([xX])\s*\}?/g, (_, symbol) => `${symbol}\u0304`)
    .replace(/\\binom\{([^{}]*)\}\{([^{}]*)\}/g, 'C($1, $2)')
    .replace(/\\binom\s+n\s*k/g, 'C(n, k)')
    .replace(/\\binom\s+n\s*r/g, 'C(n, r)')
    .replace(/\\binom\s*(\d+)\s*(\d+)/g, 'C($1, $2)')
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1) ÷ ($2)')
    .replace(/\\sqrt\{([^{}]*)\}/g, '√($1)')
    .replace(/\\times/g, '×')
    .replace(/\\cdots/g, '…')
    .replace(/\\cdot/g, '·')
    .replace(/\\leq|\\le/g, '≤')
    .replace(/\\geq|\\ge/g, '≥')
    .replace(/\\neq/g, '≠')
    .replace(/\\approx/g, '≈')
    .replace(/\\pm/g, '±')
    .replace(/\\lambda/g, 'λ')
    .replace(/\\mu/g, 'μ')
    .replace(/\\sigma/g, 'σ')
    .replace(/\\Phi/g, 'Φ')
    .replace(/\\sim/g, '∼')
    .replace(/\\infty/g, '∞')
    .replace(/\\cap/g, '∩')
    .replace(/\\cup/g, '∪')
    .replace(/\\sum/g, 'Σ')
    .replace(/\\max/g, 'max')
    .replace(/\\min/g, 'min')
    .replace(/\^\{([^{}]*)\}/g, '^($1)')
    .replace(/_\{([^{}]*)\}/g, (_, subscript) => (
      /^[A-Za-z]+$/.test(subscript) ? `_${subscript}` : `_(${subscript})`
    ))
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatMathMarkup(value) {
  return formatMathText(value)
    .replace(/\^\(([^()]*)\)/g, '<sup>$1</sup>')
    .replace(/\^([A-Za-z0-9]+)/g, '<sup>$1</sup>');
}
