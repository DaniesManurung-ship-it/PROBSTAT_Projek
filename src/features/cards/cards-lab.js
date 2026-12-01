
import * as THREE from 'three';
import { OrbitControls } from
  'three/addons/controls/OrbitControls.js';
import { observeRendererSize } from '../../utils/visualization/observe-renderer-size.js';
import { getSceneThemeColors, subscribeToThemeChange } from '../../app/theme.js';
import {
  CARD_RANKS,
  CARD_SUITS,
  createDeck,
  getCardEventOutcomes,
  parseCardEvent,
  shuffleDeck,
} from './cards-probability.js';

/* ======================================
   PLAYING CARD PROBABILITY LAB
====================================== */

const $ = (id) => document.getElementById(id);

/* ======================================
   MATH HELPERS
====================================== */

function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }

function simplifyFraction(num, den) {
  if (den === 0 || num === 0) return `${num}/${den}`;
  const g = gcd(Math.abs(num), Math.abs(den));
  return `${num / g}/${den / g}`;
}

/* ======================================
   TEXTURE KARTU 3D
====================================== */

function createFrontTexture(card) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#fffdf5';
  ctx.fillRect(0, 0, 512, 720);
  ctx.strokeStyle = '#d4b779';
  ctx.lineWidth = 15;
  ctx.strokeRect(10, 10, 492, 700);

  const color = card.red ? '#c73545' : '#172d44';
  ctx.fillStyle = color;

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = 'bold 75px Georgia';
  ctx.fillText(card.rank, 42, 30);
  ctx.font = 'bold 90px Georgia';
  ctx.fillText(card.symbol, 35, 100);

  ctx.font = 'bold 235px Georgia';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(card.symbol, 256, 360);

  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.font = 'bold 75px Georgia';
  ctx.fillText(card.rank, 470, 680);
  ctx.font = 'bold 90px Georgia';
  ctx.fillText(card.symbol, 470, 610);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createBackTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#9f1239';
  ctx.fillRect(0, 0, 512, 720);
  ctx.strokeStyle = 'rgba(255,255,255,.82)';
  ctx.lineWidth = 9;
  ctx.strokeRect(25, 25, 462, 670);
  ctx.strokeStyle = 'rgba(255,255,255,.18)';
  ctx.lineWidth = 3;

  for (let i = -720; i < 800; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 720, 720);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(255,255,255,.78)';
  ctx.lineWidth = 4;
  ctx.strokeRect(70, 95, 372, 530);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/* ======================================
   INITIALIZE LAB
====================================== */

function startCardsLab() {
  const ui = {
    host:      $('cards-scene'),
    draw:      $('draw-card'),
    reset:     $('reset-cards'),
    event:     $('card-event'),
    eventPreset: $('card-event-preset'),
    applyEvent: $('apply-card-event'),
    eventStatus: $('cards-event-status'),
    deckPreset: $('cards-deck-preset'),
    deckSuits: [...document.querySelectorAll('[data-card-suit]')],
    deckRanks: [...document.querySelectorAll('[data-card-rank]')],
    deckSize: $('cards-deck-size'),
    deckLabel: $('cards-deck-label'),
    deckPreview: $('cards-deck-preview'),
    applyDeck: $('apply-card-deck'),
    deckStatus: $('cards-deck-status'),
    status:    $('cards-status'),
    total:     $('cards-total'),
    remaining: $('cards-remaining'),
    hits:      $('cards-hits'),
    theory:    $('cards-theory'),
    last:      $('cards-last'),
    rate:      $('cards-hit-rate'),
    bar:       $('cards-hit-bar'),
    insight:   $('cards-insight'),
    sampleCount: $('cards-sample-count'),
    sampleDescription: $('cards-sample-description'),
    sampleGrid: $('cards-sample-grid'),
    sampleEventLabel: $('cards-sample-event-label'),
    probabilitySteps: $('cards-probability-steps'),
    probabilityQuestion: $('cards-probability-question'),
    answerFraction: $('cards-answer-fraction'),
    answerPercent: $('cards-answer-percent'),
    answerDescription: $('cards-answer-description'),
    answerTrack: $('cards-answer-progress'),
    answerBar: $('cards-answer-bar'),
    answerCount: $('cards-answer-count'),
  };

  if (Object.values(ui).some((element) => !element)) {
    console.warn('Cards Lab: elemen HTML belum lengkap.');
    return;
  }
  if (!ui.deckSuits.length || !ui.deckRanks.length) {
    console.error('Cards Lab: pilihan jenis atau nilai kartu tidak ditemukan.');
    return;
  }

  const rankLabels = { A: 'As', J: 'Jack', Q: 'Queen', K: 'King' };
  const suitLabels = new Map(CARD_SUITS.map(({ name, label }) => [
    name,
    label[0] + label.slice(1).toLowerCase(),
  ]));

  function addPresetOptions(groupId, options) {
    const group = $(groupId);
    options.forEach(({ value, label }) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label;
      group.appendChild(option);
    });
  }

  function populateEventPresets() {
    addPresetOptions('card-event-rank-options', CARD_RANKS.map((rank) => {
      const label = rankLabels[rank] ?? rank;
      return { value: label, label: `Semua kartu ${label}` };
    }));
    addPresetOptions('card-event-suit-options', CARD_SUITS.map(({ name }) => {
      const label = suitLabels.get(name);
      return { value: label, label: `Semua kartu ${label}` };
    }));
    addPresetOptions('card-event-combination-options', CARD_RANKS.flatMap((rank) => {
      const rankLabel = rankLabels[rank] ?? rank;
      return CARD_SUITS.map(({ name }) => {
        const suitLabel = suitLabels.get(name);
        return {
          value: `${rankLabel} ${suitLabel}`,
          label: `${rankLabel} ${suitLabel}`,
        };
      });
    }));
    addPresetOptions('card-event-color-combination-options', CARD_RANKS.flatMap((rank) => {
      const rankLabel = rankLabels[rank] ?? rank;
      return ['merah', 'hitam'].map((color) => ({
        value: `${rankLabel} ${color}`,
        label: `${rankLabel} · ${color}`,
      }));
    }));
  }

  populateEventPresets();

  const deckConfig = {
    suits: CARD_SUITS.map(({ name }) => name),
    ranks: [...CARD_RANKS],
  };
  let configuredDeck = createDeck(deckConfig);
  let deck = shuffleDeck(configuredDeck);
  let selectedEvent;
  try {
    selectedEvent = parseCardEvent(ui.event.value);
  } catch (error) {
    console.error('Kejadian kartu awal tidak valid:', error);
    ui.eventStatus.textContent = error.message;
    return;
  }
  let drawnCards = [];
  let flip = null;
  let animationFrame = null;

  /* LIVE PROBABILITY STATE */
  let liveHistory = [];
  let preDrawInfo = null;
  let liveUI = null;

  /* ======================================
     THREE.JS SCENE
  ====================================== */

  const scene = new THREE.Scene();
  const themeColors = getSceneThemeColors();
  scene.background = new THREE.Color('#f8fafc');

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0.5, 6.5);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  ui.host.replaceChildren(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 4;
  controls.maxDistance = 9;
  controls.target.set(0, 0, 0);

  scene.add(new THREE.HemisphereLight(0xf4fff6, 0x829584, 2));

  const light = new THREE.DirectionalLight(0xffffff, 3);
  light.position.set(3, 5, 5);
  scene.add(light);

  const blueLight = new THREE.PointLight(0x80bd8b, 14, 10);
  blueLight.position.set(-3, 1, -2);
  scene.add(blueLight);
  const unsubscribeTheme = subscribeToThemeChange((theme, colors) => {
    scene.background.set('#f8fafc');
    table.material.color.set('#e2e8f0');
    blueLight.color.set(theme === 'dark' ? 0x438fff : 0x80bd8b);
    blueLight.intensity = theme === 'dark' ? 20 : 14;
  });

  const table = new THREE.Mesh(
    new THREE.BoxGeometry(5.5, 0.15, 3),
    new THREE.MeshStandardMaterial({ color: 0xdce9dd, roughness: 0.65 })
  );
  table.position.y = -1.25;
  scene.add(table);

  const edgeMaterial = new THREE.MeshStandardMaterial({
    color: 0xd7c69f, roughness: 0.55
  });
  const backMaterial = new THREE.MeshStandardMaterial({
    map: createBackTexture(), roughness: 0.5
  });
  const frontMaterial = new THREE.MeshStandardMaterial({
    map: createFrontTexture({ rank: 'A', symbol: '♥', red: true }),
    roughness: 0.6
  });

  const cardGeometry = new THREE.BoxGeometry(1.5, 2.1, 0.045);
  const cardMesh = new THREE.Mesh(cardGeometry, [
    edgeMaterial, edgeMaterial, edgeMaterial, edgeMaterial,
    frontMaterial, backMaterial
  ]);

  const cardRoot = new THREE.Group();
  cardRoot.add(cardMesh);
  cardRoot.position.set(0, -0.03, 0.25);
  cardRoot.rotation.y = Math.PI;
  scene.add(cardRoot);

  const deckGeometry = new THREE.BoxGeometry(1.5, 2.1, 0.16);
  const deckMesh = new THREE.Mesh(deckGeometry, [
    edgeMaterial, edgeMaterial, edgeMaterial, edgeMaterial,
    backMaterial, backMaterial
  ]);

  const deckGroup = new THREE.Group();
  deckGroup.add(deckMesh);
  deckGroup.position.set(0, -0.03, -0.12);
  scene.add(deckGroup);

  /* ======================================
     LIVE PROBABILITY PANEL
  ====================================== */

  function buildLivePanel() {
    const panel = document.createElement('div');
    panel.className = 'live-prob-panel';
    panel.id = 'cards-live-panel';

    panel.innerHTML = `
      <div class="live-prob-header">
        <div class="live-prob-header-left">
          <span class="live-prob-kicker">PERHITUNGAN KONDISIONAL</span>
          <p class="live-prob-title">Peluang berubah setiap pengambilan</p>
        </div>
        <span class="live-prob-badge">AUTO UPDATE</span>
      </div>
      <div class="live-prob-body">

        <div class="live-prob-current">
          <div class="live-prob-box highlight">
            <span class="live-prob-box-label">PELUANG PENGAMBILAN BERIKUTNYA</span>
            <span class="live-prob-box-value" id="lpc-current-pct">-</span>
            <span class="live-prob-box-sub" id="lpc-current-fraction">-</span>
          </div>
          <div class="live-prob-box success-box">
            <span class="live-prob-box-label">KARTU SESUAI TERSISA</span>
            <span class="live-prob-box-value" id="lpc-favorable">-</span>
            <span class="live-prob-box-sub" id="lpc-remaining-text">-</span>
          </div>
        </div>

        <div class="live-prob-formula">
          <span class="live-prob-formula-label">RUMUS KONDISIONAL SAAT INI</span>
          <span class="live-prob-formula-expr" id="lpc-formula-expr">-</span>
          <span class="live-prob-formula-result" id="lpc-formula-result">-</span>
        </div>

        <div class="live-prob-compare">
          <div class="live-prob-compare-row">
            <span class="live-prob-compare-label">Peluang awal (teori)</span>
            <div class="live-prob-compare-track">
              <div class="live-prob-compare-fill theoretical" id="lpc-bar-theory" style="width:0%"></div>
            </div>
            <span class="live-prob-compare-pct" id="lpc-pct-theory">-</span>
          </div>
          <div class="live-prob-compare-row">
            <span class="live-prob-compare-label">Peluang kondisional</span>
            <div class="live-prob-compare-track">
              <div class="live-prob-compare-fill conditional" id="lpc-bar-cond" style="width:0%"></div>
            </div>
            <span class="live-prob-compare-pct" id="lpc-pct-cond">-</span>
          </div>
          <div class="live-prob-compare-row">
            <span class="live-prob-compare-label">Frekuensi percobaan</span>
            <div class="live-prob-compare-track">
              <div class="live-prob-compare-fill empirical" id="lpc-bar-emp" style="width:0%"></div>
            </div>
            <span class="live-prob-compare-pct" id="lpc-pct-emp">-</span>
          </div>
        </div>

        <div class="live-prob-history">
          <div class="live-prob-history-title">
            RIWAYAT PENGAMBILAN — peluang ditampilkan sebelum kartu diambil
          </div>
          <div class="live-prob-log" id="lpc-log">
            <div class="live-prob-empty">
              Belum ada pengambilan. Ambil kartu untuk melihat perhitungan kondisional.
            </div>
          </div>
        </div>

      </div>
    `;

    const statsCard = document.querySelector('.cards-stats-card');
    if (statsCard) statsCard.appendChild(panel);

    return {
      currentPct:     document.getElementById('lpc-current-pct'),
      currentFrac:    document.getElementById('lpc-current-fraction'),
      favorableCount: document.getElementById('lpc-favorable'),
      remainingText:  document.getElementById('lpc-remaining-text'),
      formulaExpr:    document.getElementById('lpc-formula-expr'),
      formulaResult:  document.getElementById('lpc-formula-result'),
      barTheory:      document.getElementById('lpc-bar-theory'),
      pctTheory:      document.getElementById('lpc-pct-theory'),
      barCond:        document.getElementById('lpc-bar-cond'),
      pctCond:        document.getElementById('lpc-pct-cond'),
      barEmp:         document.getElementById('lpc-bar-emp'),
      pctEmp:         document.getElementById('lpc-pct-emp'),
      log:            document.getElementById('lpc-log')
    };
  }

  function updateLivePanel() {
    if (!liveUI) return;

    const remainingTotal     = deck.length;
    const remainingFavorable = deck.filter(
      (card) => selectedEvent.matches(card)
    ).length;

    const totalDrawn     = drawnCards.length;
    const favorableDrawn = drawnCards.filter(
      (card) => selectedEvent.matches(card)
    ).length;

    const theoreticalFavorable = configuredDeck.filter((card) => selectedEvent.matches(card)).length;
    const theoreticalPct = (theoreticalFavorable / configuredDeck.length) * 100;
    const conditionalPct = remainingTotal > 0
      ? (remainingFavorable / remainingTotal) * 100 : 0;
    const empiricalPct = totalDrawn > 0
      ? (favorableDrawn / totalDrawn) * 100 : 0;

    /* Current state boxes */
    if (remainingTotal > 0) {
      liveUI.currentPct.textContent =
        `${conditionalPct.toFixed(2)}%`;
      liveUI.currentFrac.textContent =
        `${simplifyFraction(remainingFavorable, remainingTotal)} kartu`;
    } else {
      liveUI.currentPct.textContent = '0%';
      liveUI.currentFrac.textContent = 'Semua kartu sudah diambil';
    }

    liveUI.favorableCount.textContent = remainingFavorable;
    liveUI.remainingText.textContent =
      `dari ${remainingTotal} kartu tersisa`;

    /* Formula */
    liveUI.formulaExpr.textContent = remainingTotal > 0
      ? `P(${selectedEvent.label}) = ${remainingFavorable} / ${remainingTotal}`
      : `P(${selectedEvent.label}): tidak ada kartu tersisa`;
    liveUI.formulaResult.textContent = remainingTotal > 0
      ? `= ${simplifyFraction(remainingFavorable, remainingTotal)} ≈ ${conditionalPct.toFixed(2)}%`
      : 'Tidak dapat dihitung';

    /* Comparison bars */
    liveUI.barTheory.style.width = `${theoreticalPct}%`;
    liveUI.pctTheory.textContent = `${theoreticalPct.toFixed(2)}%`;

    liveUI.barCond.style.width = `${conditionalPct}%`;
    liveUI.pctCond.textContent = `${conditionalPct.toFixed(2)}%`;

    liveUI.barEmp.style.width = `${empiricalPct}%`;
    liveUI.pctEmp.textContent =
      totalDrawn > 0 ? `${empiricalPct.toFixed(2)}%` : '-';

    /* History log */
    if (liveHistory.length === 0) {
      liveUI.log.innerHTML =
        '<div class="live-prob-empty">Belum ada pengambilan. Ambil kartu untuk melihat perhitungan kondisional.</div>';
      return;
    }

    liveUI.log.innerHTML = '';

    /* Newest draw at top */
    for (let i = liveHistory.length - 1; i >= 0; i--) {
      const e = liveHistory[i];
      const row = document.createElement('div');
      row.className =
        `live-prob-log-entry${e.isHit ? ' is-hit' : ''}`;
      row.innerHTML = `
        <span class="log-num">${e.num}</span>
        <span class="log-result${e.isHit ? ' hit' : ''}">
          ${e.card}${e.isHit ? ' ✓' : ''}
        </span>
        <span class="log-formula">
          ${e.favorableBefore}/${e.totalBefore}
        </span>
        <span class="log-pct${e.isHit ? ' hit' : ''}">
          ${e.pctBefore.toFixed(2)}%
        </span>
      `;
      liveUI.log.appendChild(row);
    }
  }

  /* ======================================
     STATISTIK
  ====================================== */

  function updateStats() {
    const totalDrawn = drawnCards.length;

    const favorable = drawnCards.filter(
      (card) => selectedEvent.matches(card)
    ).length;

    const empiricalRate = totalDrawn
      ? (favorable / totalDrawn) * 100 : 0;

    const theoreticalFavorable = configuredDeck.filter((card) => selectedEvent.matches(card)).length;
    const theoreticalRate = (theoreticalFavorable / configuredDeck.length) * 100;

    ui.total.textContent = totalDrawn;
    ui.remaining.textContent = deck.length;
    ui.hits.textContent = favorable;
    ui.theory.textContent = `${theoreticalRate.toFixed(2)}%`;
    ui.deckLabel.textContent = `DECK OF ${configuredDeck.length} CARDS`;
    ui.rate.textContent   = `${empiricalRate.toFixed(2)}%`;
    ui.bar.style.width    = `${empiricalRate}%`;
    ui.deckSize.textContent = `${configuredDeck.length} kartu`;

    if (totalDrawn === 0) {
      ui.insight.textContent =
        `Dek ini berisi ${theoreticalFavorable} kartu yang memenuhi ${selectedEvent.label} dari ${configuredDeck.length}. Peluang teoritisnya ${theoreticalRate.toFixed(2)}%.`;
    } else {
      const diff = Math.abs(empiricalRate - theoreticalRate);
      ui.insight.textContent =
        `Dari ${totalDrawn} kartu yang diambil, ${favorable} memenuhi ${selectedEvent.label}. Frekuensi percobaan ${empiricalRate.toFixed(2)}%, peluang teoritis awal ${theoreticalRate.toFixed(2)}%. Selisihnya ${diff.toFixed(2)} poin persentase.`;
    }

    deckGroup.scale.z = Math.max(0.15, deck.length / configuredDeck.length);
    ui.draw.disabled  = deck.length === 0 || Boolean(flip);
    ui.reset.disabled = Boolean(flip);

    if (deck.length === 0) {
      ui.status.textContent =
        `Semua ${configuredDeck.length} kartu sudah diambil. Tekan Reset Dek untuk memulai eksperimen baru.`;
    }
  }

  function renderProbabilityLearning() {
    const outcomes = getCardEventOutcomes(configuredDeck, selectedEvent);
    const favorableCount = outcomes.filter(({ favorable }) => favorable).length;
    const totalCount = outcomes.length;
    const percentage = (favorableCount / totalCount) * 100;
    const formattedPercentage = `${percentage.toFixed(2).replace('.', ',')}%`;
    const fraction = simplifyFraction(favorableCount, totalCount);
    const eventLabel = selectedEvent.label;

    ui.sampleCount.textContent = `${favorableCount} dari ${totalCount} kemungkinan`;
    ui.sampleDescription.textContent =
      `Setiap kartu adalah satu hasil yang sama-sama mungkin. ${favorableCount} kartu memenuhi kejadian ${eventLabel}, sedangkan ${totalCount - favorableCount} kartu lainnya tidak.`;
    ui.sampleEventLabel.textContent = `Kejadian aktif: ${eventLabel}`;
    ui.sampleGrid.setAttribute('aria-label', `${totalCount} kartu dalam ruang sampel; ${favorableCount} memenuhi ${eventLabel}`);
    ui.sampleGrid.replaceChildren();

    outcomes.forEach(({ card, favorable }) => {
      const tile = document.createElement('div');
      tile.className = [
        'cards-sample-card',
        card.red ? 'is-red' : 'is-black',
        favorable ? 'is-favorable' : '',
      ].filter(Boolean).join(' ');
      tile.setAttribute('role', 'listitem');
      tile.setAttribute(
        'aria-label',
        `${rankLabels[card.rank] ?? card.rank} ${suitLabels.get(card.suit)}${favorable ? ', memenuhi kejadian' : ''}`,
      );

      const corner = document.createElement('span');
      corner.className = 'cards-sample-card__corner';
      corner.textContent = `${card.rank}${card.symbol}`;
      const symbol = document.createElement('span');
      symbol.className = 'cards-sample-card__symbol';
      symbol.textContent = card.symbol;
      const bottom = document.createElement('span');
      bottom.className = 'cards-sample-card__bottom';
      bottom.textContent = card.rank;
      tile.append(corner, symbol, bottom);
      ui.sampleGrid.appendChild(tile);
    });

    ui.probabilityQuestion.textContent = `Berapa peluang mengambil kartu ${eventLabel} dari dek ini?`;
    ui.answerFraction.textContent = fraction;
    ui.answerPercent.textContent = `= ${formattedPercentage}`;
    ui.answerDescription.textContent =
      `${favorableCount} dari ${totalCount} kartu memenuhi kejadian ${eventLabel}. Karena semua kartu memiliki peluang terambil yang sama, peluangnya adalah banyak kartu yang sesuai dibagi seluruh kartu.`;
    ui.answerBar.style.width = `${percentage}%`;
    ui.answerTrack.setAttribute('aria-valuenow', percentage.toFixed(2));
    ui.answerCount.textContent = `${favorableCount} dari ${totalCount} kartu`;

    const steps = [
      {
        title: 'Tentukan ruang sampel',
        description: `Dek yang aktif berisi ${totalCount} kartu unik. Setiap kartu merupakan satu hasil yang mungkin.`,
        formula: `n(S) = ${totalCount} kartu`,
      },
      {
        title: 'Hitung kartu yang sesuai',
        description: favorableCount
          ? `Kejadian ${eventLabel} dipenuhi oleh ${favorableCount} kartu. Kartu yang cocok diberi warna pada ruang sampel di atas.`
          : `Tidak ada kartu dalam dek ini yang memenuhi kejadian ${eventLabel}.`,
        formula: `n(A) = ${favorableCount} kartu`,
      },
      {
        title: 'Gunakan rumus peluang',
        description: 'Bagi banyak hasil yang sesuai dengan banyak seluruh hasil yang mungkin.',
        formula: `P(A) = n(A) / n(S) = ${favorableCount}/${totalCount} = ${fraction}`,
      },
      {
        title: 'Ubah menjadi persentase',
        description: 'Kalikan nilai peluang dengan 100% agar lebih mudah dibaca.',
        formula: `P(A) = ${favorableCount}/${totalCount} × 100% = ${formattedPercentage}`,
      },
    ];

    ui.probabilitySteps.replaceChildren(...steps.map(({ title, description, formula }) => {
      const item = document.createElement('li');
      const heading = document.createElement('strong');
      heading.textContent = title;
      const detail = document.createElement('p');
      detail.textContent = description;
      const math = document.createElement('span');
      math.textContent = formula;
      item.append(heading, detail, math);
      return item;
    }));
  }

  function getDeckSelection() {
    return {
      suits: ui.deckSuits.filter((input) => input.checked).map((input) => input.value),
      ranks: ui.deckRanks.filter((input) => input.checked).map((input) => input.value),
    };
  }

  function updateDeckPreview() {
    const selection = getDeckSelection();
    const cardCount = selection.suits.length * selection.ranks.length;
    ui.deckPreview.textContent = cardCount
      ? `Komposisi pilihan berisi ${cardCount} kartu.`
      : 'Pilih setidaknya satu jenis dan satu nilai kartu.';
    ui.applyDeck.disabled = cardCount === 0 || Boolean(flip);
  }

  function applyDeckPreset() {
    const presets = {
      standard: { suits: CARD_SUITS.map(({ name }) => name), ranks: [...CARD_RANKS] },
      red: { suits: ['hearts', 'diamonds'], ranks: [...CARD_RANKS] },
      black: { suits: ['clubs', 'spades'], ranks: [...CARD_RANKS] },
      hearts: { suits: ['hearts'], ranks: [...CARD_RANKS] },
      diamonds: { suits: ['diamonds'], ranks: [...CARD_RANKS] },
      clubs: { suits: ['clubs'], ranks: [...CARD_RANKS] },
      spades: { suits: ['spades'], ranks: [...CARD_RANKS] },
      numbered: { suits: CARD_SUITS.map(({ name }) => name), ranks: CARD_RANKS.filter((rank) => /^\d+$/.test(rank)) },
    };
    const preset = presets[ui.deckPreset.value];
    if (!preset) {
      updateDeckPreview();
      return;
    }

    ui.deckSuits.forEach((input) => { input.checked = preset.suits.includes(input.value); });
    ui.deckRanks.forEach((input) => { input.checked = preset.ranks.includes(input.value); });
    updateDeckPreview();
  }

  function applyCardEvent() {
    if (flip) {
      ui.eventStatus.textContent = 'Tunggu sampai animasi pengambilan kartu selesai sebelum mengubah kejadian.';
      return;
    }
    let nextEvent;
    try {
      nextEvent = parseCardEvent(ui.event.value);
    } catch (error) {
      ui.event.setCustomValidity(error.message);
      ui.event.reportValidity();
      ui.eventStatus.textContent = error.message;
      return;
    }

    ui.event.setCustomValidity('');
    selectedEvent = nextEvent;
    liveHistory = [];
    preDrawInfo = null;
    ui.eventStatus.textContent = `Kejadian aktif: ${selectedEvent.label}.`;
    updateStats();
    renderProbabilityLearning();
    if (liveUI) updateLivePanel();
  }

  function applyDeckSettings() {
    if (flip) {
      ui.deckStatus.textContent = 'Tunggu sampai animasi pengambilan kartu selesai sebelum mengubah isi dek.';
      return;
    }
    const selection = getDeckSelection();
    let nextDeck;
    try {
      nextDeck = createDeck(selection);
    } catch (error) {
      ui.deckStatus.textContent = error.message;
      return;
    }

    configuredDeck = nextDeck;
    deck = shuffleDeck(configuredDeck);
    drawnCards = [];
    liveHistory = [];
    preDrawInfo = null;
    cardRoot.rotation.set(0, Math.PI, 0);
    cardRoot.position.set(0, -0.03, 0.25);
    ui.last.textContent = 'Belum ada';
    ui.status.textContent = `Dek baru berisi ${configuredDeck.length} kartu dan telah diacak.`;
    ui.deckStatus.textContent = `Dek diterapkan: ${configuredDeck.length} kartu unik. Peluang teori dihitung dari dek ini.`;
    updateStats();
    renderProbabilityLearning();
    if (liveUI) updateLivePanel();
  }

  /* ======================================
     AMBIL KARTU
  ====================================== */

  function drawCard() {
    if (flip || deck.length === 0) return;

    /* Capture conditional probability BEFORE this draw */
    const totalBefore    = deck.length;
    const favorableBefore = deck.filter(
      (card) => selectedEvent.matches(card)
    ).length;

    preDrawInfo = { totalBefore, favorableBefore, event: selectedEvent };

    /* Existing draw logic */
    const selectedCard = deck.pop();
    drawnCards.push(selectedCard);

    const newTexture = createFrontTexture(selectedCard);
    frontMaterial.map?.dispose();
    frontMaterial.map = newTexture;
    frontMaterial.needsUpdate = true;

    cardRoot.position.set(0, -0.03, 0.25);
    cardRoot.rotation.set(0, Math.PI, 0);

    flip = {
      card:          selectedCard,
      start:         performance.now(),
      duration:      1700,
      startY:        -0.03,
      startX:        0,
      startRotation: Math.PI,
      spins:         2
    };

    ui.draw.disabled  = true;
    ui.reset.disabled = true;
    ui.status.textContent =
      'Kartu sedang diambil dan dibalik. Perhatikan simbol yang muncul!';

    updateStats();
  }

  /* ======================================
     RESET
  ====================================== */

  function resetCards() {
    if (flip) return;

    deck = shuffleDeck(configuredDeck);
    drawnCards = [];
    liveHistory = [];
    preDrawInfo = null;

    cardRoot.rotation.set(0, Math.PI, 0);
    cardRoot.position.set(0, -0.03, 0.25);

    ui.last.textContent = 'Belum ada';
    ui.status.textContent =
      'Dek telah diacak ulang. Silakan mulai eksperimen.';

    updateStats();
    if (liveUI) updateLivePanel();
  }

  /* ======================================
     SELESAI BALIK KARTU
  ====================================== */

  function finishFlip(card) {
    cardRoot.position.set(1.05, -0.03, 0.25);
    cardRoot.rotation.set(0, Math.PI * 6, 0);

    ui.last.textContent = `${card.rank} ${card.symbol}`;
    ui.status.textContent =
      `Kamu mendapatkan ${card.rank} ${card.label}. Kartu ini telah dikeluarkan dari dek dan tidak akan muncul lagi dalam eksperimen ini.`;

    /* Log this draw with pre-draw probability */
    if (preDrawInfo) {
      const isHit = preDrawInfo.event.matches(card);
      liveHistory.push({
        num:             liveHistory.length + 1,
        card:            `${card.rank}${card.symbol}`,
        isHit,
        totalBefore:     preDrawInfo.totalBefore,
        favorableBefore: preDrawInfo.favorableBefore,
        pctBefore:
          (preDrawInfo.favorableBefore / preDrawInfo.totalBefore) * 100
      });
      preDrawInfo = null;
    }

    flip = null;
    updateStats();
    if (liveUI) updateLivePanel();
  }

  /* ======================================
     ANIMASI
  ====================================== */

  function animate() {
    animationFrame = requestAnimationFrame(animate);

    if (flip) {
      const progress = Math.min(
        (performance.now() - flip.start) / flip.duration, 1
      );
      const ease = 1 - Math.pow(1 - progress, 3);

      cardRoot.position.x = flip.startX + (1.05 - flip.startX) * ease;
      cardRoot.position.y = flip.startY + Math.sin(progress * Math.PI) * 0.85;
      cardRoot.rotation.y =
        flip.startRotation + (Math.PI + flip.spins * Math.PI * 2) * ease;
      cardRoot.rotation.z = Math.sin(progress * Math.PI * 2) * 0.16;

      if (progress >= 1) finishFlip(flip.card);
    }

    controls.update();
    renderer.render(scene, camera);
  }

  /* ======================================
     EVENT LISTENERS
  ====================================== */

  ui.draw.addEventListener('click', drawCard);
  ui.reset.addEventListener('click', resetCards);

  ui.applyEvent.addEventListener('click', applyCardEvent);
  ui.eventPreset.addEventListener('change', () => {
    if (!ui.eventPreset.value) return;
    ui.event.value = ui.eventPreset.value;
    ui.event.setCustomValidity('');
    applyCardEvent();
  });
  ui.event.addEventListener('input', () => {
    ui.eventPreset.value = '';
    ui.event.setCustomValidity('');
    ui.eventStatus.textContent = 'Kejadian belum diterapkan. Tekan Terapkan kejadian untuk memperbarui peluang.';
  });
  ui.event.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      applyCardEvent();
    }
  });
  ui.deckPreset.addEventListener('change', applyDeckPreset);
  [...ui.deckSuits, ...ui.deckRanks].forEach((input) => {
    input.addEventListener('change', () => {
      ui.deckPreset.value = 'custom';
      updateDeckPreview();
    });
  });
  ui.applyDeck.addEventListener('click', applyDeckSettings);

  const disposeRendererResize = observeRendererSize(ui.host, renderer, camera);

  /* ======================================
     START
  ====================================== */

  updateDeckPreview();
  updateStats();
  renderProbabilityLearning();
  animate();

  /* Build live panel after animation starts */
  liveUI = buildLivePanel();
  updateLivePanel();

  /* ======================================
     CLEANUP
  ====================================== */

  window.addEventListener('pagehide', () => {
    cancelAnimationFrame(animationFrame);
    disposeRendererResize();
    unsubscribeTheme();
    controls.dispose();
    renderer.dispose();
    cardGeometry.dispose();
    deckGeometry.dispose();
    frontMaterial.map?.dispose();
    backMaterial.map?.dispose();
    frontMaterial.dispose();
    backMaterial.dispose();
    edgeMaterial.dispose();
    deckMesh.material = [];
    cardMesh.material = [];
  }, { once: true });
}

/* ======================================
   BOOT
====================================== */

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startCardsLab, { once: true });
} else {
  startCardsLab();
}
