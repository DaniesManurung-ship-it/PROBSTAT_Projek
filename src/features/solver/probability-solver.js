
import {
  analyzeAdvancedProblem,
  analyzeConditionalProblem
} from './advanced-probability.js';
import {
  toCanonicalProblem,
  validateInterpretation
} from './interpretation-contract.js';
import { solveDiceInterpretation } from './dice-interpretation-engine.js';
import { solveBinomialInterpretation } from './binomial-interpretation-engine.js';
import { createDie as createPipDie } from '../../visualization/three/create-die.js';

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { getSceneThemeColors, subscribeToThemeChange } from '../../app/theme.js';

/* ==========================================
   PROBABILITY 3D - SMART SOLVER ENGINE
   Versi prototipe berbasis pola soal lokal
========================================== */

const $ = (id) => document.getElementById(id);

const ui = {
  question: $('solver-question'),
  submit: $('solver-submit'),
  status: $('solver-status'),
  output: $('solver-output'),
  animateOutcome: $('solver-animate-outcome'),
  sceneOutcome: $('solver-scene-outcome'),
  answer: $('solver-answer'),
  percentage: $('solver-percentage'),
  fraction: $('solver-fraction'),
  steps: $('solver-steps'),
  summary: $('solver-summary'),
  understanding: $('solver-understanding-text'),
  aiBreakdown: $('solver-ai-breakdown'),
  aiKnown: $('solver-ai-known'),
  aiAsked: $('solver-ai-asked'),
  aiAnalysis: $('solver-ai-analysis'),
  scene: $('solver-scene'),
  guidedLearning: $('guided-learning'),
  visualDescription: $('solver-visual-description'),
  sample: $('solver-sample-space'),
  interpretationCard: $('solver-interpretation-card'),
  interpretationText: $('solver-interpretation-text'),
  clarification: $('solver-clarification'),
  correction: $('solver-correction'),
  correctionInput: $('solver-correction-input'),
  correctionSubmit: $('solver-correction-submit'),
  confirm: $('solver-confirm-interpretation'),
  change: $('solver-change-interpretation')
};

let activeAnalysis = 0;
let pendingInterpretation = null;
let pendingQuestion = '';

const INTERPRETATION_TIMEOUT_MS = 315_000;

function isRetryableInterpretationError(error) {
  if (error?.requestStatus === 'configuration_error') return false;
  return error?.retryable === true ||
    [502, 503, 504].includes(error?.httpStatus);
}

function wait(durationMs) {
  return new Promise((resolve) => window.setTimeout(resolve, durationMs));
}

async function requestInterpretationOnce(question, context = {}, onProgress = () => {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), INTERPRETATION_TIMEOUT_MS);
  const startedAt = Date.now();
  const progressTimer = setInterval(() => {
    onProgress({ elapsedSeconds: Math.floor((Date.now() - startedAt) / 1000) });
  }, 15_000);

  try {
    let response;
    try {
      response = await fetch('/api/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, ...context }),
        cache: 'no-store',
        signal: controller.signal
      });
    } catch (error) {
      if (error.name === 'AbortError') {
        const timeoutError = new Error('Permintaan AI belum selesai.');
        timeoutError.requestStatus = 'timeout';
        timeoutError.httpStatus = 504;
        timeoutError.retryable = true;
        throw timeoutError;
      }
      if (error.name === 'TypeError') error.retryable = true;
      throw error;
    }

    const body = await response.text();
    let result;
    try {
      result = body ? JSON.parse(body) : null;
    } catch {
      const error = new Error('Server mengirim respons yang tidak valid.');
      error.httpStatus = response.status;
      error.retryable = [502, 503, 504].includes(response.status);
      throw error;
    }

    if (!response.ok) {
      const error = new Error(result?.error || `Layanan interpretasi AI gagal (HTTP ${response.status}).`);
      error.requestStatus = result?.requestStatus || 'error';
      error.httpStatus = response.status;
      error.retryable = [502, 503, 504].includes(response.status) &&
        error.requestStatus !== 'configuration_error';
      throw error;
    }

    if (!result || !result.interpretation) {
      throw new Error('Server mengirim respons kosong. Coba lagi.');
    }

    const validation = validateInterpretation(result.interpretation);
    if (!validation.valid) throw new Error(validation.error);
    return {
      interpretation: validation.data,
      diagnostics: {
        interpretationSource: result.interpretationSource || 'gemini',
        requestStatus: result.requestStatus || 'completed',
        interpretationStatus: validation.data.status
      }
    };
  } finally {
    clearTimeout(timeout);
    clearInterval(progressTimer);
  }
}

async function requestInterpretation(question, context = {}, onRetry = () => {}, onProgress = () => {}) {
  let retries = 0;
  const startedAt = Date.now();

  while (true) {
    try {
      return await requestInterpretationOnce(question, context, () => {
        onProgress({ elapsedSeconds: Math.floor((Date.now() - startedAt) / 1000) });
      });
    } catch (error) {
      if (!isRetryableInterpretationError(error)) throw error;

      retries += 1;
      const delayMs = Math.min(1_000 * (2 ** Math.min(retries - 1, 5)), 30_000);
      onRetry({ retries, delayMs, error });
      await wait(delayMs);
    }
  }
}

/* ==========================================
   MATHEMATICAL UTILITIES
========================================== */

function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);

  while (b !== 0) {
    [a, b] = [b, a % b];
  }

  return a || 1;
}

function simplifyFraction(numerator, denominator) {
  const divisor = gcd(numerator, denominator);

  return `${numerator / divisor}/${denominator / divisor}`;
}

function createResult(data) {
  const percentage =
    (data.favorable / data.total) * 100;

  return {
    ...data,
    fraction: simplifyFraction(
      data.favorable,
      data.total
    ),
    percentage
  };
}

function normalizeText(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, ' ')
    .replace(/[,.!?;:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/* ==========================================
   1. TWO DICE PROBLEM
========================================== */

function solveTwoDice(text) {
  const targetMatch =
    text.match(
      /jumlah(?:\s+mata)?(?:\s+kedua)?\s+dadu\s*(?:adalah\s*)?(?:=)?\s*(\d+)/
    ) ||
    text.match(/jumlahnya\s*(?:adalah\s*)?(\d+)/) ||
    text.match(/jumlah.*?(\d+)/);

  if (!targetMatch) {
    return null;
  }

  const target = Number(targetMatch[1]);

  if (
    !Number.isInteger(target) ||
    target < 2 ||
    target > 12
  ) {
    return null;
  }

  const outcomes = [];

  for (let die1 = 1; die1 <= 6; die1++) {
    for (let die2 = 1; die2 <= 6; die2++) {
      outcomes.push({
        first: die1,
        second: die2,
        sum: die1 + die2,
        favorable: die1 + die2 === target
      });
    }
  }

  const favorable = outcomes.filter(
    (item) => item.favorable
  );

  return createResult({
    title: 'Peluang dua buah dadu',
    model: 'dice',
    favorable: favorable.length,
    total: outcomes.length,
    sample: outcomes,
    steps: [
      'Setiap dadu memiliki 6 sisi. Karena dua dadu dilempar bersamaan, ruang sampelnya adalah 6 × 6 = 36 kemungkinan.',
      `Kejadian yang dicari adalah jumlah kedua dadu sama dengan ${target}.`,
      `Ditemukan ${favorable.length} pasangan yang memenuhi kondisi tersebut.`,
      `Peluang dihitung dengan ${favorable.length}/36 = ${simplifyFraction(favorable.length, 36)}.`
    ],
    description:
      `Visualisasi dua dadu dan 36 pasangan hasil. Kombinasi berwarna hijau merupakan hasil yang jumlahnya ${target}.`,
    summary:
      `Dari 36 kemungkinan hasil, terdapat ${favorable.length} pasangan yang menghasilkan jumlah ${target}.`
  });
}

/* ==========================================
   2. SINGLE DIE PROBLEM
========================================== */

function extractSingleDieTarget(text) {
  const explicitPatterns = [
    /(?:angka|mata|nilai|hasil|jumlah|nomor|bilangan)\s*(?:dadu)?\s*(?:adalah\s*)?(?:=)?\s*(\d+)/,
    /(?:mendapat(?:kan)?|muncul(?:nya)?|keluar|dapat|terambil|terjadi|menerima|menghasilkan)\s+(?:sebanyak\s+)?(\d+)/,
    /(?:peluang|kemungkinan|kesempatan)\s*(?:dari|pada|untuk)?\s*(?:muncul(?:nya)?\s+)?(?:angka\s+)?(\d+)/
  ];

  for (const pattern of explicitPatterns) {
    const match = text.match(pattern);
    if (match) {
      return Number(match[1]);
    }
  }

  const numberMatches = [...text.matchAll(/\d+/g)].map((match) => Number(match[0]));
  if (!numberMatches.length) return null;

  const singleDieCount = /\b(?:satu|sebuah|1)\s+dadu\b/.test(text);
  const candidate = singleDieCount
    ? numberMatches.find((value) => value !== 1)
    : numberMatches[0];

  return candidate ?? null;
}

function solveSingleDie(text) {
  let favorableValues = [];

  if (/\bgenap\b/.test(text)) {
    favorableValues = [2, 4, 6];
  } else if (/\bganjil\b/.test(text)) {
    favorableValues = [1, 3, 5];
  } else {
    const value = extractSingleDieTarget(text);

    if (value === null) return null;

    if (value < 1 || value > 6) {
      const outcomes = [1, 2, 3, 4, 5, 6].map((option) => ({
        value: option,
        favorable: false
      }));

      return createResult({
        title: 'Peluang satu buah dadu',
        model: 'dice-single',
        favorable: 0,
        total: 6,
        sample: outcomes,
        steps: [
          'Sebuah dadu hanya memiliki enam kemungkinan hasil, yaitu 1 sampai 6.',
          `Angka ${value} tidak pernah muncul pada dadu bersisi enam.`,
          'Karena tidak ada sisi dengan nilai tersebut, peluangnya adalah 0/6.'
        ],
        description:
          'Diagram 2D dadu menampilkan enam kemungkinan sisi. Tidak ada sisi yang bernilai dalam kejadian yang diminta, sehingga hasilnya nol.',
        summary:
          `Nilai ${value} tidak mungkin muncul pada dadu bersisi enam, sehingga peluangnya 0%.`
      });
    }

    favorableValues = [value];
  }

  const outcomes = [1, 2, 3, 4, 5, 6].map((value) => ({
    value,
    favorable: favorableValues.includes(value)
  }));

  return createResult({
    title: 'Peluang satu buah dadu',
    model: 'dice-single',
    favorable: favorableValues.length,
    total: 6,
    sample: outcomes,
    steps: [
      'Sebuah dadu mempunyai enam kemungkinan hasil, yaitu 1, 2, 3, 4, 5, dan 6.',
      `Kejadian yang diinginkan memiliki ${favorableValues.length} hasil yang memenuhi kondisi.`,
      `Peluang = ${favorableValues.length}/6 = ${simplifyFraction(favorableValues.length, 6)}.`
    ],
    description:
      'Diagram 2D dadu menampilkan enam kemungkinan sisi. Sisi berwarna hijau merupakan kejadian yang dicari.',
    summary:
      `Terdapat ${favorableValues.length} hasil yang memenuhi kondisi dari enam kemungkinan.`
  });
}

/* ==========================================
   3. COIN PROBLEM
========================================== */

function solveCoin(text) {
  const multipleCoins =
    /\bdua\s+(?:buah\s+)?koin\b/.test(text) ||
    /\b2\s+(?:buah\s+)?koin\b/.test(text);

  if (multipleCoins) {
    return {
      error:
        'Versi prototipe saat ini mendukung satu koin. Dukungan dua atau lebih koin akan kita tambahkan berikutnya.'
    };
  }

  const isHeads = /\bangka\b/.test(text);
  const isTails = /\bgambar\b/.test(text);

  if (!isHeads && !isTails) return null;

  const event = isHeads ? 'ANGKA' : 'GAMBAR';

  return createResult({
    title: 'Peluang pelemparan koin',
    model: 'coin',
    favorable: 1,
    total: 2,
    sample: [
      { value: 'ANGKA', favorable: isHeads },
      { value: 'GAMBAR', favorable: isTails }
    ],
    steps: [
      'Satu koin mempunyai dua kemungkinan sisi, yaitu ANGKA dan GAMBAR.',
      `Kejadian yang dicari adalah muncul sisi ${event}.`,
      'Hanya ada satu sisi yang memenuhi kondisi dari dua kemungkinan.',
      'Peluang = 1/2 = 50%.'
    ],
    description:
      'Diagram 2D koin menampilkan dua sisi. Sisi yang menjadi kejadian yang dicari ditandai dengan warna hijau.',
    summary:
      `Peluang muncul sisi ${event.toLowerCase()} adalah 1 dari 2 kemungkinan.`
  });
}

/* ==========================================
   4. CARD PROBLEM
========================================== */

function solveCard(text) {
  let label = '';
  let favorable = 0;

  const redAce = /\b(?:as|ace)\b.*\bmerah\b|\bmerah\b.*\b(?:as|ace)\b/.test(text);

  if (redAce) {
    label = 'kartu As merah';
    favorable = 2;
  } else if (/\bmerah\b/.test(text)) {
    label = 'kartu merah';
    favorable = 26;
  } else if (/\bhitam\b/.test(text)) {
    label = 'kartu hitam';
    favorable = 26;
  } else if (/\bsekop\b/.test(text)) {
    label = 'kartu sekop';
    favorable = 13;
  } else if (/\b(as|ace)\b/.test(text)) {
    label = 'kartu As';
    favorable = 4;
  } else if (/\b(bergambar|wajah|face card)\b/.test(text)) {
    label = 'kartu bergambar';
    favorable = 12;
  } else {
    return null;
  }

  const suits = [
    { name: 'Hati', symbol: '♥', red: true },
    { name: 'Wajik', symbol: '♦', red: true },
    { name: 'Keriting', symbol: '♣', red: false },
    { name: 'Sekop', symbol: '♠', red: false }
  ];

  const ranks = [
    'A', '2', '3', '4', '5', '6', '7',
    '8', '9', '10', 'J', 'Q', 'K'
  ];

  const cards = [];

  for (const suit of suits) {
    for (const rank of ranks) {
      let matched = false;

      if (label === 'kartu merah') matched = suit.red;
      if (label === 'kartu hitam') matched = !suit.red;
      if (label === 'kartu sekop') matched = suit.name === 'Sekop';
      if (label === 'kartu As') matched = rank === 'A';
      if (label === 'kartu As merah') matched = rank === 'A' && suit.red;
      if (label === 'kartu bergambar') {
        matched = ['J', 'Q', 'K'].includes(rank);
      }

      cards.push({
        value: `${rank}${suit.symbol}`,
        favorable: matched
      });
    }
  }

  return createResult({
    title: 'Peluang pengambilan kartu',
    model: 'cards',
    favorable,
    total: 52,
    sample: cards,
    steps: [
      'Satu dek kartu remi standar mempunyai 52 kartu.',
      `Kejadian yang dicari adalah mendapatkan ${label}.`,
      `Terdapat ${favorable} kartu yang memenuhi kondisi.`,
      `Peluang = ${favorable}/52 = ${simplifyFraction(favorable, 52)}.`
    ],
    description:
      'Visualisasi dek kartu remi dengan satu kartu yang mewakili kejadian yang sedang dipelajari.',
    summary:
      `Terdapat ${favorable} ${label} dari 52 kartu dalam satu dek standar.`
  });
}

/* ==========================================
   5. BALL PROBLEM
========================================== */

function solveBalls(text) {
  const counts = {
    merah: 0,
    biru: 0,
    kuning: 0,
    putih: 0
  };
  for (const color of Object.keys(counts)) {
    counts[color] = Number(
      text.match(new RegExp(`(\\d+)\\s*(?:buah\\s*)?bola\\s*${color}`))?.[1] || 0
    );
  }

  const total = Object.values(counts).reduce(
    (sum, number) => sum + number,
    0
  );

  if (total === 0 || total > 30) return null;

  const targetMatch =
    text.match(/keduanya\s+(merah|biru|kuning|putih)/) ||
    text.match(/peluang.{0,65}(?:bola\s+)?(merah|biru|kuning|putih)/);

  if (!targetMatch) return null;

  const target = targetMatch[1];

  const targetCount = counts[target];

  const twoDraws =
    /\b(?:mengambil|diambil|ambil|terambil|mendapatkan|mendapat)\s+(?:(?:sebanyak|secara)\s+)?(?:dua|2)\s+(?:buah\s+)?bola\b/.test(text) ||
    /\bkeduanya\b/.test(text);

  const withoutReplacement =
    /tanpa\s+pengembalian/.test(text) ||
    /tidak\s+dikembalikan/.test(text);

  const withReplacement =
    /dengan\s+pengembalian/.test(text);

  if (withoutReplacement && withReplacement) {
    return {
      error: 'Metode pengambilan dalam soal belum jelas.'
    };
  }

  if (twoDraws && !withoutReplacement && !withReplacement) {
    return {
      error:
        'Soal menyebut dua pengambilan, tetapi belum menjelaskan apakah bola dikembalikan. Tambahkan "dengan pengembalian" atau "tanpa pengembalian".'
    };
  }

  let favorable;
  let denominator;
  let steps;

  if (twoDraws) {
    if (withoutReplacement) {
      favorable = targetCount * (targetCount - 1);
      denominator = total * (total - 1);

      steps = [
        `Awalnya terdapat ${targetCount} bola ${target} dari ${total} bola.`,
        'Pengambilan pertama tidak diikuti pengembalian bola.',
        `Peluang pertama = ${targetCount}/${total}.`,
        `Peluang kedua = ${targetCount - 1}/${total - 1}.`,
        `Peluang kedua bola ${target} = (${targetCount}/${total}) × (${targetCount - 1}/${total - 1}) = ${favorable}/${denominator}.`
      ];
    } else {
      favorable = targetCount * targetCount;
      denominator = total * total;

      steps = [
        `Awalnya terdapat ${targetCount} bola ${target} dari ${total} bola.`,
        'Bola pertama dikembalikan sehingga komposisi kotak tidak berubah.',
        `Peluang setiap pengambilan = ${targetCount}/${total}.`,
        `Peluang kedua bola ${target} = (${targetCount}/${total}) × (${targetCount}/${total}) = ${favorable}/${denominator}.`
      ];
    }
  } else {
    favorable = targetCount;
    denominator = total;

    steps = [
      `Jumlah bola ${target} adalah ${targetCount}.`,
      `Jumlah seluruh bola adalah ${total}.`,
      `Peluang mengambil bola ${target} = ${targetCount}/${total} = ${simplifyFraction(targetCount, total)}.`
    ];
  }

  return createResult({
    title: 'Peluang pengambilan bola',
    model: 'balls',
    favorable,
    total: denominator,
    sample: Object.entries(counts).map(
      ([color, count]) => ({
        value: `${color}: ${count}`,
        favorable: color === target
      })
    ),
    counts,
    target,
    drawCount: twoDraws ? 2 : 1,
    replacement: twoDraws ? (withoutReplacement ? 'without' : 'with') : 'not_applicable',
    steps,
    description:
      'Diagram 2D menampilkan komposisi bola sesuai soal. Warna yang dicari ditandai dalam penjelasan.',
    summary: twoDraws
      ? `Peluang mendapatkan dua bola ${target} adalah ${simplifyFraction(favorable, denominator)}.`
      : `Peluang mengambil satu bola ${target} adalah ${simplifyFraction(favorable, denominator)}.`
  });
}

/* ==========================================
   MAIN PROBLEM ANALYZER
========================================== */

function analyzeProblem(rawText) {
  const text = normalizeText(rawText);

  // Analisis soal permutasi dan kombinasi
const advancedResult =
  analyzeAdvancedProblem(text);

if (advancedResult) {
  return advancedResult;
}


// Analisis peluang bersyarat
const conditionalResult =
  analyzeConditionalProblem(text);

if (conditionalResult) {
  return conditionalResult;
}

  if (!text) {
    return {
      error: 'Masukkan soal terlebih dahulu.'
    };
  }

  if (text.includes('dadu')) {
    const twoDice =
      /\bdua\s+(?:buah\s+)?dadu\b/.test(text) ||
      /\b2\s+(?:buah\s+)?dadu\b/.test(text) ||
      /\bkedua\s+dadu\b/.test(text);

    const result = twoDice
      ? solveTwoDice(text)
      : solveSingleDie(text);

    return result || {
      error:
        'Soal dadu belum dapat dikenali. Gunakan pertanyaan tentang jumlah dua dadu, angka tertentu, ganjil, atau genap.'
    };
  }

  if (text.includes('bola')) {
    return solveBalls(text) || {
      error:
        'Informasi bola belum lengkap. Cantumkan jumlah bola merah, biru, kuning, putih, dan warna yang ingin dicari.'
    };
  }

  if (text.includes('kartu')) {
    return solveCard(text) || {
      error:
        'Jenis kartu belum dikenali. Coba gunakan kartu merah, hitam, As, sekop, atau kartu bergambar.'
    };
  }

  if (text.includes('koin')) {
    return solveCoin(text) || {
      error:
        'Soal koin belum dikenali. Coba tanyakan peluang muncul sisi angka atau gambar dari satu koin.'
    };
  }

  return {
    error:
      'Jenis soal belum dikenali. Prototipe ini mendukung soal dadu, koin, kartu remi, dan pengambilan bola dengan pola tertentu.'
  };
}

/* ==========================================
   THREE.JS SOLVER VISUALIZATION
========================================== */

let scene;
let camera;
let renderer;
let controls;
let visualizationGroup;
let animationFrame;
let resizeObserver;
let unsubscribeTheme;
let sceneOutcomeAnimation = null;
let currentVisualProblem = null;

function createTexture(label, background, foreground) {
  const canvas = document.createElement('canvas');

  canvas.width = 512;
  canvas.height = 512;

  const ctx = canvas.getContext('2d');

  ctx.fillStyle = background;
  ctx.fillRect(0, 0, 512, 512);

  ctx.fillStyle = foreground;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 190px Arial';

  ctx.fillText(label, 256, 256);

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;

  return texture;
}

function makeDie() {
  return createPipDie();
}

function clearVisualization() {
  if (!visualizationGroup) return;

  scene.remove(visualizationGroup);

  visualizationGroup.traverse((object) => {
    object.geometry?.dispose();

    const materials = Array.isArray(object.material)
      ? object.material
      : [object.material];

    materials.filter(Boolean).forEach((material) => {
      material.map?.dispose();
      material.dispose();
    });
  });

  visualizationGroup = null;
}

function addDice(problem = {}) {
  const group = new THREE.Group();
  const count = problem.diceCount || (problem.model === 'dice-single' ? 1 : 2);
  const spacing = count === 2 ? 1.2 : 1;

  for (let index = 0; index < count; index += 1) {
    const die = makeDie();
    die.position.x = (index - (count - 1) / 2) * spacing;
    die.position.y = -0.52;
    die.rotation.set(0.4 + index * 0.2, 0.5 - index * 0.15, 0.2 + index * 0.1);
    die.scale.setScalar(count === 3 ? 0.72 : count === 1 ? 1.08 : 0.88);
    die.userData.isSolverDie = true;
    die.userData.basePosition = die.position.clone();
    group.add(die);
  }

  return group;
}

function addSingleDie() {
  return addDice({ model: 'dice-single', diceCount: 1 });
}

function addCoin() {
  const edge = new THREE.MeshStandardMaterial({
    color: 0xc58a2a,
    metalness: 0.85,
    roughness: 0.25
  });

  const front = new THREE.MeshStandardMaterial({
    map: createTexture('ANGKA', '#f7df9c', '#74420e'),
    metalness: 0.6
  });

  const back = new THREE.MeshStandardMaterial({
    map: createTexture('GAMBAR', '#eed08b', '#70420f'),
    metalness: 0.6
  });

  const coin = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.75, 0.75, 0.13, 64
    ),
    [edge, front, back]
  );

  coin.rotation.x = Math.PI / 2;
  coin.userData.isSolverCoin = true;

  return coin;
}

function addCards(problem = {}) {
  const group = new THREE.Group();

  const outcome = problem.sample?.find((item) => item.favorable) || problem.sample?.[0];
  const label = outcome?.value || 'A♥';
  const isRed = /[♥♦]/.test(label);
  const back = createTexture('P3D', '#17365b', '#d9c58e');
  const front = createTexture(label, '#fffaf0', isRed ? '#bd3547' : '#172a42');

  for (let i = 0; i < 5; i++) {
    const materials = [
      new THREE.MeshStandardMaterial({ color: '#e7ddc9' }),
      new THREE.MeshStandardMaterial({ color: '#e7ddc9' }),
      new THREE.MeshStandardMaterial({ color: '#e7ddc9' }),
      new THREE.MeshStandardMaterial({ color: '#e7ddc9' }),
      new THREE.MeshStandardMaterial({ map: front }),
      new THREE.MeshStandardMaterial({ map: back })
    ];

    const card = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 1, 0.035),
      materials
    );

    card.position.x = i * 0.08 - 0.15;
    card.position.y = i * 0.025;
    card.rotation.y = -0.15 + i * 0.08;
    if (i === 4) {
      card.userData.isSolverCard = true;
      card.userData.outcome = label;
      card.userData.basePosition = card.position.clone();
    }

    group.add(card);
  }

  return group;
}

function addAiVisualization(problem) {
  const group = new THREE.Group();
  const colors = {
    red: '#e75059',
    blue: '#368ce8',
    yellow: '#f2c94c',
    white: '#f7f8fb',
    green: '#3bb987',
    purple: '#9b75db',
    orange: '#f2934b',
    black: '#283342',
    gray: '#aeb8c2',
    gold: '#d8ad4c',
    neutral: '#6f8aa6'
  };
  const items = problem.aiSolution.visualization.items;
  const columns = Math.min(items.length, 4);
  let visibleObjects = 0;

  function makeObject(shape, color, favorable) {
    const material = new THREE.MeshStandardMaterial({
      color,
      roughness: shape === 'coin' || shape === 'token' ? 0.32 : 0.48,
      metalness: shape === 'coin' || shape === 'token' ? 0.35 : 0.02,
      emissive: favorable ? color : color === '#f7f8fb' ? '#30343a' : '#000000',
      emissiveIntensity: favorable ? 0.24 : 0.12
    });
    const geometries = {
      sphere: () => new THREE.SphereGeometry(0.25, 28, 20),
      cube: () => new THREE.BoxGeometry(0.42, 0.42, 0.42),
      card: () => new THREE.BoxGeometry(0.34, 0.48, 0.035),
      coin: () => new THREE.CylinderGeometry(0.24, 0.24, 0.075, 32),
      cylinder: () => new THREE.CylinderGeometry(0.19, 0.19, 0.44, 24),
      token: () => new THREE.CylinderGeometry(0.24, 0.24, 0.09, 32)
    };
    const object = new THREE.Mesh(geometries[shape](), material);
    if (shape === 'coin') object.rotation.x = Math.PI / 2;
    object.userData.isAiVisualObject = true;
    object.userData.favorable = favorable;
    object.castShadow = true;
    return object;
  }

  function addLabel(item, x, z, favorable) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 144;
    const context = canvas.getContext('2d');
    context.fillStyle = 'rgba(10, 23, 40, .9)';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = favorable ? '#55d6a5' : '#7390ae';
    context.lineWidth = 6;
    context.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);
    context.fillStyle = '#f2f7ff';
    context.font = 'bold 42px Arial';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    const label = item.label.length > 18 ? `${item.label.slice(0, 17)}…` : item.label;
    context.fillText(`${label}  ×${item.count}`, canvas.width / 2, canvas.height / 2);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.27),
      new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false })
    );
    mesh.position.set(x, 0.73, z);
    mesh.renderOrder = 2;
    group.add(mesh);
  }

  items.forEach((item, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const rows = Math.ceil(items.length / columns);
    const x = (column - (columns - 1) / 2) * 1.05;
    const z = (row - (rows - 1) / 2) * 0.95;
    const color = colors[item.color] || colors.neutral;
    const count = Math.min(item.count, 4, 32 - visibleObjects);
    if (count <= 0) return;

    for (let objectIndex = 0; objectIndex < count; objectIndex += 1) {
      const object = makeObject(item.shape, color, item.favorable);
      object.position.set(
        x + (objectIndex % 2 ? 0.17 : -0.17),
        0.02 + Math.floor(objectIndex / 2) * 0.18,
        z + (objectIndex % 2 ? -0.13 : 0.13)
      );
      object.userData.basePosition = object.position.clone();
      group.add(object);
      visibleObjects += 1;
    }

    addLabel(item, x, z, item.favorable);
  });

  if (camera) {
    camera.position.set(3.2, 3.8, 5.5);
    camera.lookAt(0, 0, 0);
  }
  if (controls) {
    controls.target.set(0, 0, 0);
    controls.update();
  }
  return group;
}


function addCounting(problem) {
  const group = new THREE.Group();

  const total = Math.min(problem.n, 12);

  const selected = Math.min(problem.r, total);

  for (let i = 0; i < total; i++) {

    const material = new THREE.MeshStandardMaterial({
      color: i < selected ? '#42c995' : '#398bd5',
      roughness: 0.35
    });

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(
        0.12, 0.17, 0.55, 20
      ),
      material
    );

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(
        0.17, 20, 16
      ),
      new THREE.MeshStandardMaterial({
        color: i < selected ? '#8aebc1' : '#8fc9ff'
      })
    );

    const x = (i - (total - 1) / 2) * 0.42;

    body.position.set(x, -0.12, 0);

    head.position.set(x, 0.27, 0);

    group.add(body, head);
  }

  return group;
}


function addBalls(problem) {

  const group = new THREE.Group();

  const colors = {
    merah: '#e75059',
    biru: '#368ce8',
    kuning: '#f2c94c',
    putih: '#f7f8fb'
  };

  const counts = problem.counts || {
    merah: 5,
    biru: 3,
    kuning: 2,
    putih: 0
  };

  // Wadah transparan
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(
      1.15, 1.15, 2.15, 48, 1, true
    ),
    new THREE.MeshPhysicalMaterial({
      color: '#8bbbf0',
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );

  group.add(glass);

  let index = 0;

  for (const [color, amount] of Object.entries(counts)) {
    for (let i = 0; i < amount; i++) {
      const angle = index * 2.399;
      const layer = Math.floor(index / 5);

      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 32, 24),
        new THREE.MeshStandardMaterial({
          color: colors[color],
          roughness: 0.25,
          metalness: 0.04,
          emissive: color === 'putih' ? '#333740' : '#000000'
        })
      );

      const radius = 0.35 + (index % 3) * 0.13;

      ball.position.set(
        Math.cos(angle) * radius,
        -0.72 + layer * 0.28,
        Math.sin(angle) * radius
      );

      // Simpan informasi setiap bola
      ball.userData.ballColor = color;
      ball.userData.originalPosition = ball.position.clone();
      ball.userData.isBall = true;

      ball.castShadow = true;

      group.add(ball);

      index++;
    }
  }

  return group;
}


/* ==========================================
   3D VENN DIAGRAM VISUALIZATION
========================================== */


function addVenn(problem) {

  const group = new THREE.Group();

  const regions = problem.regions;

  // MATERIAL DUA LINGKARAN
  const materialA = new THREE.MeshBasicMaterial({
    color: 0x348be0,
    transparent: true,
    opacity: 0.58,
    side: THREE.DoubleSide,
    depthWrite: false
  });

  const materialB = new THREE.MeshBasicMaterial({
    color: 0x20b889,
    transparent: true,
    opacity: 0.58,
    side: THREE.DoubleSide,
    depthWrite: false
  });

  // MEMBUAT LINGKARAN
  function createCircle(x, material, borderColor) {

    const circle = new THREE.Mesh(
      new THREE.CircleGeometry(1.15, 96),
      material
    );

    circle.position.set(x, 0, 0);

    group.add(circle);

    const border = new THREE.Mesh(
      new THREE.TorusGeometry(
        1.15,
        0.025,
        12,
        96
      ),
      new THREE.MeshBasicMaterial({
        color: borderColor
      })
    );

    border.position.set(x, 0, 0.04);

    group.add(border);
  }

  createCircle(-0.55, materialA, 0x65b6ff);
  createCircle(0.55, materialB, 0x55e0b0);

  // MEMBUAT LABEL JUMLAH WILAYAH
  function createLabel(title, value, x, y) {

    const canvas = document.createElement('canvas');

    canvas.width = 512;
    canvas.height = 256;

    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#10243c';
    ctx.fillRect(0, 0, 512, 256);

    ctx.strokeStyle = '#78baff';
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 502, 246);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#b7d9fa';
    ctx.font = 'bold 39px Arial';
    ctx.fillText(title, 256, 75);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 85px Arial';
    ctx.fillText(String(value), 256, 174);

    const texture = new THREE.CanvasTexture(canvas);

    texture.colorSpace = THREE.SRGBColorSpace;

    const label = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 0.38),
      new THREE.MeshBasicMaterial({
        map: texture,
        transparent: false,
        depthTest: false
      })
    );

    label.position.set(x, y, 0.12);
    label.renderOrder = 10;

    group.add(label);
  }

  // A SAJA
  createLabel(
    `${problem.eventA} saja`,
    regions.aOnly,
    -1.05,
    0
  );

  // IRISAN A DAN B
  createLabel(
    'Keduanya',
    regions.intersection,
    0,
    0.04
  );

  // B SAJA
  createLabel(
    `${problem.eventB} saja`,
    regions.bOnly,
    1.05,
    0
  );

  // TIDAK KEDUANYA
  createLabel(
    'Di luar A dan B',
    regions.neither,
    0,
    -1.43
  );

  // POSISI KAMERA AGAR DIAGRAM TERLIHAT JELAS
  camera.position.set(0, 0.2, 5.5);

  camera.lookAt(0, 0, 0);

  return group;
}



function chooseFavorableSample(problem) {
  if (!Array.isArray(problem.sample)) return null;
  const favorable = problem.sample.filter((item) => item.favorable);
  const candidates = favorable.length ? favorable : problem.sample;
  return candidates[Math.floor(Math.random() * candidates.length)] || null;
}

function describeVisualOutcome(problem, item) {
  if (problem.model === 'dice' || problem.model === 'dice-single') {
    const values = item.values || (
      Number.isInteger(item.value) ? [item.value] : [item.first, item.second].filter(Number.isInteger)
    );
    const eventType = problem.interpretation?.eventType || 'sum_equals';
    const target = problem.interpretation?.target;
    let result;
    if (values.length === 1) {
      const value = values[0];
      result = eventType === 'even' || eventType === 'odd'
        ? `mata dadu ${value} (${value % 2 === 0 ? 'genap' : 'ganjil'})`
        : eventType === 'factor_of'
          ? `${value} ${target % value === 0 ? 'merupakan' : 'bukan'} faktor dari ${target}`
          : `mata dadu ${value}`;
    } else if (eventType === 'product_equals') {
      result = `${values.join(' × ')} = ${values.reduce((product, value) => product * value, 1)}`;
    } else if (eventType === 'same_faces') {
      result = `mata dadu ${values.join(' dan ')} (${values.every((value) => value === values[0]) ? 'semua sama' : 'berbeda'})`;
    } else if (['at_least_one_face_equals', 'at_most_one_face_equals'].includes(eventType)) {
      const matches = values.filter((value) => value === target).length;
      result = `${matches} dari ${values.length} dadu menunjukkan ${target}`;
    } else {
      result = `${values.join(' + ')} = ${values.reduce((sum, value) => sum + value, 0)}`;
    }
    return `Peragaan hasil: ${result}. ${item.favorable ? 'Hasil ini memenuhi kejadian yang dicari.' : 'Hasil ini tidak memenuhi kejadian yang dicari.'}`;
  }

  if (problem.model === 'balls') {
    const requested = problem.drawCount || 1;
    const replacement = problem.replacement === 'with'
      ? ' Bola dikembalikan sebelum pengambilan berikutnya.'
      : '';
    return `Peragaan pengambilan ${requested} bola ${problem.target}. Warna dan jumlah bola mengikuti komposisi di soal.${replacement}`;
  }

  if (problem.model === 'coin') {
    return `Peragaan koin: sisi ${String(item.value).toLowerCase()} menghadap ke atas.`;
  }

  if (problem.model === 'cards') {
    return `Peragaan kartu ${item.value}: kartu ini ${item.favorable ? 'memenuhi' : 'tidak memenuhi'} kejadian yang dicari.`;
  }

  return problem.description;
}

function animateProblemOutcome3D(problem) {
  if (!visualizationGroup || !currentVisualProblem) return;

  sceneOutcomeAnimation = null;
  visualizationGroup.rotation.y = 0;
  const item = chooseFavorableSample(problem);

  if (problem.model === 'dice' || problem.model === 'dice-single') {
    if (!item) return;
    const values = item.values || (
      Number.isInteger(item.value) ? [item.value] : [item.first, item.second].filter(Number.isInteger)
    );
    const dice = visualizationGroup.children.filter((object) => object.userData.isSolverDie);
    const items = dice.map((die, index) => {
      const value = values[index] || 1;
      const face = die.userData.faceDefinitions.find((definition) => definition.value === value);
      const target = new THREE.Quaternion().setFromUnitVectors(
        face.normal,
        new THREE.Vector3(0, 1, 0)
      );
      die.userData.basePosition = die.userData.basePosition || die.position.clone();
      return {
        die,
        target,
        start: die.quaternion.clone(),
        settleStart: null,
        basePosition: die.userData.basePosition.clone()
      };
    });
    sceneOutcomeAnimation = { type: 'dice', elapsed: 0, duration: 1.8, items };
    ui.sceneOutcome.textContent = describeVisualOutcome(problem, item);
    ui.animateOutcome.textContent = 'Lempar ulang dadu';
  } else if (problem.model === 'balls') {
    const targetBalls = visualizationGroup.children.filter(
      (object) => object.userData.isBall && object.userData.ballColor === problem.target
    );
    const requested = problem.drawCount || 1;
    const selected = targetBalls.slice(0, requested);
    if (!selected.length) {
      ui.sceneOutcome.textContent = `Tidak ada bola ${problem.target} di dalam wadah, jadi tidak ada bola target yang dapat diambil.`;
      ui.animateOutcome.textContent = 'Coba peragakan lagi';
      return;
    }
    const items = selected.map((ball, index) => {
      const basePosition = ball.userData.originalPosition.clone();
      ball.position.copy(basePosition);
      ball.scale.setScalar(1);
      return {
        ball,
        basePosition,
        targetPosition: basePosition.clone().set(
          1.2 + index * 0.45,
          basePosition.y + 1.45,
          0.35
        )
      };
    });
    sceneOutcomeAnimation = { type: 'balls', elapsed: 0, duration: 0.9, items };
    ui.sceneOutcome.textContent = selected.length < requested && problem.replacement !== 'with'
      ? `Hanya ada ${selected.length} bola ${problem.target}; tidak cukup untuk mengambil ${requested} sekaligus.`
      : describeVisualOutcome(problem, item);
    ui.animateOutcome.textContent = 'Ambil bola target';
  } else if (problem.model === 'coin') {
    const coin = visualizationGroup;
    const target = new THREE.Quaternion().setFromEuler(new THREE.Euler(
      item?.value === 'ANGKA' ? 0 : Math.PI,
      0,
      0
    ));
    sceneOutcomeAnimation = {
      type: 'coin',
      elapsed: 0,
      duration: 1.6,
      items: [{ coin, start: coin.quaternion.clone(), target, settleStart: null }]
    };
    ui.sceneOutcome.textContent = describeVisualOutcome(problem, item);
    ui.animateOutcome.textContent = 'Lempar ulang koin';
  } else if (problem.model === 'cards') {
    const card = visualizationGroup.children.find((object) => object.userData.isSolverCard);
    if (!card || !item) return;
    card.position.copy(card.userData.basePosition);
    sceneOutcomeAnimation = {
      type: 'card',
      elapsed: 0,
      duration: 0.75,
      items: [{ card, basePosition: card.userData.basePosition.clone() }]
    };
    ui.sceneOutcome.textContent = describeVisualOutcome(problem, item);
    ui.animateOutcome.textContent = 'Tampilkan kartu';
  } else if (problem.model === 'ai') {
    const objects = [];
    visualizationGroup.traverse((object) => {
      if (object.userData.isAiVisualObject) objects.push(object);
    });
    const favorable = objects.filter((object) => object.userData.favorable);
    if (!objects.length) return;
    for (const object of objects) {
      object.position.copy(object.userData.basePosition);
      object.scale.setScalar(favorable.length
        ? object.userData.favorable ? 1.28 : 0.82
        : 1.12);
    }
    const labels = problem.aiSolution.visualization.items
      .filter((visualItem) => visualItem.favorable)
      .map((visualItem) => `${visualItem.label} (${visualItem.count})`);
    ui.sceneOutcome.textContent = labels.length
      ? `Objek yang ditandai sesuai kejadian: ${labels.join(', ')}.`
      : 'Objek soal ditampilkan dalam bentuk 3D. Tidak ada objek yang ditandai sebagai hasil yang memenuhi kejadian.';
    ui.animateOutcome.textContent = 'Sorot ulang hasil';
  }

  ui.animateOutcome.disabled = Boolean(sceneOutcomeAnimation);
}

function showVisualization3D(problem) {

  // Bersihkan visualisasi sebelumnya
  clearVisualization();
  sceneOutcomeAnimation = null;
  currentVisualProblem = problem;

  // Daftar seluruh mesin visualisasi
  const builders = {

    dice: addDice,

    'dice-single': addSingleDie,

    coin: addCoin,

    cards: addCards,

    balls: addBalls,

    counting: addCounting,

    conditional: addVenn,

    ai: addAiVisualization

  };

  // Ambil mesin sesuai jenis soal
  const builder = builders[problem.model];

  // Jika jenis visualisasi belum tersedia
  if (typeof builder !== 'function') {

    ui.visualDescription.textContent =
      'Visualisasi untuk jenis soal ini belum tersedia.';
    ui.animateOutcome.hidden = true;

    return;
  }

  try {

    // PENTING:
    // Kirim data soal ke seluruh fungsi visualisasi.
    // Ini memperbaiki objek counting, conditional, dan balls.

    visualizationGroup = builder(problem);

    // Masukkan objek ke dalam scene
    scene.add(visualizationGroup);

    // Tampilkan penjelasan visual
    ui.visualDescription.textContent =
      problem.aiSolution?.visualization?.caption || problem.description;
    const supportsReplay = renderer && ['dice', 'dice-single', 'balls', 'coin', 'cards', 'ai'].includes(problem.model);
    ui.animateOutcome.hidden = !supportsReplay;
    ui.animateOutcome.disabled = false;
    if (supportsReplay && problem.model !== 'ai') {
      animateProblemOutcome3D(problem);
    } else if (problem.model === 'ai') {
      ui.sceneOutcome.textContent = 'Putar objek dengan mouse. Gunakan tombol untuk menyorot objek yang memenuhi kejadian.';
      ui.animateOutcome.textContent = 'Sorot hasil soal';
    } else {
      ui.sceneOutcome.textContent = 'Putar objek dengan mouse untuk melihat visualisasi dari berbagai sudut.';
    }

  } catch (error) {

    console.error(
      'Gagal membuat visualisasi 3D:',
      error
    );

    ui.visualDescription.textContent =
      'Visualisasi gagal dibuat. Periksa Console browser untuk detail error.';
    ui.animateOutcome.hidden = true;

  }
}


/* ==========================================
   INTERACTIVE BALL DRAW ENGINE
========================================== */

let ballLearningPanel = null;
let ballTrials = 0;
let ballSuccesses = 0;
let ballAnimating = false;

let ballAnimationFrame = null;

function setupBallLearning(problem) {

  // Hapus panel sebelumnya
  if (ballLearningPanel) {
    ballLearningPanel.remove();
    ballLearningPanel = null;
  }

  if (problem.model !== 'balls') return;

  ballTrials = 0;
  ballSuccesses = 0;
  ballAnimating = false;

  const target = problem.target;

  const panel = document.createElement('div');
  panel.dataset.target = target;

  panel.className = 'ball-learning-panel';

  panel.innerHTML = `
    <div class="ball-learning-heading">
      <span>INTERACTIVE EXPERIMENT</span>
      <h3>🎯 Coba ambil bola sendiri!</h3>
      <p>
        Tekan tombol untuk mengambil satu bola secara acak
        dari dalam wadah.
      </p>
    </div>

    <div class="ball-learning-stats">

      <div>
        <span>Total percobaan</span>
        <strong id="ball-trials">0</strong>
      </div>

      <div>
        <span>Berhasil mendapat ${target}</span>
        <strong id="ball-successes">0</strong>
      </div>

      <div>
        <span>Frekuensi relatif</span>
        <strong id="ball-frequency">0%</strong>
      </div>

    </div>

    <button
      type="button"
      class="ball-draw-button"
      id="ball-draw-button"
    >
      🎲 Ambil bola secara acak
    </button>

    <button
      type="button"
      class="ball-reset-button"
      id="ball-reset-button"
    >
      ↻ Ulangi percobaan
    </button>

    <div
      id="ball-draw-result"
      class="ball-draw-result"
      aria-live="polite"
    >
      Belum ada percobaan. Yuk, mulai!
    </div>

    <div class="ball-learning-explanation">

      <h4>🧠 Mengapa hasilnya demikian?</h4>

      <p id="ball-explanation">
        Di dalam wadah terdapat
        ${problem.total} kemungkinan bola.
        Ada ${problem.favorable} bola yang menjadi
        kejadian yang kita cari.
      </p>

      <div class="ball-formula">
        P(A) = ${problem.favorable}/${problem.total}
        = ${problem.percentage.toFixed(2)}%
      </div>

      <small>
        Setiap percobaan mengembalikan bola ke wadah
        sebelum percobaan selanjutnya.
      </small>

    </div>
  `;

  ui.scene.insertAdjacentElement('afterend', panel);

  ballLearningPanel = panel;

  const drawButton = panel.querySelector('#ball-draw-button');
  const resetButton = panel.querySelector('#ball-reset-button');

  drawButton.addEventListener('click', () => {
    performBallDraw(problem);
  });

  resetButton.addEventListener('click', () => {
    resetBallExperiment();
    updateBallStatistics();
  });
}

function performBallDraw(problem) {

  if (ballAnimating || !visualizationGroup) return;

  const balls = visualizationGroup.children.filter(
    object => object.userData.isBall
  );

  if (!balls.length) return;

  ballAnimating = true;

  const button = ballLearningPanel.querySelector(
    '#ball-draw-button'
  );

  const result = ballLearningPanel.querySelector(
    '#ball-draw-result'
  );

  button.disabled = true;

  // Pilih satu bola secara acak
  const randomIndex = Math.floor(
    Math.random() * balls.length
  );

  const selectedBall = balls[randomIndex];

  const selectedColor = selectedBall.userData.ballColor;

  const originalPosition =
    selectedBall.userData.originalPosition.clone();

  const isSuccess = selectedColor === problem.target;

  // Hitung percobaan
  ballTrials++;

  if (isSuccess) {
    ballSuccesses++;
  }

  result.textContent = isSuccess
    ? `🎉 Berhasil! Kamu mendapatkan bola ${selectedColor}.`
    : `Bola yang terambil adalah ${selectedColor}. Belum sesuai dengan target ${problem.target}.`;

  // Posisi tujuan animasi
  const startPosition = selectedBall.position.clone();

  const endPosition = startPosition.clone();

  endPosition.y += 2.2;
  endPosition.x += 1.5;

  const duration = 700;
  const startTime = performance.now();

  function animateDraw(now) {

    const progress = Math.min(
      (now - startTime) / duration,
      1
    );

    // Gerakan halus
    const eased = 1 - Math.pow(1 - progress, 3);

    selectedBall.position.lerpVectors(
      startPosition,
      endPosition,
      eased
    );

    selectedBall.scale.setScalar(
      1 + Math.sin(progress * Math.PI) * 0.35
    );

    if (progress < 1) {

      ballAnimationFrame =
        requestAnimationFrame(animateDraw);

    } else {

      // Kembalikan bola ke posisi awal
      selectedBall.position.copy(originalPosition);

      selectedBall.scale.setScalar(1);

      ballAnimating = false;

      button.disabled = false;

      updateBallStatistics();
    }
  }

  ballAnimationFrame =
    requestAnimationFrame(animateDraw);

  updateBallStatistics();
}

function updateBallStatistics() {

  if (!ballLearningPanel) return;

  const percentage = ballTrials > 0
    ? (ballSuccesses / ballTrials) * 100
    : 0;

  ballLearningPanel.querySelector(
    '#ball-trials'
  ).textContent = ballTrials;

  ballLearningPanel.querySelector(
    '#ball-successes'
  ).textContent = ballSuccesses;

  ballLearningPanel.querySelector(
    '#ball-frequency'
  ).textContent = percentage.toFixed(2) + '%';

  const explanation = ballLearningPanel.querySelector(
    '#ball-explanation'
  );

  if (ballTrials === 0) {
    explanation.textContent =
      'Belum ada percobaan. Cobalah mengambil bola untuk melihat bagaimana hasil peluang bekerja.';
    return;
  }

  explanation.textContent =
    `Dari ${ballTrials} percobaan, kamu mendapatkan ` +
    `${ballSuccesses} bola ${problemTargetColor()}. ` +
    `Frekuensi relatifnya adalah ${ballSuccesses}/${ballTrials} ` +
    `atau ${percentage.toFixed(2)}%.`;
}

function problemTargetColor() {
  return ballLearningPanel?.dataset.target || 'merah';
}

function resetBallExperiment() {

  cancelAnimationFrame(ballAnimationFrame);

  ballAnimating = false;

  ballTrials = 0;
  ballSuccesses = 0;

  if (!visualizationGroup) return;

  visualizationGroup.children.forEach(object => {

    if (!object.userData.isBall) return;

    object.position.copy(
      object.userData.originalPosition
    );

    object.scale.setScalar(1);
  });

  const button = ballLearningPanel?.querySelector(
    '#ball-draw-button'
  );

  if (button) button.disabled = false;

  const result = ballLearningPanel?.querySelector(
    '#ball-draw-result'
  );

  if (result) {
    result.textContent =
      'Percobaan direset. Silakan mulai kembali!';
  }
}


/* ==========================================
   SAMPLE SPACE RENDERING
========================================== */

function createSolverDieFace(value) {
  const face = document.createElement('span');
  face.className = 'mini-die-face solver-sample-die';
  face.setAttribute('aria-hidden', 'true');

  const positions = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8]
  };
  const pips = positions[value];

  if (!pips) {
    face.classList.add('solver-sample-die-number');
    face.textContent = String(value);
    return face;
  }

  for (let index = 0; index < 9; index += 1) {
    const pip = document.createElement('i');
    if (pips.includes(index)) pip.className = 'pip';
    face.appendChild(pip);
  }
  return face;
}

function renderSamples(problem) {
  ui.sample.replaceChildren();

  for (const item of problem.sample) {
    const chip = document.createElement('span');

    chip.className =
      `solver-sample-item${item.favorable ? ' favorable' : ''}`;

    if (problem.model === 'dice') {
      const values = item.values || [item.first, item.second];
      const eventType = problem.interpretation?.eventType || 'sum_equals';
      const target = problem.interpretation?.target;
      chip.classList.add('solver-sample-item--dice');
      chip.setAttribute('aria-label', `Dadu ${values.join(', ')}${item.favorable ? ', memenuhi kejadian' : ''}`);
      const dice = document.createElement('span');
      dice.className = 'solver-sample-dice';
      values.forEach((value, index) => {
        if (index > 0) {
          const separator = document.createElement('i');
          separator.className = 'solver-sample-die-separator';
          separator.textContent = '+';
          dice.appendChild(separator);
        }
        dice.appendChild(createSolverDieFace(value));
      });
      chip.appendChild(dice);
      const matches = values.filter((value) => value === target).length;
      const detail = {
        sum_equals: `jumlah ${item.sum}`,
        product_equals: `hasil kali ${values.reduce((product, value) => product * value, 1)}`,
        same_faces: values.every((value) => value === values[0])
          ? 'semua dadu sama'
          : 'mata dadu berbeda',
        at_least_one_face_equals: `${matches} dadu menunjukkan ${target}`,
        at_most_one_face_equals: `${matches} dadu menunjukkan ${target}`
      }[eventType] || `jumlah ${item.sum}`;
      chip.title = `Dadu ${values.join(', ')}; ${detail}`;
    } else if (problem.model === 'dice-single') {
      chip.classList.add('solver-sample-item--dice');
      chip.setAttribute('aria-label', `Dadu ${item.value}${item.favorable ? ', memenuhi kejadian' : ''}`);
      chip.appendChild(createSolverDieFace(item.value));
    } else {
      chip.textContent = item.value;
    }

    ui.sample.appendChild(chip);
  }
}

/* ==========================================
   SHOW SOLUTION
========================================== */

function showSolution(problem) {
  ui.output.hidden = false;
  if (ui.aiBreakdown) ui.aiBreakdown.hidden = true;
  const hasGuidedVisualization = problem.model !== 'binomial';
  ui.scene.hidden = !hasGuidedVisualization;
  if (ui.guidedLearning) ui.guidedLearning.hidden = !hasGuidedVisualization;

if (problem.kind === 'binomial') {
  ui.answer.textContent = problem.fraction;
  ui.percentage.textContent = `${problem.percentage.toFixed(2)}%`;
  ui.fraction.textContent = problem.formula;
} else if (problem.kind === 'counting') {

  ui.answer.textContent =
    problem.answerValue;

  ui.percentage.textContent =
    `${problem.answerLabel} yang mungkin`;

  ui.fraction.textContent =
    `${problem.formula} = ${problem.answerValue}`;

} else {

  ui.answer.textContent =
    problem.fraction;

  ui.percentage.textContent =
    `${problem.percentage.toFixed(2)}%`;

  ui.fraction.textContent =
    `${problem.favorable}/${problem.total} = ${problem.fraction}`;
}

  ui.steps.replaceChildren();

  problem.steps.forEach((step) => {
    const li = document.createElement('li');

    li.textContent = step;

    ui.steps.appendChild(li);
  });

  ui.summary.textContent =
    problem.summary;
  ui.understanding.textContent =
    problem.interpretation?.interpretation || problem.description || 'Tentukan kejadian yang dicari, lalu bandingkan hasil yang memenuhi dengan seluruh kemungkinan.';

  renderSamples(problem);

  showVisualization(problem);

  // Kirim hasil analisis ke Step-by-Step Learning Engine
if (hasGuidedVisualization) {
  window.dispatchEvent(
    new CustomEvent('probability:solution-ready', {
      detail: problem
    })
  );
}

  ui.output.scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });
}

/* ==========================================
   INITIALIZE THREE.JS
========================================== */

function initializeScene() {
  if (!ui.scene) return;

  try {
    scene = new THREE.Scene();

    const themeColors = getSceneThemeColors();
    scene.background =
      new THREE.Color(themeColors.background || '#edf7ef');

    camera = new THREE.PerspectiveCamera(
      38,
      1,
      0.1,
      100
    );

    camera.position.set(3, 2.5, 5);
    camera.lookAt(0, 0, 0);

    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false
    });

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 2)
    );

    renderer.outputColorSpace =
      THREE.SRGBColorSpace;

    ui.scene.appendChild(renderer.domElement);

    controls = new OrbitControls(
      camera,
      renderer.domElement
    );

    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 3;
    controls.maxDistance = 9;

    scene.add(
      new THREE.HemisphereLight(
        0xf4fff6,
        0x829584,
        2.3
      )
    );

    const light = new THREE.DirectionalLight(
      0xffffff,
      3
    );

    light.position.set(4, 5, 5);

    scene.add(light);

    const platformMaterial = new THREE.MeshStandardMaterial({
      color: themeColors.platform || 0xc6decc,
      roughness: 0.6
    });
    const platform = new THREE.Mesh(
      new THREE.CylinderGeometry(
        1.6, 1.6, 0.1, 48
      ),
      platformMaterial
    );

    platform.position.y = -1.05;

    scene.add(platform);
    unsubscribeTheme = subscribeToThemeChange((theme, colors) => {
      scene.background.set(colors.background);
      platformMaterial.color.set(colors.platform);
    });

    resizeScene();

    resizeObserver = new ResizeObserver(resizeScene);

    resizeObserver.observe(ui.scene);

    function render() {
      animationFrame =
        requestAnimationFrame(render);

      if (visualizationGroup) {
        if (!sceneOutcomeAnimation) visualizationGroup.rotation.y += 0.0015;
      }

      updateSceneOutcomeAnimation(performance.now());
      controls.update();

      renderer.render(scene, camera);
    }

    render();

  } catch (error) {
    console.error('Solver 3D initialization error:', error);

    ui.visualDescription.textContent =
      'Visualisasi 3D tidak dapat dijalankan. Periksa dukungan WebGL di browser.';
  }
}

function resizeScene() {
  if (!renderer || !camera || !ui.scene) return;

  const width = Math.max(ui.scene.clientWidth, 280);
  const height = Math.max(ui.scene.clientHeight, 220);

  camera.aspect = width / height;

  camera.updateProjectionMatrix();

  renderer.setSize(width, height, false);
}

function updateSceneOutcomeAnimation(now) {
  if (!sceneOutcomeAnimation) return;

  const animation = sceneOutcomeAnimation;
  animation.elapsed += animation.lastTime
    ? Math.min((now - animation.lastTime) / 1000, 0.05)
    : 0;
  animation.lastTime = now;
  const progress = Math.min(animation.elapsed / animation.duration, 1);
  const eased = 1 - Math.pow(1 - progress, 3);

  if (animation.type === 'dice' || animation.type === 'coin') {
    for (const item of animation.items) {
      if (progress < 0.72) {
        const tumble = progress / 0.72;
        const spin = new THREE.Quaternion().setFromEuler(new THREE.Euler(
          tumble * Math.PI * 4.5,
          tumble * Math.PI * 5.5,
          tumble * Math.PI * 3.5
        ));
        const object = item.die || item.coin;
        object.quaternion.copy(spin).multiply(item.start);
        if (item.die) {
          object.position.copy(item.basePosition);
          object.position.y += Math.sin(tumble * Math.PI) * 1.5;
        }
      } else {
        const object = item.die || item.coin;
        if (!item.settleStart) item.settleStart = object.quaternion.clone();
        const settleProgress = (progress - 0.72) / 0.28;
        object.quaternion.copy(item.settleStart).slerp(item.target, 1 - (1 - settleProgress) ** 3);
        if (item.die) object.position.copy(item.basePosition);
      }
    }
  } else if (animation.type === 'balls') {
    for (const item of animation.items) {
      item.ball.position.lerpVectors(item.basePosition, item.targetPosition, eased);
      item.ball.scale.setScalar(1 + Math.sin(progress * Math.PI) * 0.18);
    }
  } else if (animation.type === 'card') {
    const { card, basePosition } = animation.items[0];
    card.position.copy(basePosition);
    card.position.y += Math.sin(progress * Math.PI) * 1.05;
    card.rotation.y = -0.15 + eased * 0.3;
  }

  if (progress === 1) {
    if (animation.type === 'dice' || animation.type === 'coin') {
      for (const item of animation.items) {
        const object = item.die || item.coin;
        object.quaternion.copy(item.target);
        if (item.die) object.position.copy(item.basePosition);
      }
    } else if (animation.type === 'balls') {
      for (const item of animation.items) {
        item.ball.position.copy(item.targetPosition);
        item.ball.scale.setScalar(1);
      }
    } else if (animation.type === 'card') {
      const { card, basePosition } = animation.items[0];
      card.position.copy(basePosition);
      card.position.y += 0.25;
      card.rotation.y = 0.15;
    }
    sceneOutcomeAnimation = null;
    ui.animateOutcome.disabled = false;
  }
}

/* ==========================================
   RUN ANALYSIS
========================================== */

function setDiagnostics(source, requestStatus, interpretationStatus) {
  ui.status.dataset.interpretationSource = source;
  ui.status.dataset.requestStatus = requestStatus;
  ui.status.dataset.interpretationStatus = interpretationStatus;
}

function hideInterpretationCard() {
  ui.interpretationCard.hidden = true;
  ui.correction.hidden = true;
  ui.confirm.hidden = true;
  ui.change.hidden = true;
}

function showInterpretationCard(interpretation, question) {
  pendingInterpretation = interpretation;
  pendingQuestion = question;
  ui.output.hidden = true;
  ui.interpretationCard.hidden = false;
  ui.interpretationText.textContent = interpretation.interpretation ||
    'Saya belum yakin memahami maksud soal.';
  ui.clarification.textContent = interpretation.clarification ||
    (interpretation.missingInformation.length
      ? `Informasi yang belum ada: ${interpretation.missingInformation[0]}.`
      : '');
  ui.confirm.hidden = interpretation.status !== 'needs_confirmation';
  ui.change.hidden = interpretation.status !== 'needs_confirmation';
  ui.correction.hidden = interpretation.status === 'needs_confirmation';
  ui.correctionInput.value = '';
  ui.correctionInput.placeholder = interpretation.status === 'clarification'
    ? 'Jawab pertanyaan klarifikasi di atas...'
    : 'Jelaskan maksud soal yang benar...';
  ui.correctionSubmit.textContent = interpretation.status === 'clarification'
    ? 'Kirim jawaban'
    : 'Kirim koreksi';
}

function solveConfirmedInterpretation(interpretation, source, confirmedByUser = false) {
  const confirmed = validateInterpretation({
    ...interpretation,
    status: 'success',
    confidence: confirmedByUser
      ? Math.max(interpretation.confidence, 0.75)
      : interpretation.confidence,
    missingInformation: []
  });
  if (!confirmed.valid || confirmed.data.status !== 'success') {
    ui.status.textContent = confirmed.valid
      ? 'Interpretasi belum lengkap dan belum dapat dihitung.'
      : confirmed.error;
    ui.status.classList.add('error');
    return;
  }

  const validatedInterpretation = confirmed.data;
  pendingInterpretation = validatedInterpretation;
  const binomialResult = validatedInterpretation.category === 'binomial'
    ? solveBinomialInterpretation(validatedInterpretation)
    : null;
  const diceResult = solveDiceInterpretation(validatedInterpretation);
  const canonicalProblem = binomialResult || diceResult
    ? null
    : toCanonicalProblem(validatedInterpretation);
  const result = binomialResult || diceResult || (canonicalProblem
    ? analyzeProblem(canonicalProblem)
    : null);

  if (!result || result.error) {
    ui.output.hidden = true;
    ui.status.textContent = 'Interpretasi dipahami, tetapi kategori ini belum didukung mesin perhitungan lokal.';
    ui.status.classList.add('error');
    setDiagnostics(source, 'completed', 'unsupported');
    return;
  }

  result.interpretation = validatedInterpretation;
  if (validatedInterpretation.category === 'balls') {
    result.summary = validatedInterpretation.interpretation;
  }
  ui.interpretationCard.hidden = true;
  ui.status.classList.remove('error');
  ui.status.textContent = `Interpretasi ${source === 'local' ? 'lokal' : 'AI'} dikonfirmasi. Jawaban dihitung oleh mesin matematika lokal.`;
  setDiagnostics(source, 'completed', 'success');
  showSolution(result);
}

function showAiSolution(interpretation) {
  const { solution } = interpretation;
  const problem = {
    model: 'ai',
    title: solution.visualization.title,
    description: interpretation.interpretation || solution.conclusion,
    aiSolution: solution
  };
  ui.output.hidden = false;
  ui.scene.hidden = false;
  ui.animateOutcome.hidden = false;
  ui.animateOutcome.disabled = false;
  ui.animateOutcome.textContent = 'Sorot hasil soal';
  ui.sceneOutcome.textContent = 'Visualisasi 3D objek pada soal akan ditampilkan di sini.';
  if (ui.guidedLearning) ui.guidedLearning.hidden = false;
  ui.aiBreakdown.hidden = false;
  ui.aiKnown.replaceChildren();
  solution.known.forEach((fact) => {
    const item = document.createElement('li');
    item.textContent = fact;
    ui.aiKnown.appendChild(item);
  });
  ui.aiAsked.textContent = solution.asked;
  ui.aiAnalysis.textContent = solution.analysis;
  ui.answer.textContent = solution.answer;
  ui.percentage.textContent = 'Dihitung oleh Gemini';
  ui.fraction.textContent = solution.formula;
  ui.steps.replaceChildren();
  solution.steps.forEach((step) => {
    const item = document.createElement('li');
    item.textContent = step;
    ui.steps.appendChild(item);
  });
  ui.summary.textContent = solution.conclusion;
  ui.understanding.textContent = solution.asked;
  ui.sample.replaceChildren();
  solution.visualization.items.forEach((visualItem) => {
    const item = document.createElement('span');
    item.className = `solver-sample-item${visualItem.favorable ? ' favorable' : ''}`;
    item.textContent = `${visualItem.label}: ${visualItem.count}${visualItem.favorable ? ' — memenuhi kejadian' : ''}`;
    ui.sample.appendChild(item);
  });
  showVisualization(problem);
  window.dispatchEvent(new CustomEvent('probability:solution-ready', { detail: problem }));
  ui.output.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function add2dLabel(parent, text, className = '') {
  const label = document.createElement('span');
  label.className = className;
  label.textContent = text;
  parent.appendChild(label);
  return label;
}

function renderSolver2D(problem, selected = null) {
  const sceneCard = document.createElement('div');
  sceneCard.className = 'solver-2d-stage';
  const visual = document.createElement('div');
  visual.className = 'solver-2d-objects';
  const outcome = selected || chooseFavorableSample(problem);

  if (problem.model === 'dice' || problem.model === 'dice-single') {
    const values = outcome
      ? outcome.values || (Number.isInteger(outcome.value)
        ? [outcome.value]
        : [outcome.first, outcome.second].filter(Number.isInteger))
      : [];
    values.forEach((value, index) => {
      if (index) add2dLabel(visual, problem.interpretation?.eventType === 'product_equals' ? '×' : '+', 'solver-2d-operator');
      const die = createSolverDieFace(value);
      die.classList.add('solver-2d-die');
      die.setAttribute('aria-label', `Dadu menunjukkan ${value}`);
      visual.appendChild(die);
    });
    if (values.length > 1) {
      add2dLabel(visual, '=', 'solver-2d-operator');
      const total = problem.interpretation?.eventType === 'product_equals'
        ? values.reduce((product, value) => product * value, 1)
        : values.reduce((sum, value) => sum + value, 0);
      add2dLabel(visual, String(total), 'solver-2d-result');
    }
    if (!values.length) add2dLabel(visual, 'Ruang sampel dadu', 'solver-2d-placeholder');
  } else if (problem.model === 'balls') {
    const counts = problem.counts || {};
    Object.entries(counts).forEach(([color, count]) => {
      if (count < 1) return;
      const item = document.createElement('div');
      item.className = `solver-2d-item${color === problem.target ? ' favorable' : ''}`;
      const dot = document.createElement('i');
      dot.className = 'solver-2d-ball';
      dot.dataset.color = color.toLowerCase();
      item.appendChild(dot);
      add2dLabel(item, color);
      add2dLabel(item, `${count} bola`, 'solver-2d-count');
      visual.appendChild(item);
    });
    if (!visual.childElementCount) add2dLabel(visual, problem.description || 'Komposisi bola', 'solver-2d-placeholder');
  } else if (problem.model === 'coin') {
    const coins = problem.sample?.length ? problem.sample.slice(0, 3) : [{ value: 'ANGKA', favorable: true }];
    coins.forEach((sample) => {
      const coin = document.createElement('div');
      coin.className = `solver-2d-coin${sample.favorable ? ' favorable' : ''}`;
      add2dLabel(coin, sample.value === 'ANGKA' ? 'A' : 'G', 'solver-2d-coin-symbol');
      add2dLabel(coin, sample.value || 'Koin', 'solver-2d-count');
      visual.appendChild(coin);
    });
  } else if (problem.model === 'cards') {
    const cards = outcome ? [outcome] : (problem.sample || []).slice(0, 3);
    cards.forEach((sample) => {
      const card = document.createElement('div');
      card.className = `solver-2d-card${sample.favorable ? ' favorable' : ''}${/[♥♦]/.test(sample.value || '') ? ' red-suit' : ''}`;
      add2dLabel(card, sample.value || 'A', 'solver-2d-card-value');
      add2dLabel(card, sample.favorable ? '✓' : '♠', 'solver-2d-card-suit');
      visual.appendChild(card);
    });
    if (!cards.length) add2dLabel(visual, 'Kartu terpilih', 'solver-2d-placeholder');
  } else if (problem.model === 'ai' && problem.aiSolution?.visualization?.items) {
    problem.aiSolution.visualization.items.forEach((item) => {
      const object = document.createElement('div');
      object.className = `solver-2d-item${item.favorable ? ' favorable' : ''}`;
      const shape = document.createElement('i');
      shape.className = `solver-2d-shape shape-${item.shape}`;
      shape.dataset.color = item.color.toLowerCase();
      object.appendChild(shape);
      add2dLabel(object, item.label);
      add2dLabel(object, `×${item.count}`, 'solver-2d-count');
      visual.appendChild(object);
    });
  } else if (problem.kind === 'counting' || problem.model === 'counting') {
    add2dLabel(visual, problem.formula || problem.fraction || 'Kombinasi', 'solver-2d-formula');
    add2dLabel(visual, '=', 'solver-2d-operator');
    add2dLabel(visual, String(problem.answerValue ?? problem.favorable ?? ''), 'solver-2d-result');
  } else if (problem.model === 'conditional') {
    const diagram = document.createElement('div');
    diagram.className = 'solver-2d-venn';
    add2dLabel(diagram, 'A', 'solver-2d-set solver-2d-set-a');
    add2dLabel(diagram, 'B', 'solver-2d-set solver-2d-set-b');
    add2dLabel(visual, problem.fraction || 'P(A | B)', 'solver-2d-formula');
    visual.appendChild(diagram);
  } else {
    add2dLabel(visual, problem.formula || problem.description || 'Hasil analisis', 'solver-2d-formula');
    add2dLabel(visual, problem.fraction || '', 'solver-2d-result');
  }

  sceneCard.appendChild(visual);
  const caption = problem.aiSolution?.visualization?.caption || problem.description || problem.summary || 'Diagram 2D hasil analisis.';
  add2dLabel(sceneCard, caption, 'solver-2d-caption');
  return sceneCard;
}

function showVisualization(problem) {
  currentVisualProblem = problem;
  sceneOutcomeAnimation = null;
  if (!ui.scene) return;
  ui.scene.hidden = false;
  if (ui.guidedLearning) ui.guidedLearning.hidden = false;
  ui.scene.replaceChildren(renderSolver2D(problem));
  ui.scene.classList.add('solver-scene-2d');
  ui.sceneOutcome.textContent = 'Diagram 2D menandai hasil yang memenuhi kejadian.';
  ui.visualDescription.textContent = problem.aiSolution?.visualization?.caption || problem.description || 'Diagram 2D menyesuaikan objek dan kejadian pada soal.';
  ui.animateOutcome.hidden = !problem.sample?.length && problem.model !== 'ai';
  ui.animateOutcome.disabled = false;
  ui.animateOutcome.textContent = 'Peragakan hasil';
}

function animateProblemOutcome(problem) {
  if (!ui.scene) return;
  const item = chooseFavorableSample(problem);
  if (!item && problem.model !== 'ai') return;
  ui.scene.replaceChildren(renderSolver2D(problem, item));
  ui.scene.classList.remove('is-animating');
  void ui.scene.offsetWidth;
  ui.scene.classList.add('is-animating');
  if (problem.model === 'ai') {
    const matched = problem.aiSolution.visualization.items
      .filter((visualItem) => visualItem.favorable)
      .map((visualItem) => `${visualItem.label} (${visualItem.count})`);
    ui.sceneOutcome.textContent = matched.length
      ? `Objek yang memenuhi kejadian disorot: ${matched.join(', ')}.`
      : 'Tidak ada objek yang ditandai memenuhi kejadian.';
  } else {
    ui.sceneOutcome.textContent = describeVisualOutcome(problem, item);
  }
  ui.animateOutcome.disabled = true;
  window.setTimeout(() => {
    ui.scene.classList.remove('is-animating');
    ui.animateOutcome.disabled = false;
  }, 450);
}

function processInterpretation(interpretation, diagnostics, question) {
  setDiagnostics(
    diagnostics.interpretationSource,
    diagnostics.requestStatus,
    interpretation.status
  );
  ui.status.classList.remove('error');

  if (interpretation.status === 'ai_solved') {
    hideInterpretationCard();
    showAiSolution(interpretation);
    ui.status.textContent =
      'Soal diselesaikan oleh Gemini karena belum tersedia di mesin lokal. Periksa kembali hasilnya.';
    setDiagnostics(diagnostics.interpretationSource, diagnostics.requestStatus, 'ai_solved');
    return;
  }

  if (interpretation.status === 'unsupported') {
    hideInterpretationCard();
    ui.output.hidden = true;
    ui.status.textContent =
      `${interpretation.interpretation || 'Jenis soal ini berada di luar cakupan.'} Mesin lokal saat ini belum mendukung kategori tersebut.`;
    return;
  }

  if (['needs_confirmation', 'clarification', 'uncertain'].includes(interpretation.status)) {
    showInterpretationCard(interpretation, question);
    ui.status.textContent = interpretation.status === 'needs_confirmation'
      ? 'Periksa interpretasi sementara sebelum perhitungan.'
      : interpretation.status === 'clarification'
        ? 'Satu informasi tambahan diperlukan sebelum soal dapat dihitung.'
        : 'AI belum yakin memahami soal. Jelaskan kembali maksudnya.';
    return;
  }

  hideInterpretationCard();
  solveConfirmedInterpretation(interpretation, diagnostics.interpretationSource);
}

async function runAnalysis() {
  if (ui.submit.disabled) return;
  const requestId = ++activeAnalysis;
  const rawText = ui.question.value;

  ui.status.classList.remove('error');
  hideInterpretationCard();
  pendingInterpretation = null;
  pendingQuestion = '';

  if (!rawText.trim()) {
    ui.output.hidden = true;
    ui.status.textContent = 'Masukkan soal terlebih dahulu.';
    ui.status.classList.add('error');
    return;
  }

  ui.submit.disabled = true;
  ui.output.hidden = true;
  ui.status.classList.add('is-loading');
  ui.status.textContent =
    'AI sedang memahami maksud matematika dari soal...';

  try {
    const response = await requestInterpretation(rawText, {}, ({ retries, delayMs }) => {
      if (requestId !== activeAnalysis) return;
      ui.status.textContent =
        `Layanan AI sedang sibuk. Saya tetap mencoba (${retries}); mencoba lagi dalam ${Math.ceil(delayMs / 1000)} detik...`;
    }, ({ elapsedSeconds }) => {
      if (requestId !== activeAnalysis) return;
      ui.status.textContent =
        `AI masih memproses soal... Waktu tunggu ${elapsedSeconds} detik. Halaman tetap aktif.`;
    });
    if (requestId !== activeAnalysis) return;
    processInterpretation(response.interpretation, response.diagnostics, rawText);
  } catch (error) {
    if (requestId !== activeAnalysis) return;
    ui.output.hidden = true;
    ui.status.textContent =
      `Analisis AI belum berhasil. ${error.message}`;
    ui.status.classList.add('error');
    setDiagnostics('gemini', error.requestStatus || 'error', 'uncertain');
  } finally {
    if (requestId === activeAnalysis) {
      ui.submit.disabled = false;
      ui.status.classList.remove('is-loading');
    }
  }
}

ui.confirm.addEventListener('click', () => {
  if (!pendingInterpretation || pendingInterpretation.status !== 'needs_confirmation') return;
  solveConfirmedInterpretation({ ...pendingInterpretation }, 'gemini', true);
});

ui.animateOutcome.addEventListener('click', () => {
  if (currentVisualProblem && !ui.animateOutcome.disabled) {
    animateProblemOutcome(currentVisualProblem);
  }
});

ui.change.addEventListener('click', () => {
  ui.correction.hidden = false;
  ui.correctionInput.focus();
});

ui.correctionSubmit.addEventListener('click', async () => {
  const correction = ui.correctionInput.value.trim();
  if (!correction || !pendingInterpretation || ui.correctionSubmit.disabled) return;

  const requestId = ++activeAnalysis;
  const previousInterpretation = pendingInterpretation;
  const question = pendingQuestion;
  ui.correctionSubmit.disabled = true;
  ui.status.classList.remove('error');
  ui.status.classList.add('is-loading');
  ui.status.textContent = 'AI sedang memperbarui interpretasi berdasarkan jawabanmu...';

  try {
    const response = await requestInterpretation(question, {
      previousInterpretation,
      correction
    }, ({ retries, delayMs }) => {
      if (requestId !== activeAnalysis) return;
      ui.status.textContent =
        `Layanan AI sedang sibuk. Saya tetap mencoba (${retries}); mencoba lagi dalam ${Math.ceil(delayMs / 1000)} detik...`;
    }, ({ elapsedSeconds }) => {
      if (requestId !== activeAnalysis) return;
      ui.status.textContent =
        `AI masih memperbarui interpretasi... Waktu tunggu ${elapsedSeconds} detik. Halaman tetap aktif.`;
    });
    if (requestId !== activeAnalysis) return;
    processInterpretation(response.interpretation, response.diagnostics, question);
  } catch (error) {
    if (requestId !== activeAnalysis) return;
    ui.status.textContent = `Interpretasi belum dapat diperbarui: ${error.message}`;
    ui.status.classList.add('error');
    setDiagnostics('gemini', error.requestStatus || 'error', 'uncertain');
  } finally {
    if (requestId === activeAnalysis) {
      ui.correctionSubmit.disabled = false;
      ui.status.classList.remove('is-loading');
    }
  }
});

/* ==========================================
   EXAMPLE BUTTONS
========================================== */

document.querySelectorAll(
  '[data-solver-example]'
).forEach((button) => {
  button.addEventListener('click', () => {
    ui.question.value =
      button.dataset.solverExample;

    runAnalysis();
  });
});

/* ==========================================
   SUBMIT
========================================== */

ui.submit.addEventListener(
  'click',
  runAnalysis
);

ui.question.addEventListener(
  'keydown',
  (event) => {
    if (
      event.key === 'Enter' &&
      (event.ctrlKey || event.metaKey)
    ) {
      runAnalysis();
    }
  }
);

/* ==========================================
   INITIALIZATION
========================================== */

window.addEventListener(
  'pagehide',
  () => {
    cancelAnimationFrame(animationFrame);
  },
  { once: true }
);

export { analyzeProblem, runAnalysis, solveSingleDie, solveTwoDice };
