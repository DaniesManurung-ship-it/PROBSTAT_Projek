function logFactorial(value) {
  let result = 0;
  for (let factor = 2; factor <= value; factor += 1) {
    result += Math.log(factor);
  }
  return result;
}

function logCombination(total, selected) {
  if (selected < 0 || selected > total) return Number.NEGATIVE_INFINITY;
  return logFactorial(total) - logFactorial(selected) - logFactorial(total - selected);
}

export function calculateCompositionProbability(populationCounts, selectedCounts, withReplacement) {
  if (!Array.isArray(populationCounts) || !Array.isArray(selectedCounts)
    || populationCounts.length !== selectedCounts.length || populationCounts.length === 0) {
    throw new TypeError('Jumlah kategori populasi dan komposisi harus sama.');
  }

  if (populationCounts.some((count) => !Number.isInteger(count) || count < 0)
    || selectedCounts.some((count) => !Number.isInteger(count) || count < 0)) {
    throw new RangeError('Jumlah bola harus berupa bilangan bulat nonnegatif.');
  }

  const populationTotal = populationCounts.reduce((sum, count) => sum + count, 0);
  const selectedTotal = selectedCounts.reduce((sum, count) => sum + count, 0);
  if (populationTotal === 0 || selectedTotal === 0) return 0;

  let logProbability;
  if (withReplacement) {
    logProbability = logFactorial(selectedTotal);
    for (let index = 0; index < selectedCounts.length; index += 1) {
      const selected = selectedCounts[index];
      const population = populationCounts[index];
      if (selected > 0 && population === 0) return 0;
      logProbability -= logFactorial(selected);
      if (selected > 0) {
        logProbability += selected * Math.log(population / populationTotal);
      }
    }
  } else {
    if (selectedTotal > populationTotal) return 0;
    logProbability = -logCombination(populationTotal, selectedTotal);
    for (let index = 0; index < selectedCounts.length; index += 1) {
      const logWays = logCombination(populationCounts[index], selectedCounts[index]);
      if (!Number.isFinite(logWays)) return 0;
      logProbability += logWays;
    }
  }

  return Math.exp(logProbability);
}
