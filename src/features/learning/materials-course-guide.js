import courseMarkdown from '../../../Materi_Probabilitas_dan_Statistika.md?raw';
import { formatMathMarkup } from '../../utils/math-text.js';
import { parseMaterialsCourse } from './materials-course-data.js';
import './materials-course-guide.css';

const course = parseMaterialsCourse(courseMarkdown);
const quickChecks = {
  1: { question: 'Apa perbedaan statistika deskriptif dan inferensial?', answer: 'Deskriptif merangkum data yang diamati; inferensial menyimpulkan populasi dari sampel.' },
  2: { question: 'Survei memilih beberapa kecamatan secara acak, lalu semua puskesmas di sana diteliti. Metode apa yang dipakai?', answer: 'Cluster sampling: pilih beberapa kelompok, lalu teliti semua anggota kelompok terpilih.' },
  3: { question: 'Untuk data 70, 75, 80, 80, 85, 90, 95, berapa median dan modusnya?', answer: 'Median = 80 dan modus = 80.' },
  4: { question: 'Jika P(A)=0,5, P(B)=0,4, dan P(A∩B)=0,25, berapa P(A∪B)?', answer: 'P(A∪B)=0,5+0,4−0,25=0,65.' },
  5: { question: 'Dua koin dilempar. X adalah banyak sisi Angka. Berapa P(X=1)?', answer: 'Ruang sampel {AA, AG, GA, GG}; dua dari empat hasil memiliki tepat satu Angka, jadi P(X=1)=0,5.' },
  6: { question: 'Dalam 8 percobaan dengan p=0,1, bagaimana menghitung peluang tepat 2 sukses?', answer: 'Binomial: C(8,2)(0,1)²(0,9)⁶ ≈ 0,1488.' },
  7: { question: 'X uniform pada [10,20]. Berapa P(12≤X≤16)?', answer: '(16−12)/(20−10)=0,40.' },
  8: { question: 'X~N(70,10²). Berapa skor Z untuk X=85?', answer: 'Z=(85−70)/10=1,5.' },
  9: { question: 'Sebutkan dua syarat pendekatan Binomial ke Normal.', answer: 'np≥5 dan n(1−p)≥5.' },
  10: { question: 'Soal menyebut pengambilan tanpa pengembalian dari populasi terbatas. Distribusi apa yang cocok?', answer: 'Distribusi Hipergeometrik.' },
};

const chapterFeatures = {
  1: [['AI Solver', 'solver'], ['Quiz & evaluasi', 'quiz']],
  2: [['Simulasi dadu', 'dice'], ['Laboratorium bola', 'balls']],
  3: [['AI Solver', 'solver'], ['Quiz & evaluasi', 'quiz']],
  4: [['Simulasi dadu', 'dice'], ['Laboratorium koin', 'coin']],
  5: [['Distribusi diskrit', 'distributions'], ['Distribusi kontinu', 'continuous']],
  6: [['Distribusi diskrit', 'distributions']],
  7: [['Distribusi kontinu', 'continuous']],
  8: [['Distribusi kontinu', 'continuous']],
  9: [['Distribusi diskrit', 'distributions'], ['Distribusi kontinu', 'continuous']],
  10: [['Semua eksperimen', 'dice'], ['AI Solver', 'solver']],
};

const featureLabels = {
  dice: 'Simulasi dadu',
  coin: 'Laboratorium koin',
  balls: 'Laboratorium bola',
  distributions: 'Distribusi diskrit',
  continuous: 'Distribusi kontinu',
  solver: 'AI Solver',
  quiz: 'Quiz & evaluasi',
};

const figureReading = {
  V00: 'Sampel adalah bagian kecil dari populasi yang dipakai untuk memahami keseluruhan.',
  V01: 'Stratified mengambil wakil dari setiap strata; cluster memilih beberapa kelompok utuh.',
  V02: 'Mean memakai semua nilai, median berada di tengah, dan modus paling sering muncul.',
  V03: 'Kotak Q1–Q3 memuat separuh data bagian tengah; panjangnya adalah IQR.',
  'V03b': 'Kedua kelompok punya mean 8, tetapi kelompok A menyebar lebih lebar.',
  V04: 'Irisan dikurangi sekali agar hasil yang masuk A dan B tidak terhitung dua kali.',
  V05: 'Peluang jalur dikalikan, lalu kontribusi pemasok dibagi peluang seluruh barang cacat.',
  V06: 'Jumlah tinggi batang PMF sama dengan 1 karena mencakup semua nilai X.',
  V07: 'Peluang variabel kontinu adalah luas di bawah kurva pada interval yang ditanya.',
  V08: 'Daerah x=1 sampai x=2 memiliki luas 7/27 ≈ 0,2593.',
  'V08b': 'Jumlahkan nilai sel per baris atau kolom untuk memperoleh distribusi marginal.',
  V09: 'Batang x=2 menunjukkan P(X=2)≈0,1488 untuk n=8 dan p=0,10.',
  'V09b': 'Multinomial menghitung cara membagi percobaan ke beberapa kategori.',
  V10: 'Tanpa pengembalian, komposisi dan peluang berubah setiap kali objek diambil.',
  V11: 'Peluang sukses pertama makin kecil ketika harus menunggu lebih lama.',
  V12: 'Sukses ke-3 pada percobaan ke-7 berarti ada dua sukses pada enam percobaan awal.',
  V13: 'Untuk λ=3, peluang tepat dua kejadian adalah sekitar 0,2240.',
  V14: 'Pada Uniform, peluang sama dengan panjang interval terpilih dibagi panjang total.',
  V15: 'Sekitar 68%, 95%, dan 99,7% data berada dalam satu, dua, dan tiga simpangan baku.',
  V16: 'Peluang kiri memakai Φ(z), peluang kanan 1−Φ(z), dan peluang antara selisih Φ.',
  V17: 'Standardisasi mengubah X=85 menjadi Z=1,5; ekor kanan luasnya 0,0668.',
  V18: 'Rata-rata sampel lebih rapat karena standard error σ/√n lebih kecil.',
  V19: 'Batang diskrit x=25 menempati interval kontinu 24,5 sampai 25,5.',
  V20: 'Kurva Normal mendekati bentuk Binomial saat syarat pendekatan terpenuhi.',
  V21: 'Mulai dari jenis variabel dan kondisi percobaan sebelum memilih distribusi.',
  V22: 'Bentuk PMF membantu membedakan distribusi diskrit dan kondisi pemakaiannya.',
};

const visualIds = {
  1: ['V00'],
  2: ['V01'],
  3: ['V02', 'V03', 'V03b'],
  4: ['V04', 'V05'],
  5: ['V06', 'V07', 'V08', 'V08b'],
  6: ['V09', 'V09b', 'V10', 'V11', 'V12', 'V13'],
  7: ['V14'],
  8: ['V15', 'V16', 'V17', 'V18'],
  9: ['V19', 'V20'],
  10: ['V21', 'V22'],
};

const courseParts = [
  {
    number: 1,
    title: 'Fondasi statistika',
    description: 'Kenali data, cara mengambil sampel, dan cara merangkum data.',
    chapters: [1, 2, 3],
  },
  {
    number: 2,
    title: 'Peluang dan peubah acak',
    description: 'Pahami kejadian, aturan peluang, dan cara peluang dijelaskan lewat variabel.',
    chapters: [4, 5],
  },
  {
    number: 3,
    title: 'Distribusi peluang',
    description: 'Pelajari distribusi diskrit dan kontinu, termasuk distribusi Normal.',
    chapters: [6, 7, 8, 9],
  },
  {
    number: 4,
    title: 'Ringkasan dan latihan',
    description: 'Gunakan panduan memilih distribusi, lalu uji pemahaman dengan latihan.',
    chapters: [10],
    exercises: true,
  },
];

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function renderInline(text) {
  let html = escapeHtml(text);
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  html = formatMathMarkup(html);
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return html;
}

function removeVisualInstructions(markdown) {
  let skipping = false;
  return markdown.split(/\r?\n/).filter((line) => {
    if (/PERINTAH VISUALISASI/.test(line)) {
      skipping = true;
      return false;
    }
    if (skipping && /^\s*>/.test(line)) return false;
    if (skipping && !line.trim()) {
      skipping = false;
      return false;
    }
    skipping = false;
    return true;
  }).join('\n');
}

function splitTableRow(line) {
  const cells = [];
  let cell = '';
  let escaped = false;
  for (const character of line.trim().replace(/^\|/, '').replace(/\|$/, '')) {
    if (character === '|' && !escaped) {
      cells.push(cell.trim());
      cell = '';
    } else {
      cell += character;
    }
    escaped = character === '\\' && !escaped;
    if (character !== '\\') escaped = false;
  }
  cells.push(cell.trim());
  return cells;
}

function renderTable(lines) {
  const rows = lines.map(splitTableRow);
  const [headers, ...body] = rows;
  const filteredBody = body.filter((row) => !row.every((cell) => /^:?-{3,}:?$/.test(cell)));
  return `<div class="course-guide__table-wrap"><table><thead><tr>${headers.map((cell) => `<th scope="col">${renderInline(cell)}</th>`).join('')}</tr></thead><tbody>${filteredBody.map((row) => `<tr>${headers.map((_, index) => `<td>${renderInline(row[index] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function renderCourseMarkdown(markdown) {
  const lines = removeVisualInstructions(markdown).split(/\r?\n/);
  const output = [];
  let paragraph = [];
  let listType = '';
  let formula = [];

  const flushParagraph = () => {
    if (paragraph.length) output.push(`<p>${renderInline(paragraph.join(' '))}</p>`);
    paragraph = [];
  };
  const closeList = () => {
    if (listType) output.push(`</${listType}>`);
    listType = '';
  };

  for (let index = 0; index < lines.length; index += 1) {
    const raw = lines[index];
    const line = raw.trim();
    if (!line) {
      flushParagraph();
      closeList();
      continue;
    }
    if (line.startsWith('|')) {
      flushParagraph();
      closeList();
      const tableLines = [];
      while (index < lines.length && lines[index].trim().startsWith('|')) {
        tableLines.push(lines[index].trim());
        index += 1;
      }
      index -= 1;
      if (tableLines.length > 1) output.push(renderTable(tableLines));
      continue;
    }
    if (line.startsWith('>')) {
      flushParagraph();
      closeList();
      const quote = [];
      while (index < lines.length && lines[index].trim().startsWith('>')) {
        quote.push(lines[index].trim().replace(/^>\s?/, ''));
        index += 1;
      }
      index -= 1;
      output.push(`<aside class="course-guide__callout">${quote.map((item) => `<p>${renderInline(item)}</p>`).join('')}</aside>`);
      continue;
    }
    if (line === '\\[' || line.startsWith('\\[')) {
      flushParagraph();
      closeList();
      formula = [line.replace(/^\\\[/, '').replace(/\\\]$/, '')];
      if (line.endsWith('\\]')) {
        output.push(`<div class="course-guide__formula">${renderInline(formula.join(' '))}</div>`);
        formula = [];
      }
      continue;
    }
    if (formula.length) {
      if (line.endsWith('\\]')) {
        formula.push(line.replace(/\\\]$/, ''));
        output.push(`<div class="course-guide__formula">${renderInline(formula.join(' '))}</div>`);
        formula = [];
      } else formula.push(line);
      continue;
    }
    if (/^---+$/.test(line)) {
      flushParagraph();
      closeList();
      continue;
    }
    const heading = line.match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      closeList();
      const level = Math.min(4, Number(heading[1].length) + 1);
      output.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
      continue;
    }
    const bullet = line.match(/^[-*]\s+(.+)$/);
    const numbered = line.match(/^\d+[.)]\s+(.+)$/);
    if (bullet || numbered) {
      flushParagraph();
      const nextListType = bullet ? 'ul' : 'ol';
      if (listType !== nextListType) {
        closeList();
        listType = nextListType;
        output.push(`<${listType}>`);
      }
      output.push(`<li>${renderInline((bullet ?? numbered)[1])}</li>`);
      continue;
    }
    closeList();
    paragraph.push(line);
  }
  flushParagraph();
  closeList();
  if (formula.length) output.push(`<div class="course-guide__formula">${renderInline(formula.join(' '))}</div>`);
  return output.join('');
}

function svgText(x, y, text, className = '') {
  return `<text x="${x}" y="${y}" class="${className}">${escapeHtml(text)}</text>`;
}

function svgCircle(x, y, radius, className = 'guide-blue') {
  return `<circle cx="${x}" cy="${y}" r="${radius}" class="${className}"/>`;
}

function chartAxes(xLabel = 'Nilai', yLabel = 'Peluang') {
  return `<path class="guide-axis" d="M56 20V210H598"/>${svgText(305, 244, xLabel, 'guide-axis-label')}${svgText(18, 30, yLabel, 'guide-axis-label')}`;
}

function barSeries(values, options = {}) {
  const { x = 70, width = 500, base = 205, maxHeight = 145, highlight = -1, labels = true } = options;
  const maximum = Math.max(...values);
  const step = width / values.length;
  return values.map((value, index) => {
    const height = Math.max(2, value / maximum * maxHeight);
    const barClass = index === highlight ? 'guide-red' : index === Math.floor(values.length / 2) ? 'guide-gold' : 'guide-blue';
    const label = labels ? svgText(x + index * step + step / 2, base + 19, String(index), 'guide-small') : '';
    return `<rect x="${(x + index * step + step * .2).toFixed(1)}" y="${(base - height).toFixed(1)}" width="${(step * .58).toFixed(1)}" height="${height.toFixed(1)}" rx="3" class="${barClass}"/>${label}`;
  }).join('');
}

function curvePath(fn, xMin, xMax, x = 58, width = 530, base = 205, height = 150, steps = 80) {
  return Array.from({ length: steps + 1 }, (_, index) => {
    const value = xMin + (xMax - xMin) * index / steps;
    const px = x + index / steps * width;
    const py = base - Math.max(0, fn(value)) * height;
    return `${index ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`;
  }).join(' ');
}

function normalDensity(x, mu = 0, sigma = 1) {
  return Math.exp(-0.5 * ((x - mu) / sigma) ** 2);
}

function binomialValues(n, p) {
  const values = [];
  let combination = 1;
  for (let k = 0; k <= n; k += 1) {
    if (k > 0) combination = combination * (n - k + 1) / k;
    values.push(combination * p ** k * (1 - p) ** (n - k));
  }
  return values;
}

function poissonValues(lambda, limit = 10) {
  const values = [];
  let probability = Math.exp(-lambda);
  for (let k = 0; k <= limit; k += 1) {
    if (k > 0) probability *= lambda / k;
    values.push(probability);
  }
  return values;
}

function visualizationSvg(code, state = {}) {
  let body = chartAxes();

  if (code === 'V00') {
    const dots = Array.from({ length: 40 }, (_, index) => {
      const angle = index * 2.4;
      const radius = Math.sqrt(index / 39) * 70;
      const x = 177 + Math.cos(angle) * radius;
      const y = 116 + Math.sin(angle) * radius;
      return svgCircle(x.toFixed(1), y.toFixed(1), 3.2, index < 7 ? 'guide-red' : 'guide-gray');
    }).join('');
    body = `<circle cx="177" cy="116" r="95" class="guide-population"/>${dots}<circle cx="177" cy="116" r="36" class="guide-sample-ring"/>${svgText(315, 80, 'Populasi mahasiswa', 'guide-label')}${svgText(315, 105, 'Sampel: 40 mahasiswa', 'guide-label')}${svgText(315, 150, 'Ringkas sampel → deskriptif', 'guide-small')}${svgText(315, 174, 'Simpulkan populasi → inferensial', 'guide-small')}${svgText(177, 235, 'Titik merah = anggota sampel', 'guide-small')}`;
  } else if (code === 'V01') {
    const panels = [
      { title: 'Simple Random', group: 'simple', x: 8 },
      { title: 'Stratified', group: 'stratified', x: 220 },
      { title: 'Cluster', group: 'cluster', x: 432 },
    ];
    body = panels.map((panel) => {
      let dots = '';
      for (let row = 0; row < 6; row += 1) {
        for (let column = 0; column < 10; column += 1) {
          const index = row * 10 + column;
          const selected = panel.group === 'simple'
            ? index % 6 === 0 || index === 59
            : panel.group === 'stratified'
              ? column < 3
              : column < 4 || column > 6;
          dots += `<circle cx="${panel.x + 14 + column * 17}" cy="${57 + row * 22}" r="3.3" class="guide-dot${selected ? ' sampled' : ''}" data-sample-group="${panel.group}" data-dot-index="${index}"/>`;
        }
      }
      const guides = panel.group === 'stratified'
        ? [75, 119, 163].map((y) => `<path d="M${panel.x + 4} ${y}H${panel.x + 194}" class="guide-dashed"/>`).join('')
        : panel.group === 'cluster'
          ? [panel.x + 68, panel.x + 128].map((x) => `<path d="M${x} 42V176" class="guide-dashed"/>`).join('')
          : '';
      return `<rect x="${panel.x}" y="38" width="202" height="144" rx="10" class="guide-panel"/>${guides}${dots}${svgText(panel.x + 101, 205, panel.title, 'guide-label')}`;
    }).join('');
  } else if (code === 'V02') {
    const values = [70, 75, 80, 80, 85, 90, 95];
    const bars = values.map((value, index) => {
      const x = 87 + index * 70;
      const height = (value - 60) * 4;
      return `<rect x="${x}" y="${205 - height}" width="42" height="${height}" rx="3" class="${value === 80 ? 'guide-gold' : 'guide-blue'}"/>${svgText(x + 21, 223, String(value), 'guide-small')}`;
    }).join('');
    body = `${chartAxes('Nilai data', 'Nilai')}${bars}<path d="M65 116H588" class="guide-mean-line"/><path d="M65 125H588" class="guide-median-line"/>${svgText(420, 108, 'Mean ≈ 82,14', 'guide-red-text')}${svgText(420, 140, 'Median = modus = 80', 'guide-gold-text')}`;
  } else if (code === 'V03') {
    const positions = [60, 62, 65, 68, 70, 72, 75, 78, 80, 85, 90].map((value) => 80 + (value - 60) / 30 * 470);
    body = `<path d="M80 160H550" class="guide-axis"/><rect x="${80 + 5 / 30 * 470}" y="125" width="${15 / 30 * 470}" height="70" rx="7" class="guide-box"/>${positions.map((x, index) => svgCircle(x.toFixed(1), 160, 5, index === 2 || index === 5 || index === 8 ? 'guide-red' : 'guide-blue')).join('')}${svgText(158, 111, 'Q1=65', 'guide-red-text')}${svgText(268, 111, 'Q2=72', 'guide-red-text')}${svgText(394, 111, 'Q3=80', 'guide-red-text')}${[60, 65, 72, 80, 90].map((v) => svgText(80 + (v - 60) / 30 * 470, 190, String(v), 'guide-small')).join('')}${svgText(315, 228, '50% data berada di dalam kotak (IQR = 15)', 'guide-small')}`;
  } else if (code === 'V03b') {
    const x = (value) => 80 + (value - 4) / 8 * 470;
    body = `<path d="M80 85H550M80 160H550" class="guide-axis"/>${[4, 6, 8, 10, 12].map((v) => svgCircle(x(v), 85, 6, 'guide-blue')).join('')}${[7, 8, 8, 8, 9].map((v, i) => svgCircle(x(v) + i * 2, 160, 6, i > 0 && i < 4 ? 'guide-gold' : 'guide-blue')).join('')}<path d="M${x(8)} 45V190" class="guide-mean-line"/>${svgText(48, 89, 'A', 'guide-label')}${svgText(48, 164, 'B', 'guide-label')}${svgText(405, 56, 'Mean keduanya = 8', 'guide-red-text')}${svgText(315, 222, 'Data A: 4, 6, 8, 10, 12 · s ≈ 3,16  |  Data B: 7, 8, 8, 8, 9 · s ≈ 0,71', 'guide-small')}`;
  } else if (code === 'V04') {
    body = `<rect x="50" y="24" width="540" height="180" rx="16" class="guide-panel"/><circle cx="260" cy="112" r="70" class="guide-venn-a"/><circle cx="360" cy="112" r="70" class="guide-venn-b"/>${svgText(205, 115, 'A', 'guide-label')}${svgText(410, 115, 'B', 'guide-label')}${svgText(287, 117, 'A∩B', 'guide-red-text')}${svgText(320, 236, 'P(A∪B) = 0,60 + 0,50 − 0,30 = 0,80', 'guide-label')}`;
  } else if (code === 'V05') {
    body = `<path d="M88 118H170M170 58H270M170 118H270M170 178H270M270 58H385M270 118H385M270 178H385" class="guide-tree-line"/>${svgCircle(82, 118, 17, 'guide-gold')}${svgText(82, 123, 'Stok', 'guide-tiny')}${[['X', '50%', '1%', '0,005', 58], ['Y', '30%', '2%', '0,006', 118], ['Z', '20%', '3%', '0,006', 178]].map(([name, weight, defect, contribution, y]) => `${svgCircle(170, Number(y), 17, 'guide-blue')}${svgText(170, Number(y) + 4, name, 'guide-label')}${svgText(217, Number(y) - 6, weight, 'guide-small')}${svgCircle(270, Number(y), 16, 'guide-red')}${svgText(270, Number(y) + 4, 'C', 'guide-label')}${svgText(310, Number(y) - 6, `cacat ${defect}`, 'guide-small')}${svgText(410, Number(y) + 4, contribution, name === 'Z' ? 'guide-red-text' : 'guide-small')}`).join('')}${svgText(510, 110, 'P(Z|cacat)', 'guide-small')}${svgText(520, 132, '≈0,353', 'guide-red-text')}`;
  } else if (code === 'V06') {
    body = `${chartAxes('Banyak paket sukses (X)', 'P(X=x)')}${barSeries([1, 3, 3, 1], { highlight: 1 })}${svgText(350, 42, '1/8 · 3/8 · 3/8 · 1/8', 'guide-label')}`;
  } else if (code === 'V07' || code === 'V15' || code === 'V17') {
    const curve = curvePath((x) => normalDensity(x), -3.5, 3.5);
    const highlight = code === 'V17'
      ? '<path d="M468 205C487 188 495 143 516 110C536 79 558 65 588 58L588 205Z" class="guide-area-red"/>'
      : code === 'V15'
        ? '<path d="M218 205C242 174 260 89 320 58C380 89 398 174 422 205Z" class="guide-area"/><path d="M166 205C190 180 240 66 320 58C400 66 450 180 474 205Z" class="guide-area-red" fill-opacity=".18"/><path d="M118 205C150 170 220 45 320 58C420 45 490 170 522 205Z" class="guide-area-red" fill-opacity=".08"/>'
        : '<path d="M218 205C242 174 260 89 320 58C380 89 398 174 422 205Z" class="guide-area"/>';
    body = `${chartAxes(code === 'V17' ? 'Nilai X · Z=(X−70)/10' : 'Nilai Z', 'Kepadatan')}${highlight}<path d="${curve}" class="guide-curve"/>${svgText(85, 42, code === 'V17' ? 'N(70,10²)' : code === 'V15' ? `μ=${state.mu ?? 0} · σ=${state.sigma ?? 1}` : 'Total luas = 1', 'guide-label')}${svgText(360, 92, code === 'V17' ? 'P(X>85)=0,0668' : code === 'V15' ? '68% · 95% · 99,7%' : 'Luas = peluang', 'guide-red-text')}`;
  } else if (code === 'V08') {
    const curve = curvePath((x) => (x * x) / 9, 0, 3);
    body = `${chartAxes('x', 'f(x)')}<path d="M235 205C266 196 291 165 320 135C348 106 380 73 411 55L411 205Z" class="guide-area"/><path d="${curve}" class="guide-curve"/>${svgText(332, 76, 'f(x)=x²/9', 'guide-label')}${svgText(360, 108, 'Luas = 7/27 ≈ 0,2593', 'guide-red-text')}`;
  } else if (code === 'V08b') {
    const cells = [[0, 0, .3], [0, .6, 0], [.1, 0, 0]];
    body = `${['Y=0', 'Y=1', 'Y=2'].map((label, index) => svgText(190 + index * 100, 54, label, 'guide-small')).join('')}${cells.map((row, r) => row.map((value, c) => `<rect x="${170 + c * 100}" y="${68 + r * 42}" width="90" height="36" rx="4" class="${value ? 'guide-blue' : 'guide-panel'}" opacity="${value ? .25 + value : 1}"/>${svgText(215 + c * 100, 91 + r * 42, value ? value.toFixed(1).replace('.', ',') : '0', 'guide-small')}`).join('') + svgText(94, 91 + r * 42, `X=${r}`, 'guide-label') + svgText(500, 91 + r * 42, `g=${[.3, .6, .1][r].toFixed(1).replace('.', ',')}`, 'guide-small')).join('')}${svgText(300, 228, 'Sel bernilai nol tidak mungkin terjadi karena X + Y = 2.', 'guide-small')}`;
  } else if (code === 'V09' || code === 'V11' || code === 'V13') {
    const values = code === 'V09'
      ? binomialValues(state.n ?? 8, state.p ?? .1)
      : code === 'V11'
        ? Array.from({ length: 12 }, (_, index) => (1 - .2) ** index * .2)
        : poissonValues(state.lambda ?? 3, 10);
    const target = code === 'V09' ? (state.target ?? 2) : code === 'V11' ? 3 : (state.target ?? 2);
    const targetProbability = values[target] ?? 0;
    body = `${chartAxes(code === 'V11' ? 'Percobaan sukses pertama' : 'Jumlah kejadian (x)', 'Peluang')}${barSeries(values, { highlight: target })}${svgText(345, 42, code === 'V09' ? `n=${state.n ?? 8} · p=${(state.p ?? .1).toLocaleString('id-ID', { maximumFractionDigits: 2 })} · P(X=${target})=${targetProbability.toLocaleString('id-ID', { maximumFractionDigits: 4 })}` : code === 'V11' ? 'p=0,20 · P(X=4)=0,1024' : `λ=${(state.lambda ?? 3).toLocaleString('id-ID', { maximumFractionDigits: 1 })} · P(X=${target})=${targetProbability.toLocaleString('id-ID', { maximumFractionDigits: 4 })}`, 'guide-label')}`;
  } else if (code === 'V09b' || code === 'V10') {
    const colors = code === 'V09b'
      ? [...Array(3).fill('guide-blue'), ...Array(2).fill('guide-red'), 'guide-green']
      : [...Array(4).fill('guide-red'), ...Array(6).fill('guide-blue')];
    body = `${colors.map((color, index) => svgCircle(92 + (index % 5) * 83, 75 + Math.floor(index / 5) * 73, 24, color)).join('')}${svgText(400, 85, code === 'V09b' ? '3 motor · 2 mobil · 1 umum' : '4 cacat dari 10 komponen')}${svgText(400, 120, code === 'V09b' ? 'P = 6!/(3!2!1!) × 0,5³ × 0,2² × 0,3' : 'Ambil 3 tanpa pengembalian')}${svgText(400, 152, code === 'V09b' ? '= 0,09' : 'P(tepat 2 cacat) = 0,30', 'guide-red-text')}`;
  } else if (code === 'V12') {
    body = `${Array.from({ length: 7 }, (_, index) => `<rect x="${58 + index * 75}" y="88" width="58" height="60" rx="9" class="${index === 6 ? 'guide-green' : index < 2 ? 'guide-blue' : 'guide-panel'}"/>${svgText(87 + index * 75, 124, String(index + 1), index === 6 ? 'guide-label-light' : 'guide-label')}`).join('')}${svgText(245, 58, 'Sebelum sukses ke-3: pilih 2 sukses dari 6', 'guide-label')}${svgText(305, 190, 'C(6,2) × 0,4³ × 0,6⁴ = 0,1244', 'guide-red-text')}`;
  } else if (code === 'V14') {
    const lower = state.lower ?? 10;
    const upper = state.upper ?? 20;
    const start = state.start ?? 12;
    const end = state.end ?? 16;
    const left = 100 + (start - lower) / (upper - lower) * 420;
    const right = 100 + (end - lower) / (upper - lower) * 420;
    const area = (end - start) / (upper - lower);
    body = `${chartAxes('Nilai X (menit)', 'f(x)')}<rect x="${left}" y="72" width="${Math.max(0, right - left)}" height="133" class="guide-area"/><path d="M80 205H100V72H520V205H560" class="guide-curve"/>${svgText(280, 48, `U(${lower},${upper}) · tinggi = ${(1 / (upper - lower)).toLocaleString('id-ID', { maximumFractionDigits: 2 })}`, 'guide-label')}${svgText(300, 116, `Luas = ${area.toLocaleString('id-ID', { maximumFractionDigits: 4 })}`, 'guide-red-text')}${svgText(left, 226, String(start), 'guide-small')}${svgText(right, 226, String(end), 'guide-small')}`;
  } else if (code === 'V16') {
    const panels = [{ x: 28, mode: 'left' }, { x: 232, mode: 'right' }, { x: 436, mode: 'middle' }];
    body = panels.map(({ x, mode }) => {
      const path = curvePath((v) => normalDensity(v), -3, 3, x + 12, 168, 184, 104, 40);
      const area = mode === 'left'
        ? `<path d="M${x + 12} 184C${x + 25} 177 ${x + 31} 140 ${x + 49} 111C${x + 62} 90 ${x + 74} 82 ${x + 83} 80L${x + 83} 184Z" class="guide-area"/>`
        : mode === 'right'
          ? `<path d="M${x + 111} 80C${x + 137} 91 ${x + 153} 132 ${x + 180} 184H${x + 180}V184H${x + 111}Z" class="guide-area-red"/>`
          : `<path d="M${x + 71} 103C${x + 78} 89 ${x + 85} 81 ${x + 96} 80C${x + 108} 82 ${x + 117} 94 ${x + 125} 111L${x + 125} 184H${x + 71}Z" class="guide-area"/>`;
      return `${area}<path d="${path}" class="guide-curve-small"/>${svgText(x + 90, 218, mode === 'left' ? 'P(X<x)' : mode === 'right' ? 'P(X>x)' : 'P(a<X<b)', 'guide-small')}`;
    }).join('');
  } else if (code === 'V18') {
    const n = state.n ?? 16;
    const se = 2 / Math.sqrt(n);
    const individual = curvePath((x) => normalDensity(x, 0, 1.8), -4, 4);
    const sample = curvePath((x) => normalDensity(x, 0, se / 2), -4, 4);
    body = `${chartAxes('X̄', 'Kepadatan')}<path d="${individual}" class="guide-curve-muted"/><path d="${sample}" class="guide-curve"/>${svgText(90, 42, 'Data individu: σ=2', 'guide-small')}${svgText(367, 42, `Rata-rata n=${n}: SE=${se.toLocaleString('id-ID', { maximumFractionDigits: 2 })}`, 'guide-label')}${svgText(359, 80, `SE = 2/√${n}`, 'guide-red-text')}`;
  } else if (code === 'V19' || code === 'V20') {
    const n = code === 'V20' ? (state.n ?? 200) : 30;
    const p = code === 'V20' ? (state.p ?? .1) : .1;
    const values = binomialValues(n, p);
    const maxIndex = values.length - 1;
    const displayStep = n > 100 ? 2 : 1;
    const startIndex = code === 'V20' ? Math.max(0, Math.floor(n * p - 12)) : 0;
    const endIndex = code === 'V20' ? Math.min(maxIndex, Math.ceil(n * p + 16)) : Math.min(maxIndex, 30);
    const bars = values.map((value, index) => {
      if (index < startIndex || index > endIndex || index % displayStep !== 0) return '';
      const plotCount = endIndex - startIndex + 1;
      const x = 68 + (index - startIndex) / Math.max(1, plotCount - 1) * 530;
      const height = value / Math.max(...values) * 126;
      return `<rect x="${x}" y="${205 - height}" width="${Math.max(4, 530 / Math.max(1, plotCount) * .58)}" height="${height}" class="${code === 'V20' && index >= (state.threshold ?? 25) ? 'guide-red' : 'guide-blue'}"/>`;
    }).join('');
    const mu = n * p;
    const sigma = Math.sqrt(n * p * (1 - p));
    const normal = curvePath((x) => normalDensity(x, mu, sigma), startIndex, endIndex, 58, 530, 205, 120);
    const threshold = state.threshold ?? 25;
    const boundary = 58 + (threshold - .5 - startIndex) / Math.max(1, endIndex - startIndex) * 530;
    body = `${chartAxes('Jumlah produk (x)', 'Peluang')}${bars}<path d="${normal}" class="guide-curve"/><path d="M${boundary} 30V208" class="guide-boundary"/>${svgText(80, 38, `Bin(${n}; ${p.toLocaleString('id-ID', { maximumFractionDigits: 2 })}) ≈ Normal(${mu.toLocaleString('id-ID', { maximumFractionDigits: 2 })}; ${sigma.toLocaleString('id-ID', { maximumFractionDigits: 3 })})`, 'guide-label')}${svgText(398, 77, code === 'V19' ? 'Batas 24,5 untuk X≥25' : `n·p=${n*p} · n(1−p)=${(n*(1-p)).toLocaleString('id-ID', { maximumFractionDigits: 1 })}`, 'guide-red-text')}`;
  } else if (code === 'V21') {
    body = `<rect x="226" y="18" width="190" height="36" rx="8" class="guide-blue"/>${svgText(321, 42, 'Tentukan jenis variabel', 'guide-label-light')}<path d="M321 54V78M321 78H162V100M321 78H480V100" class="guide-tree-line"/><rect x="76" y="100" width="172" height="40" rx="8" class="guide-panel"/><rect x="394" y="100" width="172" height="40" rx="8" class="guide-panel"/>${svgText(162, 125, 'Diskrit: hitung', 'guide-label')}${svgText(480, 125, 'Kontinu: ukur', 'guide-label')}${[['Binomial', 64], ['Geometrik / Poisson', 169], ['Uniform / Normal', 276], ['Hipergeometrik', 383], ['Binomial Negatif', 490]].map(([label, x]) => `<rect x="${x}" y="168" width="98" height="30" rx="7" class="guide-gold"/>${svgText(Number(x) + 49, 188, label, 'guide-tiny')}`).join('')}`;
  } else if (code === 'V22') {
    const labels = ['Binomial', 'Multinomial', 'Hypergeo.', 'Geometrik', 'Negatif', 'Poisson'];
    body = labels.map((label, index) => {
      const x = 8 + index * 101;
      const heights = [[22, 38, 58, 38, 22], [28, 48, 24, 42, 18], [18, 35, 54, 29, 12], [65, 43, 29, 19, 12], [16, 25, 41, 52, 60], [12, 30, 55, 39, 20]][index];
      return `<rect x="${x}" y="34" width="92" height="154" rx="8" class="guide-panel"/>${heights.map((height, bar) => `<rect x="${x + 12 + bar * 13}" y="${155 - height}" width="10" height="${height}" class="${bar === 2 ? 'guide-red' : 'guide-blue'}"/>`).join('')}${svgText(x + 46, 176, label, 'guide-tiny')}`;
    }).join('');
  }

  return `<svg class="course-guide__svg" viewBox="0 0 640 260" role="img" aria-label="${escapeHtml(figureReading[code] ?? '')}">${body}</svg>`;
}

function renderVisualization(visualization) {
  const { code, title } = visualization;
  let controls = '';
  if (code === 'V01') {
    controls = '<button type="button" class="course-guide__sample-again">Ambil sampel lagi</button>';
  } else if (code === 'V02') {
    controls = '<label class="course-guide__control">Ubah data ke-7 <input type="range" min="50" max="200" value="95" data-outlier><output data-outlier-result>Mean ≈ 82,14 · Median = 80</output></label>';
  } else if (code === 'V05') {
    controls = '<div class="course-guide__range-controls"><label>X (%) <input type="range" min="0" max="100" value="1" data-bayes-x></label><label>Y (%) <input type="range" min="0" max="100" value="2" data-bayes-y></label><label>Z (%) <input type="range" min="0" max="100" value="3" data-bayes-z></label><output data-bayes-result>P(Z|cacat) ≈ 0,353</output></div>';
  } else if (code === 'V08') {
    controls = '<div class="course-guide__range-controls"><label>a <input type="range" min="0" max="20" value="10" data-area-start></label><label>b <input type="range" min="10" max="30" value="20" data-area-end></label><output data-area-result>Luas = 7/27 ≈ 0,2593</output></div>';
  } else if (code === 'V09') {
    controls = '<div class="course-guide__range-controls"><label>n <input type="range" min="1" max="50" value="8" data-binomial-n></label><label>p <input type="range" min="0" max="100" value="10" data-binomial-p></label><label>x <input type="range" min="0" max="8" value="2" data-binomial-x></label><output data-binomial-result>P(X=2)=0,1488 · mean=0,80</output></div>';
  } else if (code === 'V10') {
    controls = '<button type="button" class="course-guide__sample-again" data-hypergeo>Ambil 3</button><output data-hypergeo-result>0 dari 0 simulasi tepat 2 cacat</output>';
  } else if (code === 'V13') {
    controls = '<label class="course-guide__control">Ubah λ <input type="range" min="5" max="150" value="30" data-poisson-lambda><output data-poisson-result>P(X=2) = 0,2240</output></label>';
  } else if (code === 'V14') {
    controls = '<div class="course-guide__range-controls"><label>c <input type="range" min="10" max="20" value="12" data-uniform-c></label><label>d <input type="range" min="10" max="20" value="16" data-uniform-d></label><output data-uniform-result>P(12≤X≤16)=0,4000</output></div>';
  } else if (code === 'V15') {
    controls = '<div class="course-guide__range-controls"><label>μ <input type="range" min="-30" max="30" value="0" data-normal-mu></label><label>σ <input type="range" min="5" max="20" value="10" data-normal-sigma></label><output data-normal-result>μ=0 · σ=1 · luas total=1</output></div>';
  } else if (code === 'V18') {
    controls = '<label class="course-guide__control">Ukuran sampel n <input type="range" min="1" max="100" value="16" data-sample-n><output data-sample-result>SE=2/√16=0,50</output></label>';
  } else if (code === 'V20') {
    controls = '<div class="course-guide__range-controls"><label>n <input type="range" min="10" max="500" value="200" data-normal-bin-n></label><label>p <input type="range" min="1" max="99" value="10" data-normal-bin-p></label><output data-normal-bin-result>np=20 · n(1-p)=180 · Syarat terpenuhi ✅</output></div>';
  } else if (code === 'V21') {
    controls = '<div class="course-guide__route-controls"><button type="button" data-route-choice="diskrit">Hasil dihitung</button><button type="button" data-route-choice="kontinu">Hasil diukur</button><output data-route-result>Pilih jenis variabel untuk membuka jalur distribusi.</output></div>';
  }
  return `<figure class="course-guide__visual" data-visual="${code}"><h4>${escapeHtml(code)} · ${escapeHtml(title)}</h4>${visualizationSvg(code)}<figcaption><strong>Cara membaca:</strong> ${escapeHtml(figureReading[code] ?? '')}</figcaption>${controls}</figure>`;
}

function renderChapter(chapter) {
  const quickCheck = quickChecks[chapter.number];
  const features = (chapterFeatures[chapter.number] ?? []).map(([label, route]) => (
    `<a class="course-guide__feature" href="#page-${route}">${escapeHtml(label)} →</a>`
  )).join('');
  const visualizations = (chapter.visualizations ?? [])
    .map(renderVisualization)
    .join('');
  return `
    <section class="course-guide__chapter" id="course-chapter-${chapter.number}">
      <header class="course-guide__chapter-heading">
        <span>Bab ${String(chapter.number).padStart(2, '0')}</span>
        <h2>${escapeHtml(chapter.title.replace(/^[A-Z0-9. ]+\.\s*/, ''))}</h2>
      </header>
      <div class="course-guide__prose">${renderCourseMarkdown(chapter.markdown)}</div>
      ${visualizations ? `<div class="course-guide__visual-grid">${visualizations}</div>` : ''}
      <section class="course-guide__try" aria-label="Coba sendiri">
        <h3>Coba sendiri</h3>
        <details><summary>${escapeHtml(quickCheck.question)}</summary><p>${escapeHtml(quickCheck.answer)}</p></details>
      </section>
      <nav class="course-guide__feature-links" aria-label="Fitur yang berkaitan">${features}</nav>
    </section>
  `;
}

function renderExercises(exercises) {
  return `
    <section class="course-guide__chapter course-guide__exercises" id="course-chapter-11">
      <header class="course-guide__chapter-heading">
        <span>Bab 11</span>
        <h2>Latihan dan kunci jawaban</h2>
      </header>
      <p class="course-guide__exercise-intro">Coba kerjakan setiap soal sebelum membuka kunci. Gunakan tautan bab untuk meninjau konsep terkait.</p>
      <div class="course-guide__exercise-list">
        ${exercises.map(({ number, question, answer, chapter }) => `
          <article class="course-guide__exercise">
            <h3>Soal ${number}</h3>
            <div class="course-guide__prose">${renderCourseMarkdown(question)}</div>
            <details>
              <summary>Lihat jawaban dan pembahasan</summary>
              <div class="course-guide__prose">${renderCourseMarkdown(answer)}</div>
              <button type="button" class="course-guide__chapter-link" data-guide-target="course-chapter-${chapter}">Bab terkait: ${chapter} →</button>
            </details>
          </article>
        `).join('')}
      </div>
    </section>
  `;
}

function renderCoursePart(part) {
  const chapters = course.chapters.filter(({ number }) => part.chapters.includes(number));
  return `
    <section class="course-guide__part" id="course-part-${part.number}" aria-labelledby="course-part-title-${part.number}">
      <header class="course-guide__part-heading">
        <span>Bagian ${String(part.number).padStart(2, '0')}</span>
        <h2 id="course-part-title-${part.number}">${escapeHtml(part.title)}</h2>
        <p>${escapeHtml(part.description)}</p>
      </header>
      ${chapters.map(renderChapter).join('')}
      ${part.exercises ? renderExercises(course.exercises) : ''}
    </section>
  `;
}

function shuffleSampling(svg) {
  const simple = new Set();
  while (simple.size < 10) simple.add(Math.floor(Math.random() * 60));
  const stratified = new Set();
  for (let row = 0; row < 6; row += 1) {
    const chosen = new Set();
    while (chosen.size < 3) chosen.add(Math.floor(Math.random() * 10));
    chosen.forEach((column) => stratified.add(row * 10 + column));
  }
  const clusters = new Set();
  const columns = new Set();
  while (columns.size < 2) columns.add(Math.floor(Math.random() * 10));
  for (let row = 0; row < 6; row += 1) {
    columns.forEach((column) => clusters.add(row * 10 + column));
  }
  svg.querySelectorAll('[data-dot-index]').forEach((dot) => {
    const index = Number(dot.dataset.dotIndex);
    const group = dot.dataset.sampleGroup;
    const selected = group === 'simple'
      ? simple.has(index)
      : group === 'stratified'
        ? stratified.has(index)
        : clusters.has(index);
    dot.classList.toggle('sampled', selected);
  });
}

function bindFigureControls(dialog) {
  dialog.addEventListener('input', (event) => {
    const target = event.target;
    const figure = target.closest('.course-guide__visual');
    if (!figure) return;
    if (target.matches('[data-outlier]')) {
      const values = [70, 75, 80, 80, 85, 90, Number(target.value)].sort((a, b) => a - b);
      const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
      const median = values[3];
      figure.querySelector('[data-outlier-result]').textContent = `Mean ≈ ${mean.toLocaleString('id-ID', { maximumFractionDigits: 2 })} · Median = ${median}`;
    }
    if (target.matches('[data-area-start], [data-area-end]')) {
      const start = Number(figure.querySelector('[data-area-start]').value) / 10;
      const end = Number(figure.querySelector('[data-area-end]').value) / 10;
      const lower = Math.min(start, end);
      const upper = Math.max(start, end);
      const area = (upper ** 3 - lower ** 3) / 27;
      figure.querySelector('[data-area-result]').textContent = `P(${lower.toLocaleString('id-ID')}≤X≤${upper.toLocaleString('id-ID')}) = ${area.toLocaleString('id-ID', { maximumFractionDigits: 4 })}`;
    }
    if (target.matches('[data-poisson-lambda]')) {
      const lambda = Number(target.value) / 10;
      const probability = Math.exp(-lambda) * lambda ** 2 / 2;
      figure.querySelector('[data-poisson-result]').textContent = `λ = ${lambda.toLocaleString('id-ID', { maximumFractionDigits: 1 })} · P(X=2) = ${probability.toLocaleString('id-ID', { maximumFractionDigits: 4 })}`;
      figure.querySelector('.course-guide__svg').outerHTML = visualizationSvg('V13', { lambda, target: 2 });
    }
    if (target.matches('[data-bayes-x], [data-bayes-y], [data-bayes-z]')) {
      const px = Number(figure.querySelector('[data-bayes-x]').value);
      const py = Number(figure.querySelector('[data-bayes-y]').value);
      const pz = Number(figure.querySelector('[data-bayes-z]').value);
      const weightX = .5 * px / 100;
      const weightY = .3 * py / 100;
      const weightZ = .2 * pz / 100;
      const total = weightX + weightY + weightZ;
      const posterior = total ? weightZ / total : 0;
      figure.querySelector('[data-bayes-result]').textContent = `P(cacat)=${total.toLocaleString('id-ID', { maximumFractionDigits: 4 })} · P(Z|cacat)=${posterior.toLocaleString('id-ID', { maximumFractionDigits: 3 })}`;
    }
    if (target.matches('[data-binomial-n], [data-binomial-p], [data-binomial-x]')) {
      const n = Number(figure.querySelector('[data-binomial-n]').value);
      const p = Number(figure.querySelector('[data-binomial-p]').value) / 100;
      const xInput = figure.querySelector('[data-binomial-x]');
      xInput.max = String(n);
      const x = Math.min(Number(xInput.value), n);
      xInput.value = String(x);
      const values = binomialValues(n, p);
      const probability = values[x] ?? 0;
      figure.querySelector('[data-binomial-result]').textContent = `P(X=${x})=${probability.toLocaleString('id-ID', { maximumFractionDigits: 4 })} · mean=${(n * p).toLocaleString('id-ID', { maximumFractionDigits: 2 })}`;
      figure.querySelector('.course-guide__svg').outerHTML = visualizationSvg('V09', { n, p, target: x });
    }
    if (target.matches('[data-uniform-c], [data-uniform-d]')) {
      const c = Number(figure.querySelector('[data-uniform-c]').value);
      let d = Number(figure.querySelector('[data-uniform-d]').value);
      if (d < c) d = c;
      const area = (d - c) / 10;
      figure.querySelector('[data-uniform-result]').textContent = `P(${c}≤X≤${d})=${area.toLocaleString('id-ID', { maximumFractionDigits: 4 })}`;
      figure.querySelector('.course-guide__svg').outerHTML = visualizationSvg('V14', { lower: 10, upper: 20, start: c, end: d });
    }
    if (target.matches('[data-normal-mu], [data-normal-sigma]')) {
      const mu = Number(figure.querySelector('[data-normal-mu]').value);
      const sigma = Number(figure.querySelector('[data-normal-sigma]').value) / 10;
      figure.querySelector('[data-normal-result]').textContent = `μ=${(mu / 10).toLocaleString('id-ID')} · σ=${sigma.toLocaleString('id-ID')} · luas total=1`;
      figure.querySelector('.course-guide__svg').outerHTML = visualizationSvg('V15', { mu: mu / 10, sigma });
    }
    if (target.matches('[data-sample-n]')) {
      const n = Number(target.value);
      const se = 2 / Math.sqrt(n);
      figure.querySelector('[data-sample-result]').textContent = `SE=2/√${n}=${se.toLocaleString('id-ID', { maximumFractionDigits: 3 })}`;
      figure.querySelector('.course-guide__svg').outerHTML = visualizationSvg('V18', { n });
    }
    if (target.matches('[data-normal-bin-n], [data-normal-bin-p]')) {
      const n = Number(figure.querySelector('[data-normal-bin-n]').value);
      const p = Number(figure.querySelector('[data-normal-bin-p]').value) / 100;
      const np = n * p;
      const nq = n * (1 - p);
      const valid = np >= 5 && nq >= 5;
      figure.querySelector('[data-normal-bin-result]').textContent = `np=${np.toLocaleString('id-ID', { maximumFractionDigits: 1 })} · n(1-p)=${nq.toLocaleString('id-ID', { maximumFractionDigits: 1 })} · Syarat ${valid ? 'terpenuhi ✅' : 'belum terpenuhi ❌'}`;
      figure.querySelector('.course-guide__svg').outerHTML = visualizationSvg('V20', { n, p, threshold: Math.ceil(np) });
    }
  });
  dialog.addEventListener('click', (event) => {
    const sampleButton = event.target.closest('.course-guide__sample-again');
    if (sampleButton) {
      const figure = sampleButton.closest('.course-guide__visual');
      if (figure?.matches('[data-visual="V01"]')) {
        shuffleSampling(figure.querySelector('svg'));
        return;
      }
    }
    const hypergeoButton = event.target.closest('[data-hypergeo]');
    if (hypergeoButton) {
      let successes = 0;
      const trials = 100;
      for (let trial = 0; trial < trials; trial += 1) {
        const box = [...Array(4).fill('M'), ...Array(6).fill('B')];
        for (let index = box.length - 1; index > 0; index -= 1) {
          const swap = Math.floor(Math.random() * (index + 1));
          [box[index], box[swap]] = [box[swap], box[index]];
        }
        if (box.slice(0, 3).filter((item) => item === 'M').length === 2) successes += 1;
      }
      const figure = hypergeoButton.closest('.course-guide__visual');
      figure.querySelector('[data-hypergeo-result]').textContent = `${successes} dari ${trials} simulasi tepat 2 cacat (≈ ${(successes / trials).toLocaleString('id-ID', { maximumFractionDigits: 2 })})`;
      return;
    }
    const routeChoice = event.target.closest('[data-route-choice]');
    if (routeChoice) {
      const figure = routeChoice.closest('.course-guide__visual');
      const route = routeChoice.dataset.routeChoice;
      figure.querySelector('[data-route-result]').textContent = route === 'diskrit'
        ? 'Hasil dihitung: gunakan Binomial, Hipergeometrik, Geometrik, Binomial Negatif, atau Poisson.'
        : 'Hasil diukur: gunakan Uniform untuk nilai merata atau Normal untuk lonceng/simetris.';
      return;
    }
    const jump = event.target.closest('[data-guide-target]');
    if (jump) {
      dialog.querySelector(`#${CSS.escape(jump.dataset.guideTarget)}`)
        ?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    }
  });
}

export function initMaterialsCourseGuide(container) {
  if (!container) {
    console.error('Panduan lengkap tidak dapat dimulai: area judul materi tidak ditemukan.');
    return;
  }
  const assignedChapters = courseParts.flatMap(({ chapters }) => chapters);
  const hasCompleteParts = courseParts.length === 4
    && assignedChapters.length === course.chapters.length
    && new Set(assignedChapters).size === course.chapters.length
    && course.chapters.every(({ number }) => assignedChapters.includes(number));
  if (!hasCompleteParts || course.chapters.length !== 10 || course.exercises.length !== 30) {
    console.error(`Panduan lengkap tidak lengkap: ditemukan ${course.chapters.length} bab, ${course.exercises.length} latihan, dan ${courseParts.length} bagian.`);
    return;
  }

  const trigger = document.createElement('button');
  trigger.className = 'course-guide__launch';
  trigger.type = 'button';
  trigger.textContent = 'Buka materi · 4 bagian, 10 bab';
  container.append(trigger);

  const dialog = document.createElement('dialog');
  dialog.className = 'course-guide__dialog';
  dialog.setAttribute('aria-labelledby', 'course-guide-title');
  dialog.innerHTML = `
    <header class="course-guide__header">
      <div><span>PANDUAN PROBABILITAS &amp; STATISTIKA · 4 BAGIAN</span><h2 id="course-guide-title">Dari konsep dasar sampai memilih distribusi</h2></div>
      <button type="button" class="course-guide__close" aria-label="Tutup panduan">×</button>
    </header>
    <div class="course-guide__layout">
      <nav class="course-guide__toc" aria-label="Daftar isi panduan">
        <strong>Daftar isi</strong>
        ${courseParts.map((part) => `
          <button type="button" class="course-guide__toc-part" data-guide-target="course-part-${part.number}">Bagian ${part.number} · ${escapeHtml(part.title)}</button>
          ${part.chapters.map((chapterNumber) => {
    const chapter = course.chapters.find(({ number }) => number === chapterNumber);
    return `<button type="button" class="course-guide__toc-chapter" data-guide-target="course-chapter-${chapter.number}">${chapter.number}. ${escapeHtml(chapter.title.replace(/^[A-Z0-9. ]+\.\s*/, ''))}</button>`;
  }).join('')}
          ${part.exercises ? '<button type="button" class="course-guide__toc-chapter" data-guide-target="course-chapter-11">Latihan &amp; kunci jawaban</button>' : ''}
        `).join('')}
        <button type="button" class="course-guide__back-top" data-guide-target="course-guide-title">Ke atas ↑</button>
      </nav>
      <main class="course-guide__content">
        ${courseParts.map(renderCoursePart).join('')}
      </main>
    </div>
  `;
  container.append(dialog);
  bindFigureControls(dialog);

  const close = dialog.querySelector('.course-guide__close');
  let previousFocus = null;
  trigger.addEventListener('click', () => {
    previousFocus = document.activeElement;
    dialog.showModal();
    close.focus();
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    previousFocus?.focus?.();
    previousFocus = null;
  });
}
