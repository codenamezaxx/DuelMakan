import { NextRequest, NextResponse } from 'next/server';
import { getGeminiClient } from '@/src/lib/gemini';
import type { AksesTag, BudgetTag, FilterState, MenuItem, TipeTag } from '@/src/types';

export const runtime = 'nodejs';

type RecommendRequestBody = {
  mood?: unknown;
  menus?: unknown;
  filters?: unknown;
};

const VALID_BUDGETS = new Set<BudgetTag>(['hemat', 'menengah', 'bebas']);
const VALID_TIPES = new Set<TipeTag>(['kuah', 'kering']);
const VALID_AKSES = new Set<AksesTag>(['jalan', 'motor', 'online']);

function sanitizeMenus(raw: unknown): MenuItem[] {
  if (!Array.isArray(raw)) return [];
  const result: MenuItem[] = [];
  for (const item of raw.slice(0, 60)) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    if (typeof obj.id !== 'string' || typeof obj.nama !== 'string') continue;
    const nama = obj.nama.trim().slice(0, 80);
    if (!nama) continue;
    result.push({
      id: obj.id.trim().slice(0, 80),
      nama,
      budget: VALID_BUDGETS.has(obj.budget as BudgetTag) ? (obj.budget as BudgetTag) : 'hemat',
      tipe: VALID_TIPES.has(obj.tipe as TipeTag) ? (obj.tipe as TipeTag) : 'kering',
      akses: VALID_AKSES.has(obj.akses as AksesTag) ? (obj.akses as AksesTag) : 'jalan',
      catatan: typeof obj.catatan === 'string' ? obj.catatan.trim().slice(0, 120) : undefined,
      terakhirDipilih:
        typeof obj.terakhirDipilih === 'string' ? obj.terakhirDipilih.slice(0, 40) : undefined,
    });
  }
  return result;
}

function sanitizeFilters(raw: unknown): FilterState {
  if (!raw || typeof raw !== 'object') {
    return { budget: 'semua', tipe: 'semua', akses: 'semua', antiBosan: true };
  }
  const obj = raw as Record<string, unknown>;
  return {
    budget:
      obj.budget === 'hemat' || obj.budget === 'menengah' || obj.budget === 'semua'
        ? obj.budget
        : 'semua',
    tipe: obj.tipe === 'kuah' || obj.tipe === 'kering' || obj.tipe === 'semua' ? obj.tipe : 'semua',
    akses:
      obj.akses === 'jalan' ||
      obj.akses === 'motor' ||
      obj.akses === 'online' ||
      obj.akses === 'semua'
        ? obj.akses
        : 'semua',
    antiBosan: typeof obj.antiBosan === 'boolean' ? obj.antiBosan : true,
  };
}

export async function POST(req: NextRequest) {
  let body: RecommendRequestBody;
  try {
    body = (await req.json()) as RecommendRequestBody;
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }

  const mood = typeof body.mood === 'string' ? body.mood.trim().slice(0, 300) : '';
  const menus = sanitizeMenus(body.menus);
  const filters = sanitizeFilters(body.filters);

  if (!mood) {
    return NextResponse.json(
      { error: 'Ceritakan dulu suasana hati atau selera makanmu hari ini.' },
      { status: 400 }
    );
  }

  try {
    const ai = getGeminiClient();

    const menuListSummary = menus
      .map(
        (m) =>
          `- id="${m.id}" | ${m.nama} (${m.budget}, ${m.tipe}, ${m.akses})${
            m.catatan ? ` — ${m.catatan}` : ''
          }`
      )
      .join('\n');

    const prompt = [
      `Suasana / permintaan pengguna: "${mood}"`,
      `Filter aktif saat ini: budget=${filters.budget}, tipe=${filters.tipe}, akses=${filters.akses}, antiBosan=${filters.antiBosan}.`,
      menus.length > 0
        ? `Daftar menu tersimpan milik pengguna:\n${menuListSummary}`
        : 'Daftar menu pengguna masih kosong.',
      'Berikan rekomendasi makanan yang paling menggugah selera dan relevan dalam Bahasa Indonesia yang santai.',
      'Pilih maksimal 2 menu paling cocok dari daftar pengguna (gunakan PERSIS id dan nama dari daftar di atas), lalu berikan 1 ideBaru menu makanan Indonesia yang belum ada di daftar tersebut.',
    ].join('\n\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction:
        'Kamu adalah teman kuliner Indonesia yang santai, segar, dan praktis di aplikasi DuelMakan. Berikan rekomendasi singkat, menggugah selera, dan jujur sesuai mood, cuaca, atau budget pengguna. Jangan membuat-buat id menu yang tidak ada di daftar pengguna. Untuk ideBaru, pastikan catatan maksimal 70 karakter.',
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            ringkasan: {
              type: 'string',
              description: 'Kalimat pembuka santai 1-2 kalimat yang merespons mood pengguna.',
            },
            pilihanDariDaftar: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string', description: 'ID persis dari daftar menu pengguna.' },
                  nama: { type: 'string', description: 'Nama menu persis dari daftar pengguna.' },
                  alasan: { type: 'string', description: 'Alasan singkat kenapa menu ini cocok.' },
                },
                required: ['id', 'nama', 'alasan'],
              },
            },
            ideBaru: {
              type: 'object',
              properties: {
                nama: { type: 'string', description: 'Nama menu Indonesia baru yang segar dan menarik.' },
                budget: { type: 'string', enum: ['hemat', 'menengah', 'bebas'] },
                tipe: { type: 'string', enum: ['kuah', 'kering'] },
                akses: { type: 'string', enum: ['jalan', 'motor', 'online'] },
                catatan: { type: 'string', description: 'Deskripsi singkat menggugah selera maks 70 karakter.' },
                alasan: { type: 'string', description: 'Kenapa ide baru ini cocok dicoba sekarang.' },
              },
              required: ['nama', 'budget', 'tipe', 'akses', 'catatan', 'alasan'],
            },
          },
          required: ['ringkasan', 'pilihanDariDaftar', 'ideBaru'],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      return NextResponse.json(
        { error: 'Respons rekomendasi kosong. Silakan coba lagi.' },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawText) as {
      ringkasan?: string;
      pilihanDariDaftar?: Array<{ id: string; nama: string; alasan: string }>;
      ideBaru?: {
        nama: string;
        budget: BudgetTag;
        tipe: TipeTag;
        akses: AksesTag;
        catatan: string;
        alasan: string;
      };
    };

    const allowedIds = new Map(menus.map((m) => [m.id, m]));
    const filteredPicks = (parsed.pilihanDariDaftar ?? [])
      .filter((pick) => allowedIds.has(pick.id))
      .slice(0, 2)
      .map((pick) => ({
        id: pick.id,
        nama: allowedIds.get(pick.id)?.nama ?? pick.nama,
        alasan: String(pick.alasan || '').trim(),
      }));

    const validIdea =
      parsed.ideBaru && typeof parsed.ideBaru.nama === 'string' && parsed.ideBaru.nama.trim()
        ? {
            nama: parsed.ideBaru.nama.trim().slice(0, 80),
            budget: VALID_BUDGETS.has(parsed.ideBaru.budget) ? parsed.ideBaru.budget : 'hemat',
            tipe: VALID_TIPES.has(parsed.ideBaru.tipe) ? parsed.ideBaru.tipe : 'kering',
            akses: VALID_AKSES.has(parsed.ideBaru.akses) ? parsed.ideBaru.akses : 'online',
            catatan: String(parsed.ideBaru.catatan || '').trim().slice(0, 80),
            alasan: String(parsed.ideBaru.alasan || '').trim(),
          }
        : undefined;

    return NextResponse.json({
      ringkasan: String(parsed.ringkasan || 'Ini beberapa pilihan segar buat kamu hari ini.').trim(),
      pilihanDariDaftar: filteredPicks,
      ideBaru: validIdea,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : '';
    const status = (err as { status?: number })?.status;

    if (message === 'GEMINI_API_KEY_MISSING' || status === 400 || status === 403) {
      return NextResponse.json(
        {
          error:
            'Layanan rekomendasi AI belum siap. Pastikan API key Gemini sudah diatur di panel Settings > Secrets.',
        },
        { status: 503 }
      );
    }

    if (status === 429) {
      return NextResponse.json(
        { error: 'Kuota rekomendasi AI sedang penuh. Coba lagi sebentar ya.' },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: 'Gagal menghubungi asisten AI saat ini. Coba beberapa saat lagi.' },
      { status: 502 }
    );
  }
}
