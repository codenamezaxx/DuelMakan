import test from 'node:test';
import assert from 'node:assert/strict';
import { cloneSeedMenus } from '../data/seedMenus';
import {
  ANTI_BOSAN_MS,
  DEFAULT_FILTERS,
  fisherYatesShuffle,
  getCandidateBreakdown,
  getRoundName,
  initTournament,
  isEatenRecently,
  pickMatchWinner,
} from './tournament';
import {
  formatMenuMetaLine,
  formatRelativeEatenTime,
  formatWinnerShareText,
  isValidMapsUrl,
} from './format';

function seededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

test('seed menus contain exactly 14 Indonesian items with unique IDs', () => {
  const menus = cloneSeedMenus();
  assert.equal(menus.length, 14);
  const ids = new Set(menus.map((m) => m.id));
  assert.equal(ids.size, 14);
});

test('filter combinations produce 0, 1, 3, and 14 candidates accurately', () => {
  const menus = cloneSeedMenus();
  assert.equal(getCandidateBreakdown(menus, DEFAULT_FILTERS, []).candidates.length, 14);
  assert.equal(
    getCandidateBreakdown(
      menus,
      { budget: 'hemat', tipe: 'kering', akses: 'online', antiBosan: true },
      []
    ).candidates.length,
    0
  );
  assert.equal(
    getCandidateBreakdown(
      menus,
      { budget: 'hemat', tipe: 'kering', akses: 'motor', antiBosan: true },
      []
    ).candidates.length,
    1
  );
  assert.equal(
    getCandidateBreakdown(
      menus,
      { budget: 'semua', tipe: 'kuah', akses: 'online', antiBosan: true },
      []
    ).candidates.length,
    3
  );
});

test('anti-bosan hides items eaten within 48 hours and keeps older ones', () => {
  const now = Date.parse('2026-12-30T12:00:00.000Z');
  const menus = cloneSeedMenus();
  menus[0].terakhirDipilih = new Date(now - 2 * 60 * 60 * 1000).toISOString(); // 2h ago
  menus[1].terakhirDipilih = new Date(now - ANTI_BOSAN_MS - 1000).toISOString(); // > 48h ago

  assert.equal(isEatenRecently(menus[0], now), true);
  assert.equal(isEatenRecently(menus[1], now), false);

  const on = getCandidateBreakdown(menus, { ...DEFAULT_FILTERS, antiBosan: true }, [], now);
  assert.equal(on.hiddenByAntiBosan, 1);
  assert.equal(on.candidates.length, 13);

  const off = getCandidateBreakdown(menus, { ...DEFAULT_FILTERS, antiBosan: false }, [], now);
  assert.equal(off.hiddenByAntiBosan, 0);
  assert.equal(off.candidates.length, 14);
});

test('excludedSessionIds removes skipped menus without mutating source list', () => {
  const menus = cloneSeedMenus();
  const res = getCandidateBreakdown(menus, DEFAULT_FILTERS, ['seed-1', 'seed-2']);
  assert.equal(res.hiddenBySessionSkip, 2);
  assert.equal(res.candidates.length, 12);
  assert.equal(menus.length, 14);
});

test('fisherYatesShuffle preserves all items without mutating input', () => {
  const original = [1, 2, 3, 4, 5, 6];
  const shuffled = fisherYatesShuffle(original, seededRng(42));
  assert.deepEqual(original, [1, 2, 3, 4, 5, 6]);
  assert.deepEqual([...shuffled].sort((a, b) => a - b), [1, 2, 3, 4, 5, 6]);
});

test('round naming handles Final, Semifinal, and Ronde N', () => {
  assert.equal(getRoundName(1, 2), 'Final');
  assert.equal(getRoundName(2, 3), 'Semifinal');
  assert.equal(getRoundName(2, 4), 'Semifinal');
  assert.equal(getRoundName(1, 5), 'Ronde 1');
  assert.equal(getRoundName(1, 14), 'Ronde 1');
});

test('odd-sized tournaments (3, 5, 7, 14) resolve cleanly to 1 winner with bye and exact match count', () => {
  const menus = cloneSeedMenus();
  for (const size of [3, 5, 7, 14]) {
    const rng = seededRng(size * 99);
    let state = initTournament(menus.slice(0, size), rng);
    assert.equal(state.totalMatchesPlanned, size - 1);
    if (size % 2 === 1) {
      assert.ok(state.byeItem, `Expected bye item for size ${size}`);
    } else {
      assert.equal(state.byeItem, undefined);
    }

    let steps = 0;
    let finished = false;
    while (!finished) {
      steps += 1;
      const side = steps % 2 === 0 ? 'kanan' : 'kiri';
      const result = pickMatchWinner(state, side, rng);
      if (result.status === 'finished') {
        assert.equal(steps, size - 1);
        assert.ok(result.winner.id);
        assert.ok(result.defeated.length >= 1);
        finished = true;
      } else {
        state = result.tournament;
      }
      assert.ok(steps <= size, 'Tournament should not loop infinitely');
    }
  }
});

test('format helpers validate URLs and build share summary text', () => {
  assert.equal(isValidMapsUrl(''), true);
  assert.equal(isValidMapsUrl('https://maps.google.com/?q=soto'), true);
  assert.equal(isValidMapsUrl('http://example.com/warung'), true);
  assert.equal(isValidMapsUrl('javascript:alert(1)'), false);
  assert.equal(isValidMapsUrl('ftp://maps.example.com'), false);
  assert.equal(isValidMapsUrl('maps.google.com'), false);

  const [soto, mie, , seblak] = cloneSeedMenus().slice(2, 6);
  assert.equal(formatMenuMetaLine(soto), 'Hemat · Kuah · Jalan kaki');

  const text = formatWinnerShareText(soto, [mie, seblak]);
  assert.equal(
    text,
    'Hasil DuelMakan hari ini:\nJuara: Soto Ayam (Hemat · Kuah · Jalan kaki)\nJalur menang: Mie Ayam Bakso → Seblak'
  );

  const now = Date.parse('2026-12-30T12:00:00.000Z');
  assert.equal(
    formatRelativeEatenTime(new Date(now - 3 * 3_600_000).toISOString(), now),
    'Dimakan hari ini'
  );
  assert.equal(
    formatRelativeEatenTime(new Date(now - 26 * 3_600_000).toISOString(), now),
    'Dimakan kemarin'
  );
});
