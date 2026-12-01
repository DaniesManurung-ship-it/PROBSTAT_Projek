import { calculateProbability, getDiceEventOutcomes, getRandomDieValue, MAX_DICE_COUNT } from '../probability/dice-probability.js';
import { parseDiceEvent } from './dice-events.js';

const MIN_DICE_COUNT = 1;

function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }

function simplifyFraction(num, den) {
  const divisor = gcd(Math.abs(num), Math.abs(den));
  return `${num / divisor}/${den / divisor}`;
}

function formatPercent(value) {
  return `${value.toFixed(2).replace('.', ',')}%`;
}

function formatValues(values) {
  return `(${values.join(', ')})`;
}

function createDieFace(value) {
  const face = document.createElement('span');
  face.className = 'mini-die-face';
  face.setAttribute('aria-hidden', 'true');
  const positions = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8],
  };
  for (let index = 0; index < 9; index += 1) {
    const pip = document.createElement('i');
    if (positions[value].includes(index)) pip.className = 'pip';
    face.appendChild(pip);
  }
  return face;
}

export function createDiceController({ scene, elements }) {
  if (!scene || !elements) throw new TypeError('Scene dan elemen dadu wajib tersedia.');

  let diceCount = Number(elements.diceCount.value) || 2;
  let eventText = elements.eventQuery.value || '7';
  let diceEvent = parseDiceEvent(eventText);
  let outcomes = getDiceEventOutcomes(diceEvent.matches, diceCount);
  let currentStep = 0;
  let listeners = new Set();
  let busy = false;
  let configurationPending = false;
  let selectedValues = Array(diceCount).fill(1);

  function getConfiguration() {
    return { diceCount, event: diceEvent, eventText };
  }

  function currentProbability() {
    return calculateProbability(
      outcomes.filter((outcome) => outcome.favorable).length,
      outcomes.length,
    );
  }

  function updateReadout(values) {
    selectedValues = [...values];
    const sum = values.reduce((total, value) => total + value, 0);
    elements.diceValues.innerHTML = '';
    values.forEach((value, index) => {
      if (index) {
        const plus = document.createElement('span');
        plus.className = 'readout-plus';
        plus.textContent = '+';
        elements.diceValues.appendChild(plus);
      }
      const die = document.createElement('div');
      die.className = 'die-readout';
      die.innerHTML = `<span>DADU ${String.fromCharCode(65 + index)}</span>`;
      const face = document.createElement('b');
      face.textContent = String(value);
      die.appendChild(face);
      elements.diceValues.appendChild(die);
    });
    elements.sumValue.textContent = String(sum);
    elements.sampleGrid.querySelectorAll('.outcome').forEach((button) => {
      const isSelected = button.dataset.values === JSON.stringify(values);
      button.classList.toggle('selected', isSelected);
      button.setAttribute('aria-pressed', String(isSelected));
    });
  }

  function renderSampleGrid() {
    elements.sampleGrid.innerHTML = '';
    elements.sampleGrid.style.setProperty('--dice-count', String(diceCount));
    for (const outcome of outcomes) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `outcome${outcome.favorable ? ' favorable' : ''}`;
      button.dataset.values = JSON.stringify(outcome.values);
      button.setAttribute('aria-label', `Dadu ${outcome.values.join(', ')}, jumlah ${outcome.sum}${outcome.favorable ? `, sesuai kejadian ${diceEvent.label}` : ''}`);
      button.setAttribute('aria-pressed', 'false');
      const dice = document.createElement('span');
      dice.className = 'outcome-dice';
      outcome.values.forEach((value, index) => {
        if (index) {
          const plus = document.createElement('i');
          plus.className = 'outcome-plus';
          plus.textContent = '+';
          dice.appendChild(plus);
        }
        dice.appendChild(createDieFace(value));
      });
      const sum = document.createElement('b');
      sum.className = 'outcome-sum';
      sum.textContent = `= ${outcome.sum}`;
      button.append(dice, sum);
      button.addEventListener('click', async () => {
        updateReadout(outcome.values);
        try {
          await scene.rollTo(outcome.values, 0.9);
        } catch (error) {
          console.error('Animasi hasil pilihan gagal:', error);
        }
      });
      elements.sampleGrid.appendChild(button);
    }
    const favorableCount = outcomes.filter((outcome) => outcome.favorable).length;
    elements.sampleHeading.textContent = `${favorableCount} dari ${outcomes.length} kemungkinan`;
    elements.sampleCount.textContent = `Kejadian: ${diceEvent.label}`;
    elements.sampleGrid.setAttribute('aria-label', `${outcomes.length} kemungkinan hasil untuk ${diceCount} dadu, kejadian ${diceEvent.label}`);
    elements.favorableLegend.textContent = `Sesuai: ${diceEvent.label}`;
    const minimumSum = diceCount;
    const maximumSum = diceCount * 6;
    if (favorableCount === 0) {
      elements.sampleExplanation.textContent =
        `Tidak ada hasil dengan ${diceCount} dadu yang memenuhi kejadian ${diceEvent.label}. Jumlah yang mungkin adalah ${minimumSum} sampai ${maximumSum}, sehingga peluangnya 0 dari ${outcomes.length}, yaitu 0%.`;
    } else {
      const combinations = outcomes
        .filter((outcome) => outcome.favorable)
        .map((outcome) => formatValues(outcome.values));
      const shownCombinations = combinations.slice(0, 12).join(', ');
      const remaining = combinations.length > 12
        ? `, dan ${combinations.length - 12} susunan lainnya`
        : '';
      elements.sampleExplanation.textContent =
        `Dari ${outcomes.length} kemungkinan, ${favorableCount} susunan memenuhi kejadian ${diceEvent.label}: ${shownCombinations}${remaining}. Setiap susunan berurutan dihitung sebagai hasil berbeda. Jadi peluangnya ${favorableCount}/${outcomes.length} = ${formatPercent(currentProbability().percentage)}.`;
    }
    elements.question.textContent = diceCount === 1
      ? `Sebuah dadu dilempar. Berapa peluang jumlah mata dadu memenuhi kejadian ${diceEvent.label}?`
      : `${diceCount} dadu dilempar secara bersamaan. Berapa peluang jumlah mata dadu memenuhi kejadian ${diceEvent.label}?`;
    elements.answerFraction.textContent = simplifyFraction(favorableCount, outcomes.length);
    elements.answerPercent.textContent = `= ${formatPercent(currentProbability().percentage)}`;
    elements.answerDescription.textContent = favorableCount
      ? `${favorableCount} dari ${outcomes.length} kemungkinan memenuhi kejadian ${diceEvent.label}.`
      : `Tidak ada jumlah dari ${minimumSum} sampai ${maximumSum} yang memenuhi kejadian ${diceEvent.label}.`;
    elements.answerCount.textContent = `${favorableCount} dari ${outcomes.length} hasil`;
    elements.answerBar.style.width = `${currentProbability().percentage}%`;
    updateReadout(selectedValues);
  }

  function renderStep() {
    const favorable = outcomes.filter((outcome) => outcome.favorable);
    const probability = currentProbability();
    const combinations = favorable.slice(0, 8).map((outcome) => formatValues(outcome.values)).join(', ');
    const more = favorable.length > 8 ? `, dan ${favorable.length - 8} kombinasi lainnya` : '';
    const orderExplanation = diceCount === 2
      ? 'Contohnya, (6, 1) dan (1, 6) adalah dua hasil berbeda: nilai pertama berasal dari dadu pertama, sedangkan nilai kedua berasal dari dadu kedua.'
      : 'Setiap susunan nilai pada dadu dihitung sebagai satu hasil tersendiri.';
    const steps = [
      {
        title: 'Kenali seluruh kemungkinan',
        description: diceCount === 1
          ? 'Satu dadu memiliki 6 sisi, jadi ada 6 hasil yang mungkin.'
          : `Setiap dadu memiliki 6 sisi. Kalikan 6 untuk setiap dadu: setiap nilai dadu dapat dipasangkan dengan semua nilai dadu lainnya.`,
        math: `6${diceCount > 1 ? `<sup>${diceCount}</sup>` : ''} = <b>${outcomes.length} kemungkinan</b>`,
      },
      {
        title: 'Tentukan kejadian yang dicari',
        description: `Kita mencari hasil yang memenuhi kejadian ${diceEvent.label}. ${orderExplanation}`,
        math: `Kejadian = <b>${diceEvent.label}</b>`,
      },
      {
        title: 'Hitung hasil yang sesuai',
        description: favorable.length
          ? `Ada ${favorable.length} susunan yang sesuai: ${combinations}${more}. Kotak berwarna menandai hasil-hasil tersebut.`
          : `Tidak ada susunan dadu yang memenuhi kejadian ${diceEvent.label}. Dengan ${diceCount} dadu, jumlah terkecil adalah ${diceCount} dan terbesar ${diceCount * 6}.`,
        math: `n(A) = <b>${favorable.length} kejadian</b>`,
      },
      {
        title: 'Bandingkan dan dapatkan peluang',
        description: favorable.length
          ? `Peluang teoritis diperoleh dengan membagi jumlah hasil yang sesuai dengan semua kemungkinan. Hasilnya adalah ${favorable.length} dari ${outcomes.length}.`
          : `Karena tidak ada satu pun hasil yang memenuhi kejadian ${diceEvent.label}, pembilangnya 0. Jadi peluangnya 0 dibagi ${outcomes.length}, yaitu 0%.`,
        math: `P(A) = ${favorable.length}/${outcomes.length} = <b>${simplifyFraction(favorable.length, outcomes.length)} = ${formatPercent(probability.percentage)}</b>`,
      },
    ];
    const step = steps[currentStep];
    elements.stepLabel.textContent = `LANGKAH ${currentStep + 1}`;
    elements.stepTitle.textContent = step.title;
    elements.stepDescription.textContent = step.description;
    elements.stepMath.innerHTML = step.math;
    elements.stepCounter.textContent = `${String(currentStep + 1).padStart(2, '0')} / 04`;
    [...elements.stepProgress.children].forEach((node, index) => node.classList.toggle('active', index <= currentStep));
    elements.prevStep.disabled = currentStep === 0;
    elements.nextStep.innerHTML = currentStep === steps.length - 1
      ? 'Ulangi penjelasan <span>↻</span>'
      : 'Langkah berikutnya <span>→</span>';
  }

  function markConfigurationPending() {
    elements.eventQuery.setCustomValidity('');
    configurationPending = true;
    elements.applyConfiguration.disabled = busy;
    elements.configurationStatus.textContent = 'Pengaturan belum diterapkan. Tekan Terapkan untuk memperbarui peluang dan ruang sampel.';
  }

  function handleEventInput() {
    elements.eventPreset.value = '';
    markConfigurationPending();
  }

  function selectEventPreset() {
    if (!elements.eventPreset.value) return;
    elements.eventQuery.value = elements.eventPreset.value;
    markConfigurationPending();
  }

  function updateConfiguration() {
    const nextCount = Number(elements.diceCount.value);
    if (!Number.isInteger(nextCount) || nextCount < MIN_DICE_COUNT || nextCount > MAX_DICE_COUNT) {
      throw new RangeError(`Jumlah dadu harus antara ${MIN_DICE_COUNT} dan ${MAX_DICE_COUNT}.`);
    }
    let nextEvent;
    try {
      nextEvent = parseDiceEvent(elements.eventQuery.value);
    } catch (error) {
      elements.eventQuery.setCustomValidity(error.message);
      elements.eventQuery.reportValidity();
      elements.configurationStatus.textContent = error.message;
      return;
    }
    elements.eventQuery.setCustomValidity('');
    eventText = elements.eventQuery.value.trim();
    diceCount = nextCount;
    diceEvent = nextEvent;
    outcomes = getDiceEventOutcomes(diceEvent.matches, diceCount);
    selectedValues = Array(diceCount).fill(1);
    currentStep = 0;
    scene.setDiceCount(diceCount);
    scene.rollTo(selectedValues, 0.3).catch((error) => console.error('Animasi penerapan konfigurasi gagal:', error));
    configurationPending = false;
    elements.applyConfiguration.disabled = true;
    elements.configurationStatus.textContent =
      `Pengaturan diterapkan: ${diceCount} ${diceCount === 1 ? 'dadu' : 'dadu'}, kejadian ${diceEvent.label}.`;
    renderSampleGrid();
    renderStep();
    for (const listener of listeners) listener(getConfiguration());
  }

  async function rollRandom() {
    if (busy) return;
    const values = Array.from({ length: diceCount }, () => getRandomDieValue());
    updateReadout(values);
    busy = true;
    elements.rollDice.disabled = true;
    elements.diceCount.disabled = true;
    elements.eventQuery.disabled = true;
    elements.eventPreset.disabled = true;
    elements.applyConfiguration.disabled = true;
    try {
      await scene.rollTo(values);
    } finally {
      busy = false;
      elements.rollDice.disabled = false;
      elements.diceCount.disabled = false;
      elements.eventQuery.disabled = false;
      elements.eventPreset.disabled = false;
      elements.applyConfiguration.disabled = !configurationPending;
    }
  }

  function changeStep(direction) {
    currentStep = (currentStep + direction + 4) % 4;
    renderStep();
  }

  elements.rollDice.addEventListener('click', rollRandom);
  elements.diceCount.addEventListener('change', markConfigurationPending);
  elements.eventQuery.addEventListener('input', handleEventInput);
  elements.eventPreset.addEventListener('change', selectEventPreset);
  elements.applyConfiguration.addEventListener('click', updateConfiguration);
  elements.prevStep.addEventListener('click', () => changeStep(-1));
  elements.nextStep.addEventListener('click', () => changeStep(1));

  scene.setDiceCount(diceCount);
  renderSampleGrid();
  renderStep();
  scene.rollTo(selectedValues, 0.25).catch((error) => console.error('Animasi awal dadu gagal:', error));

  return {
    getConfiguration,
    onConfigurationChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    dispose() {
      elements.rollDice.removeEventListener('click', rollRandom);
      elements.diceCount.removeEventListener('change', markConfigurationPending);
      elements.eventQuery.removeEventListener('input', handleEventInput);
      elements.eventPreset.removeEventListener('change', selectEventPreset);
      elements.applyConfiguration.removeEventListener('click', updateConfiguration);
      listeners.clear();
    },
  };
}
