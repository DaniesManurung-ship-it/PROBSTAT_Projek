export const CARD_SUITS = [
  { name: 'hearts', symbol: '♥', label: 'HATI', color: 'red' },
  { name: 'diamonds', symbol: '♦', label: 'WAJIK', color: 'red' },
  { name: 'clubs', symbol: '♣', label: 'KERITING', color: 'black' },
  { name: 'spades', symbol: '♠', label: 'SEKOP', color: 'black' },
];

export const CARD_RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

const rankNames = {
  A: 'As',
  J: 'Jack',
  Q: 'Queen',
  K: 'King',
};

const rankAliases = new Map([
  ['as', 'A'], ['ace', 'A'], ['1', 'A'],
  ['jack', 'J'], ['11', 'J'],
  ['queen', 'Q'], ['ratu', 'Q'], ['12', 'Q'],
  ['king', 'K'], ['raja', 'K'], ['13', 'K'],
  ...Array.from({ length: 9 }, (_, index) => {
    const rank = String(index + 2);
    return [rank, rank];
  }),
]);

const suitAliases = new Map([
  ['hati', 'hearts'], ['heart', 'hearts'], ['hearts', 'hearts'],
  ['wajik', 'diamonds'], ['diamond', 'diamonds'], ['diamonds', 'diamonds'],
  ['keriting', 'clubs'], ['club', 'clubs'], ['clubs', 'clubs'],
  ['sekop', 'spades'], ['spade', 'spades'], ['spades', 'spades'],
]);

const suitNames = new Map(CARD_SUITS.map(({ name, label }) => [name, label[0] + label.slice(1).toLowerCase()]));

export function createDeck({ suits = CARD_SUITS.map(({ name }) => name), ranks = CARD_RANKS } = {}) {
  if (!Array.isArray(suits) || !Array.isArray(ranks)) {
    throw new TypeError('Pilihan jenis dan nilai kartu harus berupa daftar.');
  }
  const selectedSuits = [...new Set(suits)];
  const selectedRanks = [...new Set(ranks)];
  if (!selectedSuits.length || !selectedRanks.length) {
    throw new RangeError('Pilih setidaknya satu jenis dan satu nilai kartu untuk membentuk dek.');
  }
  if (selectedSuits.some((name) => !CARD_SUITS.some((suit) => suit.name === name))) {
    throw new TypeError('Dek berisi pilihan jenis kartu yang tidak dikenal.');
  }
  if (selectedRanks.some((rank) => !CARD_RANKS.includes(rank))) {
    throw new TypeError('Dek berisi pilihan nilai kartu yang tidak dikenal.');
  }

  return CARD_SUITS
    .filter(({ name }) => selectedSuits.includes(name))
    .flatMap((suit) => selectedRanks.map((rank) => ({
      rank,
      suit: suit.name,
      symbol: suit.symbol,
      label: suit.label,
      color: suit.color,
      red: suit.color === 'red',
    })));
}

export function shuffleDeck(cards, random = Math.random) {
  if (!Array.isArray(cards) || typeof random !== 'function') {
    throw new TypeError('Daftar kartu dan fungsi pengacak harus tersedia.');
  }
  const shuffled = [...cards];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

export function getCardEventOutcomes(cards, event) {
  if (!Array.isArray(cards) || typeof event?.matches !== 'function') {
    throw new TypeError('Daftar kartu dan kejadian kartu yang valid harus tersedia.');
  }
  return cards.map((card) => ({
    card,
    favorable: event.matches(card),
  }));
}

function normalizeQuery(value) {
  return String(value)
    .trim()
    .toLocaleLowerCase('id-ID')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[-,.;!?]/g, ' ')
    .replace(/\s+/g, ' ');
}

export function parseCardEvent(value) {
  const query = normalizeQuery(value);
  if (!query) {
    throw new TypeError('Tulis kejadian, misalnya merah, As merah, 7 hati, atau kartu bergambar hitam.');
  }

  const ranks = new Set();
  const suits = new Set();
  const colors = new Set();
  const ignoredWords = new Set(['kartu', 'yang', 'hanya', 'saja', 'warna', 'berwarna', 'tapi', 'dan', 'atau', 'angka', 'nomor']);
  const faceWords = new Set(['bergambar', 'figure', 'face']);
  const tokens = query.split(' ').filter(Boolean);

  for (const token of tokens) {
    if (ignoredWords.has(token)) continue;
    if (['merah', 'red'].includes(token)) {
      colors.add('red');
      continue;
    }
    if (['hitam', 'black'].includes(token)) {
      colors.add('black');
      continue;
    }
    if (faceWords.has(token)) {
      ['J', 'Q', 'K'].forEach((rank) => ranks.add(rank));
      continue;
    }
    const suit = suitAliases.get(token);
    if (suit) {
      suits.add(suit);
      continue;
    }
    const rank = rankAliases.get(token);
    if (rank) {
      ranks.add(rank);
      continue;
    }
    throw new TypeError(`Istilah kartu "${token}" tidak dikenali. Gunakan As, 2–10, J/Q/K, Hati, Wajik, Keriting, Sekop, merah, atau hitam.`);
  }

  if (!ranks.size && !suits.size && !colors.size) {
    throw new TypeError('Kejadian kartu belum menyebut nilai, jenis, atau warna kartu.');
  }

  const rankLabel = [...ranks].map((rank) => rankNames[rank] ?? rank).join(' atau ');
  const labels = [
    rankLabel,
    [...suits].map((suit) => suitNames.get(suit)).join(' atau '),
    [...colors].map((color) => color === 'red' ? 'merah' : 'hitam').map((color) => `kartu ${color}`).join(' atau '),
  ].filter(Boolean);

  return {
    label: labels.join(' dan '),
    matches(card) {
      return (!ranks.size || ranks.has(card.rank))
        && (!suits.size || suits.has(card.suit))
        && (!colors.size || colors.has(card.color ?? (card.red ? 'red' : 'black')));
    },
  };
}
