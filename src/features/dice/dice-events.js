function normalizeQuery(value) {
  return String(value)
    .trim()
    .toLocaleLowerCase('id-ID')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/\s+/g, ' ');
}

function parseInteger(value) {
  const number = Number(value);
  if (!Number.isSafeInteger(number)) {
    throw new TypeError('Nilai kejadian dadu harus berupa bilangan bulat yang valid.');
  }
  return number;
}

function isPrime(value) {
  if (value < 2) return false;
  for (let divisor = 2; divisor * divisor <= value; divisor += 1) {
    if (value % divisor === 0) return false;
  }
  return true;
}

function comparisonEvent(operator, value) {
  const labels = {
    '>': `jumlah lebih dari ${value}`,
    '>=': `jumlah minimal ${value}`,
    '<': `jumlah kurang dari ${value}`,
    '<=': `jumlah paling banyak ${value}`,
  };
  const matches = {
    '>': (sum) => sum > value,
    '>=': (sum) => sum >= value,
    '<': (sum) => sum < value,
    '<=': (sum) => sum <= value,
  };
  return { label: labels[operator], matches: matches[operator] };
}

function parseSingleEvent(query) {
  const range = query.match(/^antara (-?\d+) (?:dan|sampai|hingga) (-?\d+)$/);
  if (range) {
    const lower = parseInteger(range[1]);
    const upper = parseInteger(range[2]);
    if (lower > upper) {
      throw new RangeError('Pada rentang, nilai pertama harus lebih kecil atau sama dengan nilai kedua.');
    }
    return {
      label: `jumlah antara ${lower} dan ${upper}`,
      matches: (sum) => sum >= lower && sum <= upper,
    };
  }

  const comparisons = [
    [/^(?:lebih dari|di atas|>)\s*(-?\d+)$/, '>'],
    [/^(?:minimal|paling sedikit|setidaknya|sekurang-kurangnya|>=)\s*(-?\d+)$/, '>='],
    [/^(?:kurang dari|di bawah|<)\s*(-?\d+)$/, '<'],
    [/^(?:paling banyak|maksimal|tidak lebih dari|<=)\s*(-?\d+)$/, '<='],
  ];
  for (const [pattern, operator] of comparisons) {
    const match = query.match(pattern);
    if (match) return comparisonEvent(operator, parseInteger(match[1]));
  }

  const exact = query.match(/^(?:(?:jumlah|mata dadu|tepat|sama dengan|angka)\s*)?(-?\d+)$/);
  if (exact) {
    const target = parseInteger(exact[1]);
    return { label: `jumlah tepat ${target}`, matches: (sum) => sum === target };
  }

  const classification = query
    .replace(/^(?:jumlah|mata dadu|angka)\s+/, '')
    .replace(/^bilangan\s+/, '');
  if (['ganjil', 'genap'].includes(classification)) {
    return {
      label: `jumlah ${classification}`,
      matches: (sum) => classification === 'ganjil' ? sum % 2 !== 0 : sum % 2 === 0,
    };
  }
  if (['prima', 'bilangan prima'].includes(classification)) {
    return { label: 'jumlah prima', matches: isPrime };
  }
  if (['bukan prima', 'bukan bilangan prima'].includes(classification)) {
    return {
      label: 'jumlah bukan prima',
      matches: (sum) => Number.isInteger(sum) && !isPrime(sum),
    };
  }
  if (classification === 'komposit') {
    return {
      label: 'jumlah komposit',
      matches: (sum) => Number.isInteger(sum) && sum > 1 && !isPrime(sum),
    };
  }
  return null;
}

export function parseDiceEvent(value) {
  const query = normalizeQuery(value);
  if (!query) {
    throw new TypeError('Masukkan kejadian, misalnya ganjil, genap, prima, atau 7.');
  }

  const single = parseSingleEvent(query);
  if (single) return single;

  const conditions = query.split(/\s+dan\s+/);
  if (conditions.length > 1) {
    const parsed = conditions.map(parseSingleEvent);
    if (parsed.every(Boolean)) {
      return {
        label: parsed.map(({ label }) => label.replace(/^jumlah /, '')).join(' dan '),
        matches: (sum) => parsed.every(({ matches }) => matches(sum)),
      };
    }
  }

  throw new TypeError('Kejadian tidak dikenali. Coba angka, ganjil, genap, prima, > 7, atau antara 4 dan 9.');
}
