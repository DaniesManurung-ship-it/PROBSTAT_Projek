const visualizationTitles = {
  V00: 'Populasi dan sampel',
  V01: 'Perbandingan metode sampling',
  V02: 'Mean, median, dan modus',
  V03: 'Kuartil dan rentang antarkuartil',
  'V03b': 'Dua sebaran dengan mean sama',
  V04: 'Gabungan dan irisan kejadian',
  V05: 'Pohon peluang Bayes',
  V06: 'Fungsi peluang peubah acak diskrit',
  V07: 'Luas di bawah kurva adalah peluang',
  V08: 'Kepadatan kuadrat pada interval',
  'V08b': 'Distribusi gabungan dan marginal',
  V09: 'Distribusi Binomial',
  'V09b': 'Pembagian kategori Multinomial',
  V10: 'Pengambilan tanpa pengembalian',
  V11: 'Distribusi Geometrik',
  V12: 'Distribusi Binomial Negatif',
  V13: 'Distribusi Poisson',
  V14: 'Distribusi Uniform',
  V15: 'Aturan empiris Normal',
  V16: 'Tiga bentuk peluang Normal',
  V17: 'Standardisasi dan peluang ekor',
  V18: 'Data individu dan rata-rata sampel',
  V19: 'Koreksi kontinuitas',
  V20: 'Pendekatan Binomial dengan Normal',
  V21: 'Alur memilih distribusi',
  V22: 'Perbandingan enam distribusi diskrit',
};

function getExerciseChapter(number) {
  if (number === 9) return 2;
  if (number === 1) return 3;
  if (number >= 2 && number <= 8) return 4;
  if (number === 10) return 6;
  if ([11, 12, 13, 14, 26].includes(number)) return 7;
  if ([15, 16, 17, 18, 19, 20, 21, 22, 27, 28].includes(number)) return 8;
  return 9;
}

function parseExercises(source) {
  const sectionStart = source.indexOf('# BAGIAN D');
  if (sectionStart < 0) return [];
  const referenceStart = source.indexOf('### Referensi', sectionStart);
  const section = source.slice(sectionStart, referenceStart < 0 ? source.length : referenceStart);
  const matches = [...section.matchAll(/^(\d+)\.\s+/gm)];

  return matches.map((match, index) => {
    const start = match.index;
    const end = matches[index + 1]?.index ?? section.length;
    const block = section.slice(start, end).trim();
    const number = Number(match[1]);
    const answerIndex = block.indexOf('**Kunci:**');
    let question;
    let answer;

    if (answerIndex >= 0) {
      question = block.slice(0, answerIndex).replace(/^\d+\.\s*/, '').trim();
      answer = block.slice(answerIndex + '**Kunci:**'.length).trim();
    } else {
      const firstLineEnd = block.indexOf('\n');
      const statement = (firstLineEnd < 0 ? block : block.slice(0, firstLineEnd))
        .replace(/^\d+\.\s*/, '')
        .trim();
      const inlineAnswerStart = firstLineEnd < 0 ? statement.indexOf(': ') : -1;
      if (inlineAnswerStart > 0) {
        question = `${statement.slice(0, inlineAnswerStart)}: Tentukan peluang dan nilai yang diminta.`;
        answer = statement.slice(inlineAnswerStart + 2).trim();
      } else {
        question = statement;
        answer = firstLineEnd < 0 ? '' : block.slice(firstLineEnd + 1).trim();
      }
    }

    return { number, question, answer, chapter: getExerciseChapter(number) };
  });
}

export function parseMaterialsCourse(source) {
  const headingPattern = /^## BAB (\d+)\.\s+(.+)$/gm;
  const matches = [...source.matchAll(headingPattern)];
  const contentsEnd = source.indexOf('# BAGIAN C');
  const chapters = matches.map((match, index) => {
    const start = match.index + match[0].length;
    const nextHeading = matches[index + 1]?.index;
    const end = nextHeading ?? (contentsEnd > start ? contentsEnd : source.length);
    const markdown = source.slice(start, end).trim();
    const codes = [...markdown.matchAll(/^\s*>?\s*\*\*(?:🎨\s*)?(?:PERINTAH VISUALISASI\s*)?(V\d{2}[a-z]?)\s*—/gm)]
      .map((item) => item[1])
      .filter((code, codeIndex, allCodes) => (
        visualizationTitles[code] && allCodes.indexOf(code) === codeIndex
      ));

    return {
      number: Number(match[1]),
      title: match[2].trim(),
      markdown,
      visualizations: codes.map((code) => ({ code, title: visualizationTitles[code] })),
    };
  });

  return { chapters, exercises: parseExercises(source) };
}
