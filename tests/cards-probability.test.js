import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CARD_RANKS,
  createDeck,
  getCardEventOutcomes,
  parseCardEvent,
  shuffleDeck,
} from '../src/features/cards/cards-probability.js';

test('dek kartu standar dan pilihan dek khusus memiliki ukuran yang sesuai', () => {
  assert.equal(createDeck().length, 52);
  assert.equal(createDeck({ suits: ['clubs', 'spades'], ranks: CARD_RANKS }).length, 26);
  assert.equal(createDeck({ suits: ['hearts'], ranks: ['A', 'K'] }).length, 2);
  assert.throws(() => createDeck({ suits: [], ranks: CARD_RANKS }), RangeError);
});

test('kejadian kartu menggabungkan nilai, jenis, dan warna', () => {
  const deck = createDeck();
  const redAces = deck.filter(parseCardEvent('As merah').matches);
  const blackSevens = deck.filter(parseCardEvent('angka 7 hitam').matches);
  const blackFaces = deck.filter(parseCardEvent('kartu bergambar hitam').matches);
  const kingOfSpades = deck.filter(parseCardEvent('raja sekop').matches);

  assert.equal(redAces.length, 2);
  assert.ok(redAces.every((card) => card.rank === 'A' && card.color === 'red'));
  assert.equal(blackSevens.length, 2);
  assert.equal(blackFaces.length, 6);
  assert.equal(kingOfSpades.length, 1);
  assert.equal(kingOfSpades[0].rank, 'K');
});

test('ruang sampel kartu menandai seluruh hasil dan menghitung kejadian aktif', () => {
  const outcomes = getCardEventOutcomes(createDeck(), parseCardEvent('merah'));

  assert.equal(outcomes.length, 52);
  assert.equal(outcomes.filter(({ favorable }) => favorable).length, 26);
  assert.equal(outcomes[0].card.rank, 'A');
  assert.equal(outcomes[0].favorable, true);
  assert.throws(() => getCardEventOutcomes([], null), TypeError);
});

test('pengacakan tidak mengubah dek masukan dan input kejadian salah ditolak', () => {
  const deck = createDeck({ suits: ['hearts'], ranks: ['A', '2'] });
  const original = [...deck];
  const shuffled = shuffleDeck(deck, () => 0);

  assert.deepEqual(deck, original);
  assert.equal(shuffled.length, deck.length);
  assert.throws(() => parseCardEvent('joker'), TypeError);
});
