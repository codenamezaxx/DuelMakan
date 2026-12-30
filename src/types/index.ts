export type BudgetTag = 'hemat' | 'menengah' | 'bebas';
export type TipeTag = 'kuah' | 'kering';
export type AksesTag = 'jalan' | 'motor' | 'online';

export type MenuItem = {
  id: string;
  nama: string;
  budget: BudgetTag;
  tipe: TipeTag;
  akses: AksesTag;
  catatan?: string;
  mapsUrl?: string;
  imageUrl?: string;
  terakhirDipilih?: string;
};

export type AiPickItem = {
  id: string;
  nama: string;
  alasan: string;
};

export type AiNewIdea = {
  nama: string;
  budget: BudgetTag;
  tipe: TipeTag;
  akses: AksesTag;
  catatan: string;
  alasan: string;
};

export type AiRecommendationResponse = {
  ringkasan: string;
  pilihanDariDaftar: AiPickItem[];
  ideBaru?: AiNewIdea;
};

export type DuelMatch = {
  kiri: MenuItem;
  kanan: MenuItem;
  pemenangId?: string;
};

export type FilterState = {
  budget: 'semua' | 'hemat' | 'menengah';
  tipe: 'semua' | TipeTag;
  akses: 'semua' | AksesTag;
  antiBosan: boolean;
};

export type RoundRecord = {
  roundNumber: number;
  matches: DuelMatch[];
  byeItem?: MenuItem;
};

export type ViewScreen = 'setup' | 'arena' | 'winner';

export type ThemeMode = 'light' | 'dark';

export type WinnerReason = 'duel' | 'single' | 'after-skip';

export type TournamentState = {
  roundNumber: number;
  participantCount: number;
  matches: DuelMatch[];
  matchIndex: number;
  byeItem?: MenuItem;
  roundWinners: MenuItem[];
  history: RoundRecord[];
  defeatedMap: Record<string, MenuItem[]>;
  totalMatchesCompleted: number;
  totalMatchesPlanned: number;
};

export type WinnerState = {
  winner: MenuItem;
  defeated: MenuItem[];
  reason: WinnerReason;
  skippedName?: string;
  recorded: boolean;
};

export type ToastMessage = {
  id: number;
  text: string;
  tone: 'success' | 'info' | 'error';
};
