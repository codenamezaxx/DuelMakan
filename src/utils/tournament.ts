import type {
  DuelMatch,
  FilterState,
  MenuItem,
  RoundRecord,
  TournamentState,
} from '../types';

export const ANTI_BOSAN_MS = 48 * 60 * 60 * 1000;

export const DEFAULT_FILTERS: FilterState = {
  budget: 'semua',
  tipe: 'semua',
  akses: 'semua',
  antiBosan: true,
};

export function isEatenRecently(item: MenuItem, nowMs: number = Date.now()): boolean {
  if (!item.terakhirDipilih) return false;
  const eatenAt = Date.parse(item.terakhirDipilih);
  if (Number.isNaN(eatenAt)) return false;
  const diff = nowMs - eatenAt;
  return diff >= 0 && diff < ANTI_BOSAN_MS;
}

export function matchesBaseFilters(item: MenuItem, filters: FilterState): boolean {
  if (filters.budget !== 'semua' && item.budget !== filters.budget) {
    return false;
  }
  if (filters.tipe !== 'semua' && item.tipe !== filters.tipe) {
    return false;
  }
  if (filters.akses !== 'semua' && item.akses !== filters.akses) {
    return false;
  }
  return true;
}

export type CandidateBreakdown = {
  candidates: MenuItem[];
  hiddenByAntiBosan: number;
  hiddenBySessionSkip: number;
  totalMatchingBase: number;
};

export function getCandidateBreakdown(
  menus: MenuItem[],
  filters: FilterState,
  excludedSessionIds: ReadonlySet<string> | string[],
  nowMs: number = Date.now()
): CandidateBreakdown {
  const excludedSet =
    excludedSessionIds instanceof Set ? excludedSessionIds : new Set(excludedSessionIds);

  let totalMatchingBase = 0;
  let hiddenByAntiBosan = 0;
  let hiddenBySessionSkip = 0;
  const candidates: MenuItem[] = [];

  for (const item of menus) {
    if (!matchesBaseFilters(item, filters)) continue;
    totalMatchingBase += 1;

    if (excludedSet.has(item.id)) {
      hiddenBySessionSkip += 1;
      continue;
    }

    if (filters.antiBosan && isEatenRecently(item, nowMs)) {
      hiddenByAntiBosan += 1;
      continue;
    }

    candidates.push(item);
  }

  return {
    candidates,
    hiddenByAntiBosan,
    hiddenBySessionSkip,
    totalMatchingBase,
  };
}

export function fisherYatesShuffle<T>(
  items: readonly T[],
  rng: () => number = Math.random
): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

export function createRoundPairs(participants: readonly MenuItem[]): {
  matches: DuelMatch[];
  byeItem?: MenuItem;
} {
  const matches: DuelMatch[] = [];
  for (let i = 0; i + 1 < participants.length; i += 2) {
    matches.push({
      kiri: participants[i],
      kanan: participants[i + 1],
    });
  }
  const byeItem = participants.length % 2 === 1 ? participants[participants.length - 1] : undefined;
  return { matches, byeItem };
}

export function getRoundName(roundNumber: number, participantCount: number): string {
  if (participantCount === 2) return 'Final';
  if (participantCount === 3 || participantCount === 4) return 'Semifinal';
  return `Ronde ${roundNumber}`;
}

export function initTournament(
  candidates: readonly MenuItem[],
  rng: () => number = Math.random
): TournamentState {
  if (candidates.length < 2) {
    throw new Error('Turnamen membutuhkan minimal 2 menu kandidat.');
  }
  const shuffled = fisherYatesShuffle(candidates, rng);
  const { matches, byeItem } = createRoundPairs(shuffled);

  return {
    roundNumber: 1,
    participantCount: shuffled.length,
    matches,
    matchIndex: 0,
    byeItem,
    roundWinners: [],
    history: [],
    defeatedMap: {},
    totalMatchesCompleted: 0,
    totalMatchesPlanned: shuffled.length - 1,
  };
}

export type AdvanceResult =
  | {
      status: 'ongoing';
      tournament: TournamentState;
      roundAdvanced: boolean;
    }
  | {
      status: 'finished';
      winner: MenuItem;
      defeated: MenuItem[];
      history: RoundRecord[];
    };

export function pickMatchWinner(
  state: TournamentState,
  side: 'kiri' | 'kanan',
  rng: () => number = Math.random
): AdvanceResult {
  const currentMatch = state.matches[state.matchIndex];
  if (!currentMatch) {
    throw new Error('Tidak ada duel aktif untuk diselesaikan.');
  }

  const winner = side === 'kiri' ? currentMatch.kiri : currentMatch.kanan;
  const loser = side === 'kiri' ? currentMatch.kanan : currentMatch.kiri;

  const updatedMatch: DuelMatch = {
    ...currentMatch,
    pemenangId: winner.id,
  };

  const updatedMatches = state.matches.map((match, idx) =>
    idx === state.matchIndex ? updatedMatch : match
  );

  const prevDefeated = state.defeatedMap[winner.id] ?? [];
  const nextDefeatedMap: Record<string, MenuItem[]> = {
    ...state.defeatedMap,
    [winner.id]: [...prevDefeated, loser],
  };

  const nextRoundWinners = [...state.roundWinners, winner];
  const nextCompleted = state.totalMatchesCompleted + 1;

  // Still more matches in this round
  if (state.matchIndex + 1 < updatedMatches.length) {
    return {
      status: 'ongoing',
      roundAdvanced: false,
      tournament: {
        ...state,
        matches: updatedMatches,
        matchIndex: state.matchIndex + 1,
        roundWinners: nextRoundWinners,
        defeatedMap: nextDefeatedMap,
        totalMatchesCompleted: nextCompleted,
      },
    };
  }

  // Current round finished
  const completedRound: RoundRecord = {
    roundNumber: state.roundNumber,
    matches: updatedMatches,
    byeItem: state.byeItem,
  };
  const nextHistory = [...state.history, completedRound];

  const advancing = state.byeItem
    ? [...nextRoundWinners, state.byeItem]
    : [...nextRoundWinners];

  if (advancing.length === 1) {
    const champion = advancing[0];
    return {
      status: 'finished',
      winner: champion,
      defeated: nextDefeatedMap[champion.id] ?? [],
      history: nextHistory,
    };
  }

  const nextRoundParticipants = fisherYatesShuffle(advancing, rng);
  const nextPairings = createRoundPairs(nextRoundParticipants);

  return {
    status: 'ongoing',
    roundAdvanced: true,
    tournament: {
      roundNumber: state.roundNumber + 1,
      participantCount: nextRoundParticipants.length,
      matches: nextPairings.matches,
      matchIndex: 0,
      byeItem: nextPairings.byeItem,
      roundWinners: [],
      history: nextHistory,
      defeatedMap: nextDefeatedMap,
      totalMatchesCompleted: nextCompleted,
      totalMatchesPlanned: state.totalMatchesPlanned,
    },
  };
}
