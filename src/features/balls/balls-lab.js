
import * as THREE from 'three';
import { OrbitControls } from
  'three/addons/controls/OrbitControls.js';
import { observeRendererSize } from '../../utils/visualization/observe-renderer-size.js';
import { getSceneThemeColors, subscribeToThemeChange } from '../../app/theme.js';
import { MAX_BALL_COUNT, validateBallConfiguration } from './balls-config.js';
import { calculateCompositionProbability } from './balls-probability.js';

/* ======================================
   BALL PROBABILITY LABORATORY
====================================== */

const $ = (id) => document.getElementById(id);

const DEFAULT_COLORS = [
  { id: 'red', label: 'Merah', css: '#e75059', count: 5 },
  { id: 'blue', label: 'Biru', css: '#368ce8', count: 3 },
  { id: 'yellow', label: 'Kuning', css: '#f2c94c', count: 2 }
];

/* ======================================
   MATH HELPERS
====================================== */

function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }

function simplifyFraction(num, den) {
  if (den === 0 || num === 0) return `${num}/${den}`;
  const g = gcd(Math.abs(num), Math.abs(den));
  return `${num / g}/${den / g}`;
}

function startBallsLab() {
  const ui = {
    host:       $('balls-scene'),
    colorConfig: $('balls-config-grid'),
    legend:     $('balls-legend'),
    newColorName: $('ball-new-color-name'),
    newColorValue: $('ball-new-color-value'),
    addColor:   $('ball-add-color'),
    eventSize: $('ball-event-size'),
    eventComposition: $('balls-event-composition'),
    eventProbability: $('ball-event-probability'),
    eventFormula: $('ball-event-formula'),
    eventEmpirical: $('ball-event-empirical'),
    eventStatus: $('ball-event-status'),
    eventOutcome: $('ball-event-outcome'),
    batchDraw: $('ball-batch-draw'),
    target:     $('ball-target-color'),
    mode:       $('ball-mode'),
    apply:      $('ball-apply'),
    draw:       $('ball-draw'),
    reset:      $('ball-reset'),
    status:     $('ball-status'),
    total:      $('ball-total-draws'),
    remaining:  $('ball-remaining'),
    hits:       $('ball-hits'),
    theory:     $('ball-theory'),
    empirical:  $('ball-empirical'),
    nextChance: $('ball-next-chance'),
    last:       $('ball-last'),
    bar:        $('ball-hit-bar'),
    insight:    $('ball-insight')
  };

  if (Object.values(ui).some((element) => !element)) {
    console.warn('Ball Lab: elemen HTML belum lengkap.');
    return;
  }

  const extras = {
    totalBadge: $('ball-total-badge'),
    configTotal: $('config-total-label'),
    nextDetail: $('ball-next-detail'),
    theoryLabel: $('ball-theory-label'),
    formula: $('ball-formula-display'),
    formulaNote: $('ball-formula-note'),
    drawFive: $('ball-draw-5'),
    shake: $('ball-shake')
  };

  /* ======================================
     STATE
  ====================================== */

  let colorConfigs = DEFAULT_COLORS.map((color) => ({ ...color }));
  let activeColors = DEFAULT_COLORS.map((color) => ({ ...color }));
  let initialTotal = activeColors.reduce((sum, color) => sum + color.count, 0);
  let colorSequence = 0;
  let eventComposition = { red: 1, blue: 0, yellow: 0 };
  let eventTrials = 0;
  let eventMatches = 0;

  let allBalls      = [];
  let remainingBalls = [];

  let drawCount = 0;
  let hitCount  = 0;

  let animation      = null;
  let animationFrame = null;

  /* LIVE PROBABILITY STATE */
  let liveHistory = [];
  let preDrawInfo = null;
  let liveUI      = null;

  /* ======================================
     THREE.JS SCENE
  ====================================== */

  const scene = new THREE.Scene();
  const themeColors = getSceneThemeColors();
  scene.background = new THREE.Color('#f8fafc');

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(3.4, 2.5, 5.7);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  ui.host.replaceChildren(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 4;
  controls.maxDistance = 9;
  controls.target.set(0, 0, 0);

  scene.add(new THREE.HemisphereLight(0xf4fff6, 0x829584, 2.5));

  const mainLight = new THREE.DirectionalLight(0xffffff, 3);
  mainLight.position.set(4, 6, 5);
  scene.add(mainLight);

  const blueLight = new THREE.PointLight(0x80bd8b, 14, 12);
  blueLight.position.set(-3, 1, 2);
  scene.add(blueLight);

  /* Floor */
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(2.4, 64),
    new THREE.MeshStandardMaterial({ color: themeColors.floor || 0xdce9dd, roughness: 0.7 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.35;
  scene.add(floor);
  const unsubscribeTheme = subscribeToThemeChange((theme, colors) => {
    scene.background.set('#f8fafc');
    floor.material.color.set('#e2e8f0');
    blueLight.color.set(theme === 'dark' ? 0x398bff : 0x80bd8b);
    blueLight.intensity = theme === 'dark' ? 22 : 14;
  });

  /* Glass jar */
  const jarWall = new THREE.Mesh(
    new THREE.CylinderGeometry(1.25, 1.25, 2.55, 64, 1, true),
    new THREE.MeshPhysicalMaterial({
      color: 0x99cbff, transparent: true, opacity: 0.17,
      roughness: 0.12, metalness: 0.15,
      side: THREE.DoubleSide, depthWrite: false
    })
  );
  scene.add(jarWall);

  const glassRimMaterial = new THREE.MeshStandardMaterial({
    color: 0x83baff, metalness: 0.75, roughness: 0.22
  });

  function createRim(y) {
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(1.25, 0.035, 12, 64),
      glassRimMaterial
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = y;
    scene.add(rim);
    return rim;
  }

  createRim(1.25);
  createRim(-1.25);

  const jarBottom = new THREE.Mesh(
    new THREE.CylinderGeometry(1.25, 1.25, 0.06, 64),
    new THREE.MeshPhysicalMaterial({
      color: 0x6499c7, transparent: true, opacity: 0.35, roughness: 0.2
    })
  );
  jarBottom.position.y = -1.23;
  scene.add(jarBottom);

  /* Ball group */
  const ballGroup = new THREE.Group();
  scene.add(ballGroup);

  const sphereGeometry = new THREE.SphereGeometry(0.18, 32, 24);

  function getActiveColor(id) {
    return activeColors.find((color) => color.id === id);
  }

  function renderColorConfiguration() {
    ui.colorConfig.replaceChildren();

    for (const color of colorConfigs) {
      const card = document.createElement('div');
      card.className = 'balls-config-item';

      const heading = document.createElement('div');
      heading.className = 'balls-config-item-heading';

      const nameLabel = document.createElement('label');
      nameLabel.textContent = 'Nama warna';
      const nameInput = document.createElement('input');
      nameInput.type = 'text';
      nameInput.maxLength = 24;
      nameInput.value = color.label;
      nameInput.dataset.colorId = color.id;
      nameInput.dataset.colorField = 'label';
      nameInput.setAttribute('aria-label', `Nama warna ${color.label}`);
      nameLabel.appendChild(nameInput);
      heading.appendChild(nameLabel);

      const removeButton = document.createElement('button');
      removeButton.type = 'button';
      removeButton.className = 'balls-remove-color';
      removeButton.dataset.removeColor = color.id;
      removeButton.textContent = '×';
      removeButton.setAttribute('aria-label', `Hapus warna ${color.label}`);
      heading.appendChild(removeButton);

      const colorLabel = document.createElement('label');
      colorLabel.className = 'balls-color-picker-label';
      colorLabel.textContent = 'Warna bola';
      const colorInput = document.createElement('input');
      colorInput.type = 'color';
      colorInput.value = color.css;
      colorInput.dataset.colorId = color.id;
      colorInput.dataset.colorField = 'css';
      colorInput.setAttribute('aria-label', `Pilih warna bola ${color.label}`);
      colorLabel.appendChild(colorInput);

      const countLabel = document.createElement('label');
      countLabel.className = 'balls-count-label';
      countLabel.textContent = 'Jumlah bola';
      const countInput = document.createElement('input');
      countInput.type = 'number';
      countInput.min = '0';
      countInput.max = String(MAX_BALL_COUNT);
      countInput.step = '1';
      countInput.value = color.count;
      countInput.dataset.colorId = color.id;
      countInput.dataset.colorField = 'count';
      countInput.setAttribute('aria-label', `Jumlah bola ${color.label}`);
      countLabel.appendChild(countInput);

      card.append(heading, colorLabel, countLabel);
      ui.colorConfig.appendChild(card);
    }
  }

  function renderTargetOptions(selectedId = ui.target.value) {
    ui.target.replaceChildren();
    for (const color of activeColors) {
      const option = document.createElement('option');
      option.value = color.id;
      option.textContent = `Bola ${color.label}`;
      ui.target.appendChild(option);
    }
    ui.target.value = getActiveColor(selectedId) ? selectedId : activeColors[0].id;
  }

  function renderLegend() {
    ui.legend.replaceChildren();
    for (const color of activeColors) {
      const item = document.createElement('span');
      const swatch = document.createElement('i');
      swatch.className = 'balls-legend-swatch';
      swatch.style.backgroundColor = color.css;

      const label = document.createElement('span');
      label.textContent = `${color.label}: `;
      const count = document.createElement('b');
      count.textContent = remainingBalls.filter((ball) => ball.color === color.id).length;
      label.appendChild(count);
      item.append(swatch, label);
      ui.legend.appendChild(item);
    }
  }

  function renderEventComposition() {
      const previous = eventComposition;
      eventComposition = Object.fromEntries(
        activeColors.map((color) => [color.id, previous[color.id] || 0])
      );
      if (Object.values(eventComposition).every((count) => count === 0)) {
        eventComposition[ui.target.value] = 1;
        ui.eventSize.value = '1';
      } else {
        const selectedTotal = Object.values(eventComposition)
          .reduce((sum, count) => sum + count, 0);
        if (selectedTotal > 0) ui.eventSize.value = String(selectedTotal);
      }

      ui.eventComposition.replaceChildren();
      for (const color of activeColors) {
        const label = document.createElement('label');
        label.className = 'balls-event-color';

        const name = document.createElement('span');
        const swatch = document.createElement('i');
        swatch.className = 'balls-legend-swatch';
        swatch.style.backgroundColor = color.css;
        name.append(swatch, document.createTextNode(color.label));

        const input = document.createElement('input');
        input.type = 'number';
        input.min = '0';
        input.max = String(MAX_BALL_COUNT);
        input.step = '1';
        input.value = eventComposition[color.id];
        input.dataset.eventColorId = color.id;
        input.setAttribute('aria-label', `Jumlah bola ${color.label} pada kejadian`);
        label.append(name, input);
        ui.eventComposition.appendChild(label);
      }
    }

  function getEventSelection() {
      const draws = ui.eventSize.valueAsNumber;
      const selected = activeColors.map((color) => eventComposition[color.id] ?? 0);
      const selectedTotal = selected.reduce((sum, count) => sum + count, 0);
      const available = ui.mode.value === 'with' ? allBalls : remainingBalls;

      if (!Number.isInteger(draws) || draws < 1 || draws > MAX_BALL_COUNT) {
        return { error: `Jumlah pengambilan harus antara 1–${MAX_BALL_COUNT}.` };
      }
      if (selected.some((count) => !Number.isInteger(count) || count < 0 || count > MAX_BALL_COUNT)) {
        return { error: `Jumlah bola tiap warna harus antara 0–${MAX_BALL_COUNT}.` };
      }
      if (selectedTotal !== draws) {
        return { error: `Jumlah komposisi (${selectedTotal}) harus sama dengan jumlah pengambilan (${draws}).` };
      }
      if (ui.mode.value === 'without' && draws > available.length) {
        return { error: `Bola yang tersedia hanya ${available.length}; tidak cukup untuk mengambil ${draws} bola tanpa pengembalian.` };
      }

      return {
        error: '',
        draws,
        selected,
        available,
        populations: activeColors.map((color) =>
          available.filter((ball) => ball.color === color.id).length
        )
      };
    }

  function factorialLabel(value) {
    return value < 2 ? '1' : `${value}!`;
  }

  function updateEventPanel() {
      const selection = getEventSelection();
      const withReplacement = ui.mode.value === 'with';
      const availableTotal = selection.available
        ? selection.available.length
        : (withReplacement ? allBalls.length : remainingBalls.length);

      ui.eventStatus.textContent = selection.error;
      ui.batchDraw.disabled = Boolean(animation) || Boolean(selection.error);
      if (!selection.error) {
        ui.batchDraw.textContent =
          `Ambil ${selection.draws} bola & cek kejadian`;
        const probability = calculateCompositionProbability(
          selection.populations,
          selection.selected,
          withReplacement
        );
        ui.eventProbability.textContent = `${(probability * 100).toFixed(2)}%`;

        const compositionDescription = selection.selected
          .map((count, index) => count ? `${count} ${activeColors[index].label.toLowerCase()}` : '')
          .filter(Boolean)
          .join(' + ');
        if (withReplacement) {
          const denominator = selection.selected
            .filter((count) => count > 0)
            .map(factorialLabel)
            .join(' × ');
          const coefficient = `${factorialLabel(selection.draws)}/(${denominator})`;
          const terms = selection.selected
            .map((count, index) => count
              ? `(${selection.populations[index]}/${availableTotal})^${count}`
              : '')
            .filter(Boolean)
            .join(' × ');
          ui.eventFormula.textContent =
            `P(${compositionDescription}) = ${coefficient} × ${terms} ≈ ${(probability * 100).toFixed(2)}%`;
        } else {
          const numerator = selection.selected
            .map((count, index) => count
              ? `C(${selection.populations[index]}, ${count})`
              : '')
            .filter(Boolean)
            .join(' × ');
          ui.eventFormula.textContent =
            `P(${compositionDescription}) = (${numerator}) / C(${availableTotal}, ${selection.draws}) ≈ ${(probability * 100).toFixed(2)}%`;
        }
      } else {
        ui.batchDraw.textContent = 'Periksa komposisi pengambilan';
        ui.eventProbability.textContent = '—';
        ui.eventFormula.textContent = selection.error;
      }

      const empirical = eventTrials > 0 ? (eventMatches / eventTrials) * 100 : 0;
      ui.eventEmpirical.textContent =
        `Percobaan sesuai: ${eventMatches} dari ${eventTrials} (${empirical.toFixed(2)}%)`;
  }

  function getBallPosition(index) {
    const layer = Math.floor(index / 6);
    const slot  = index % 6;
    const angle = slot * Math.PI / 3 + layer * 0.18;
    const radius = 0.66;
    return new THREE.Vector3(
      Math.cos(angle) * radius,
      -0.83 + layer * 0.42,
      Math.sin(angle) * radius
    );
  }

  function clearBalls() {
    for (const ball of allBalls) {
      ballGroup.remove(ball.mesh);
      ball.mesh.material.dispose();
    }
    allBalls      = [];
    remainingBalls = [];
  }

  function createBalls() {
    clearBalls();
    let index = 0;

    for (const color of activeColors) {
      for (let i = 0; i < color.count; i++) {
        const material = new THREE.MeshPhysicalMaterial({
          color: color.css,
          roughness: 0.22, metalness: 0.05,
          clearcoat: 0.9, clearcoatRoughness: 0.15
        });
        const mesh = new THREE.Mesh(sphereGeometry, material);
        const home = getBallPosition(index);
        mesh.position.copy(home);
        mesh.castShadow = true;
        ballGroup.add(mesh);
        allBalls.push({ color: color.id, mesh, home: home.clone() });
        index++;
      }
    }

    remainingBalls = [...allBalls];
    updateStats();
  }

  /* ======================================
     LIVE PROBABILITY PANEL
  ====================================== */

  function buildLivePanel() {
    const panel = document.createElement('div');
    panel.className = 'live-prob-panel';
    panel.id = 'balls-live-panel';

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
            <span class="live-prob-box-value" id="lpb-current-pct">-</span>
            <span class="live-prob-box-sub" id="lpb-current-fraction">-</span>
          </div>
          <div class="live-prob-box success-box">
            <span class="live-prob-box-label">BOLA SESUAI TERSISA</span>
            <span class="live-prob-box-value" id="lpb-favorable">-</span>
            <span class="live-prob-box-sub" id="lpb-remaining-text">-</span>
          </div>
        </div>

        <div class="live-prob-formula">
          <span class="live-prob-formula-label">RUMUS KONDISIONAL SAAT INI</span>
          <span class="live-prob-formula-expr" id="lpb-formula-expr">-</span>
          <span class="live-prob-formula-result" id="lpb-formula-result">-</span>
        </div>

        <div class="live-prob-compare">
          <div class="live-prob-compare-row">
            <span class="live-prob-compare-label">Peluang awal (teori)</span>
            <div class="live-prob-compare-track">
              <div class="live-prob-compare-fill theoretical" id="lpb-bar-theory" style="width:0%"></div>
            </div>
            <span class="live-prob-compare-pct" id="lpb-pct-theory">-</span>
          </div>
          <div class="live-prob-compare-row">
            <span class="live-prob-compare-label">Peluang kondisional</span>
            <div class="live-prob-compare-track">
              <div class="live-prob-compare-fill conditional" id="lpb-bar-cond" style="width:0%"></div>
            </div>
            <span class="live-prob-compare-pct" id="lpb-pct-cond">-</span>
          </div>
          <div class="live-prob-compare-row">
            <span class="live-prob-compare-label">Frekuensi percobaan</span>
            <div class="live-prob-compare-track">
              <div class="live-prob-compare-fill empirical" id="lpb-bar-emp" style="width:0%"></div>
            </div>
            <span class="live-prob-compare-pct" id="lpb-pct-emp">-</span>
          </div>
        </div>

        <div class="live-prob-history">
          <div class="live-prob-history-title">
            RIWAYAT PENGAMBILAN — peluang ditampilkan sebelum bola diambil
          </div>
          <div class="live-prob-log" id="lpb-log">
            <div class="live-prob-empty">
              Belum ada pengambilan. Ambil bola untuk melihat perhitungan kondisional.
            </div>
          </div>
        </div>

      </div>
    `;

    const ballsPanel = document.querySelector('.balls-panel');
    if (ballsPanel) ballsPanel.appendChild(panel);

    return {
      currentPct:     document.getElementById('lpb-current-pct'),
      currentFrac:    document.getElementById('lpb-current-fraction'),
      favorableCount: document.getElementById('lpb-favorable'),
      remainingText:  document.getElementById('lpb-remaining-text'),
      formulaExpr:    document.getElementById('lpb-formula-expr'),
      formulaResult:  document.getElementById('lpb-formula-result'),
      barTheory:      document.getElementById('lpb-bar-theory'),
      pctTheory:      document.getElementById('lpb-pct-theory'),
      barCond:        document.getElementById('lpb-bar-cond'),
      pctCond:        document.getElementById('lpb-pct-cond'),
      barEmp:         document.getElementById('lpb-bar-emp'),
      pctEmp:         document.getElementById('lpb-pct-emp'),
      log:            document.getElementById('lpb-log')
    };
  }

  function updateLivePanel() {
    if (!liveUI) return;

    const target     = ui.target.value;
    const isWithMode = ui.mode.value === 'with';

    /* Current available pool */
    const pool = isWithMode ? allBalls : remainingBalls;
    const remainingTotal     = pool.length;
    const remainingFavorable = pool.filter(
      (b) => b.color === target
    ).length;

    const targetColor = getActiveColor(target);
    const theoreticalPct = targetColor.count / initialTotal * 100;
    const conditionalPct = remainingTotal > 0
      ? (remainingFavorable / remainingTotal) * 100 : 0;
    const empiricalPct = drawCount > 0
      ? (hitCount / drawCount) * 100 : 0;

    /* Current state boxes */
    if (remainingTotal > 0) {
      liveUI.currentPct.textContent =
        `${conditionalPct.toFixed(2)}%`;
      liveUI.currentFrac.textContent =
        `${simplifyFraction(remainingFavorable, remainingTotal)} bola`;
    } else {
      liveUI.currentPct.textContent = '0%';
      liveUI.currentFrac.textContent = 'Semua bola sudah diambil';
    }

    liveUI.favorableCount.textContent = remainingFavorable;
    liveUI.remainingText.textContent =
      `dari ${remainingTotal} bola tersisa`;

    /* Formula */
    const colorLabel = targetColor.label.toLowerCase();
    liveUI.formulaExpr.textContent =
      `P(bola ${colorLabel}) = ${remainingFavorable} / ${remainingTotal}`;
    liveUI.formulaResult.textContent = remainingTotal > 0
      ? `= ${simplifyFraction(remainingFavorable, remainingTotal)} ≈ ${conditionalPct.toFixed(2)}%`
      : '= 0%';

    /* Comparison bars */
    liveUI.barTheory.style.width = `${theoreticalPct}%`;
    liveUI.pctTheory.textContent = `${theoreticalPct.toFixed(2)}%`;

    liveUI.barCond.style.width = `${conditionalPct}%`;
    liveUI.pctCond.textContent = `${conditionalPct.toFixed(2)}%`;

    liveUI.barEmp.style.width = `${empiricalPct}%`;
    liveUI.pctEmp.textContent =
      drawCount > 0 ? `${empiricalPct.toFixed(2)}%` : '-';

    /* History log */
    if (liveHistory.length === 0) {
      liveUI.log.innerHTML =
        '<div class="live-prob-empty">Belum ada pengambilan. Ambil bola untuk melihat perhitungan kondisional.</div>';
      return;
    }

    liveUI.log.innerHTML = '';

    for (let i = liveHistory.length - 1; i >= 0; i--) {
      const e   = liveHistory[i];
      const row = document.createElement('div');
      row.className = `live-prob-log-entry${e.isHit ? ' is-hit' : ''}`;
      const number = document.createElement('span');
      number.className = 'log-num';
      number.textContent = e.num;

      const result = document.createElement('span');
      result.className = `log-result${e.isHit ? ' hit' : ''}`;
      result.textContent = `${e.colorLabel}${e.isHit ? ' ✓' : ''}`;

      const formula = document.createElement('span');
      formula.className = 'log-formula';
      formula.textContent = `${e.favorableBefore}/${e.totalBefore}`;

      const percentage = document.createElement('span');
      percentage.className = `log-pct${e.isHit ? ' hit' : ''}`;
      percentage.textContent = `${e.pctBefore.toFixed(2)}%`;

      row.append(number, result, formula, percentage);
      liveUI.log.appendChild(row);
    }
  }

  /* ======================================
     HITUNG JUMLAH BOLA
  ====================================== */

  function countAvailableColor(color) {
    const available = ui.mode.value === 'with' ? allBalls : remainingBalls;
    return available.filter((ball) => ball.color === color).length;
  }

  /* ======================================
     UPDATE STATISTIK
  ====================================== */

  function updateStats() {
    const target = ui.target.value;
    const favorableRemaining = countAvailableColor(target);
    const availableTotal =
      ui.mode.value === 'with' ? initialTotal : remainingBalls.length;

    const targetColor = getActiveColor(target);
    const initialTargetCount = targetColor.count;
    const theoretical = (initialTargetCount / initialTotal) * 100;
    const empirical   = drawCount > 0 ? (hitCount / drawCount) * 100 : 0;
    const nextChance  = availableTotal > 0
      ? (favorableRemaining / availableTotal) * 100 : 0;

    ui.total.textContent      = drawCount;
    ui.remaining.textContent  = availableTotal;
    ui.hits.textContent       = hitCount;
    ui.theory.textContent     = `${theoretical.toFixed(2)}%`;
    ui.empirical.textContent  = `${empirical.toFixed(2)}%`;
    ui.nextChance.textContent = `${nextChance.toFixed(2)}%`;
    ui.bar.style.width        = `${empirical}%`;

    if (extras.totalBadge) extras.totalBadge.textContent =
      `${availableTotal} Bola dalam Wadah`;
    if (extras.configTotal) extras.configTotal.textContent = initialTotal;
    renderLegend();
    if (extras.nextDetail) extras.nextDetail.textContent =
      `(${favorableRemaining} dari ${availableTotal} tersisa)`;
    if (extras.theoryLabel) extras.theoryLabel.textContent =
      `▲ Teoretis awal: ${theoretical.toFixed(1)}%`;
    if (extras.formula) extras.formula.textContent =
      `P(A) = n(A) / n(S) = ${favorableRemaining} / ${availableTotal} = ${nextChance.toFixed(2)}%`;
    if (extras.formulaNote) extras.formulaNote.textContent =
      ui.mode.value === 'with'
        ? 'Metode: Dengan pengembalian (model binomial).'
        : 'Metode: Tanpa pengembalian (model hipergeometrik).';

    const modeName = ui.mode.value === 'with'
      ? 'dengan pengembalian' : 'tanpa pengembalian';

    if (drawCount === 0) {
      const colorSummary = activeColors
        .map((color) => `${color.count} bola ${color.label.toLowerCase()}`)
        .join(', ');
      ui.insight.textContent =
        `Terdapat ${colorSummary}. Peluang awal mendapatkan bola ${targetColor.label.toLowerCase()} adalah ${theoretical.toFixed(2)}%.`;
    } else {
      ui.insight.textContent =
        `Dari ${drawCount} pengambilan, ${hitCount} bola berwarna ${targetColor.label.toLowerCase()}. Frekuensi percobaan adalah ${empirical.toFixed(2)}%. Pengambilan dilakukan ${modeName}. Peluang pengambilan selanjutnya sekarang ${nextChance.toFixed(2)}%.`;
    }

    ui.draw.disabled = Boolean(animation) || (
      ui.mode.value === 'without' && remainingBalls.length === 0
    );
    updateEventPanel();
  }

  /* ======================================
     KONFIGURASI AWAL
  ====================================== */

  function setSettingsDisabled(disabled) {
    ui.colorConfig.querySelectorAll('input, button').forEach((element) => {
      element.disabled = disabled;
    });
    ui.newColorName.disabled = disabled;
    ui.newColorValue.disabled = disabled;
    ui.addColor.disabled = disabled;
    ui.eventSize.disabled = disabled;
    ui.eventComposition.querySelectorAll('input').forEach((element) => {
      element.disabled = disabled;
    });
    ui.batchDraw.disabled = disabled;
    ui.target.disabled = disabled;
    ui.mode.disabled   = disabled;
    ui.apply.disabled  = disabled;
  }

  function applyConfig() {
    if (animation) return;

    const validation = validateBallConfiguration(colorConfigs);
    if (validation.error) {
      ui.status.textContent = validation.error;
      return;
    }

    activeColors = colorConfigs.map((color) => ({ ...color }));
    initialTotal = validation.total;
    renderTargetOptions();
    renderEventComposition();

    drawCount  = 0;
    hitCount   = 0;
    eventTrials = 0;
    eventMatches = 0;
    liveHistory = [];
    preDrawInfo = null;

    ui.last.textContent = 'Belum ada';
    ui.eventOutcome.textContent = 'Belum ada simulasi komposisi.';
    setSettingsDisabled(false);
    renderColorConfiguration();
    createBalls();

    ui.status.textContent =
      `Konfigurasi berhasil diterapkan. Terdapat ${initialTotal} bola di dalam wadah.`;

    updateStats();
    if (liveUI) updateLivePanel();
  }

  /* ======================================
     ANIMASI PENGAMBILAN BOLA
  ====================================== */

  function drawBall() {
    if (animation) return;

    const pool = ui.mode.value === 'with' ? allBalls : remainingBalls;

    if (pool.length === 0) {
      ui.status.textContent =
        'Tidak ada bola tersisa. Tekan Reset untuk memulai lagi.';
      return;
    }

    /* Capture conditional probability BEFORE this draw */
    const targetColor    = ui.target.value;
    const totalBefore    = pool.length;
    const favorableBefore = pool.filter(
      (b) => b.color === targetColor
    ).length;
    preDrawInfo = { totalBefore, favorableBefore, targetColor };

    const selected = pool[Math.floor(Math.random() * pool.length)];

    animation = {
      phase:    'out',
      selected,
      start:    performance.now(),
      duration: 1000,
      from:     selected.mesh.position.clone(),
      to:       new THREE.Vector3(0.25, 1.65, 1.35)
    };

    setSettingsDisabled(true);
    ui.draw.disabled = true;
    ui.status.textContent = 'Bola sedang diambil dari wadah. Perhatikan warnanya!';
    updateStats();
  }

  function drawBatch() {
    if (animation) return;
    const selection = getEventSelection();
    if (selection.error) {
      ui.eventStatus.textContent = selection.error;
      return;
    }

    const withReplacement = ui.mode.value === 'with';
    const target = ui.target.value;
    const workingPool = withReplacement ? allBalls : [...remainingBalls];
    const selectedBalls = [];

    for (let index = 0; index < selection.draws; index += 1) {
      const pool = withReplacement ? allBalls : workingPool;
      const totalBefore = pool.length;
      const favorableBefore = pool.filter((ball) => ball.color === target).length;
      const selectedIndex = Math.floor(Math.random() * pool.length);
      const ball = withReplacement
        ? pool[selectedIndex]
        : workingPool.splice(selectedIndex, 1)[0];
      selectedBalls.push(ball);
      liveHistory.push({
        num: liveHistory.length + 1,
        colorLabel: getActiveColor(ball.color).label,
        isHit: ball.color === target,
        totalBefore,
        favorableBefore,
        pctBefore: (favorableBefore / totalBefore) * 100
      });
    }

    const actualCounts = activeColors.map((color) =>
      selectedBalls.filter((ball) => ball.color === color.id).length
    );
    const matches = actualCounts.every(
      (count, index) => count === selection.selected[index]
    );
    eventTrials += 1;
    if (matches) eventMatches += 1;

    drawCount += selectedBalls.length;
    hitCount += selectedBalls.filter((ball) => ball.color === target).length;

    if (!withReplacement) {
      const selectedSet = new Set(selectedBalls);
      remainingBalls = remainingBalls.filter((ball) => !selectedSet.has(ball));
      selectedBalls.forEach((ball) => {
        ball.mesh.visible = false;
      });
    }

    const outcome = activeColors
      .map((color, index) => actualCounts[index]
        ? `${actualCounts[index]} ${color.label.toLowerCase()}`
        : '')
      .filter(Boolean)
      .join(', ');
    ui.last.textContent = outcome;
    ui.status.textContent =
      `Batch mengambil ${selectedBalls.length} bola: ${outcome}. Komposisi ${matches ? 'sesuai' : 'tidak sesuai'} kejadian yang dicari.`;
    ui.eventOutcome.textContent =
      `Hasil batch: ${outcome}. ${matches ? 'Komposisi cocok.' : 'Komposisi tidak cocok.'}`;

    updateStats();
    if (liveUI) updateLivePanel();
  }

  /* ======================================
     SELESAI MENGAMBIL BOLA
  ====================================== */

  function completeDraw(ball, now) {
    drawCount++;

    const favorable = ball.color === ui.target.value;
    if (favorable) hitCount++;

    const colorLabel = getActiveColor(ball.color).label;
    ui.last.textContent = colorLabel;
    ui.status.textContent =
      `Hasil pengambilan ke-${drawCount}: bola ${colorLabel.toLowerCase()}.`;

    /* Log this draw */
    if (preDrawInfo) {
      const isHit = ball.color === preDrawInfo.targetColor;
      liveHistory.push({
        num:             liveHistory.length + 1,
        colorLabel,
        isHit,
        totalBefore:     preDrawInfo.totalBefore,
        favorableBefore: preDrawInfo.favorableBefore,
        pctBefore:
          (preDrawInfo.favorableBefore / preDrawInfo.totalBefore) * 100
      });
      preDrawInfo = null;
    }

    if (ui.mode.value === 'without') {
      remainingBalls = remainingBalls.filter((item) => item !== ball);
      ball.mesh.visible = false;
      animation = null;

      if (remainingBalls.length === 0) {
        ui.status.textContent +=
          ' Semua bola telah diambil. Reset untuk eksperimen baru.';
      }

      updateStats();
      setSettingsDisabled(false);
      if (liveUI) updateLivePanel();
      return;
    }

    animation = {
      phase:    'return',
      selected: ball,
      start:    now,
      duration: 500,
      from:     ball.mesh.position.clone(),
      to:       ball.home.clone()
    };
  }

  /* ======================================
     RESET EKSPERIMEN
  ====================================== */

  function resetExperiment() {
    if (animation) return;

    drawCount  = 0;
    hitCount   = 0;
    eventTrials = 0;
    eventMatches = 0;
    liveHistory = [];
    preDrawInfo = null;

    remainingBalls = [...allBalls];

    for (const ball of allBalls) {
      ball.mesh.visible = true;
      ball.mesh.position.copy(ball.home);
      ball.mesh.scale.setScalar(1);
    }

    ui.last.textContent   = 'Belum ada';
    ui.eventOutcome.textContent = 'Belum ada simulasi komposisi.';
    ui.status.textContent =
      'Eksperimen direset. Semua bola telah dikembalikan ke wadah.';

    setSettingsDisabled(false);
    updateStats();
    if (liveUI) updateLivePanel();
  }

  /* ======================================
     RESIZE
  ====================================== */

  /* ======================================
     RENDER LOOP
  ====================================== */

  function animate(now = performance.now()) {
    animationFrame = requestAnimationFrame(animate);

    if (animation) {
      const progress = Math.min(
        (now - animation.start) / animation.duration, 1
      );
      const ease     = 1 - Math.pow(1 - progress, 3);
      const selected = animation.selected;

      selected.mesh.position.lerpVectors(animation.from, animation.to, ease);

      if (animation.phase === 'out') {
        selected.mesh.scale.setScalar(
          1 + 0.25 * Math.sin(progress * Math.PI)
        );
        selected.mesh.rotation.x += 0.04;
        selected.mesh.rotation.z += 0.03;

        if (progress >= 1) {
          selected.mesh.scale.setScalar(1);
          completeDraw(selected, now);
        }
      }

      if (animation && animation.phase === 'return') {
        selected.mesh.scale.setScalar(1);
        if (progress >= 1) {
          selected.mesh.position.copy(selected.home);
          selected.mesh.rotation.set(0, 0, 0);
          animation = null;
          ui.status.textContent += ' Bola dikembalikan ke wadah.';
          updateStats();
          setSettingsDisabled(false);
          if (liveUI) updateLivePanel();
        }
      }
    }

    controls.update();
    renderer.render(scene, camera);
  }

  /* ======================================
     EVENT LISTENERS
  ====================================== */

  ui.apply.addEventListener('click', applyConfig);
  ui.draw.addEventListener('click', drawBall);
  ui.reset.addEventListener('click', resetExperiment);
  ui.colorConfig.addEventListener('input', (event) => {
    const input = event.target.closest('[data-color-id][data-color-field]');
    if (!input) return;

    const color = colorConfigs.find((item) => item.id === input.dataset.colorId);
    if (!color) return;

    const field = input.dataset.colorField;
    color[field] = field === 'count' ? Number(input.value) : input.value;
  });
  ui.colorConfig.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-remove-color]');
    if (!button) return;

    if (colorConfigs.length <= 1) {
      ui.status.textContent = 'Sedikitnya satu jenis warna harus tersedia.';
      return;
    }

    colorConfigs = colorConfigs.filter((color) => color.id !== button.dataset.removeColor);
    renderColorConfiguration();
  });
  ui.eventSize.addEventListener('input', updateEventPanel);
  ui.eventComposition.addEventListener('input', (event) => {
    const input = event.target.closest('[data-event-color-id]');
    if (!input) return;
    eventComposition[input.dataset.eventColorId] = Number(input.value);
    updateEventPanel();
  });
  ui.batchDraw.addEventListener('click', drawBatch);
  ui.addColor.addEventListener('click', () => {
    const label = ui.newColorName.value.trim();
    if (!label || label.length > 24) {
      ui.status.textContent = 'Isi nama warna dengan maksimal 24 karakter.';
      return;
    }
    if (colorConfigs.some((color) => color.label.trim().toLocaleLowerCase() === label.toLocaleLowerCase())) {
      ui.status.textContent = 'Nama warna tersebut sudah digunakan.';
      return;
    }

    colorSequence += 1;
    colorConfigs.push({
      id: `custom-${colorSequence}`,
      label,
      css: ui.newColorValue.value,
      count: 0
    });
    renderColorConfiguration();
    ui.newColorName.value = '';
    ui.status.textContent = `${label} ditambahkan. Atur jumlahnya, lalu terapkan konfigurasi.`;
  });

  if (extras.drawFive) {
    extras.drawFive.addEventListener('click', () => {
      if (animation) return;
      let remaining = 5;
      const takeOne = () => {
        if (remaining <= 0) return;
        if (ui.mode.value === 'without' && remainingBalls.length === 0) return;
        drawBall();
        remaining -= 1;
        const timer = setInterval(() => {
          if (!animation) {
            clearInterval(timer);
            if (remaining > 0) takeOne();
          }
        }, 100);
      };
      takeOne();
    });
  }

  if (extras.shake) {
    extras.shake.addEventListener('click', () => {
      if (animation) return;
      ui.status.textContent = 'Wadah dikocok. Susunan bola telah diacak untuk pengambilan acak.';
      for (const ball of allBalls) {
        ball.mesh.position.copy(ball.home);
        ball.mesh.position.x += (Math.random() - .5) * .12;
        ball.mesh.position.z += (Math.random() - .5) * .12;
      }
    });
  }

  ui.target.addEventListener('change', () => {
    liveHistory = [];
    preDrawInfo = null;
    ui.eventOutcome.textContent = 'Target warna diperbarui.';
    updateStats();
    if (liveUI) updateLivePanel();
  });

  ui.mode.addEventListener('change', () => {
    liveHistory = [];
    preDrawInfo = null;
    ui.eventOutcome.textContent = 'Metode pengambilan diperbarui.';
    updateStats();
    if (liveUI) updateLivePanel();
  });

  const disposeRendererResize = observeRendererSize(ui.host, renderer, camera);

  /* ======================================
     START
  ====================================== */

  renderColorConfiguration();
  renderTargetOptions();
  renderEventComposition();
  createBalls();
  animate();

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
    sphereGeometry.dispose();
    for (const ball of allBalls) ball.mesh.material.dispose();
    glassRimMaterial.dispose();
    jarWall.geometry.dispose();
    jarWall.material.dispose();
    floor.geometry.dispose();
    floor.material.dispose();
    jarBottom.geometry.dispose();
    jarBottom.material.dispose();
  }, { once: true });
}

/* ======================================
   BOOT
====================================== */

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startBallsLab, { once: true });
} else {
  startBallsLab();
}
