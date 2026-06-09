/**
 * 融汇多本书的星情 / 宫位知识
 * 运行: pnpm --filter @ziweidoushu/interpretation synthesize:profiles
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { INTERPRETATION_STARS } from '../src/knowledge/star-catalog.ts';
import { PALACE_MEANINGS, normalizePalaceNameKey } from '../src/knowledge/palace-meanings.ts';
import {
  PALACE_KEYS,
  type BookPalaceProfile,
  type BookStarProfile,
  type PalaceKey,
  type SynthesizedPalaceProfile,
  type SynthesizedStarProfile,
} from '../src/knowledge/profile-types.ts';

const __dirname = dirname(fileURLToPath(import.meta.url));
const GEN_DIR = resolve(__dirname, '../src/knowledge/generated');

function dedupeStrings(items: string[], max = 12): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const key = item.replace(/\s+/g, '').slice(0, 40);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
    if (out.length >= max) break;
  }
  return out;
}

function isQualityLine(text: string): boolean {
  if (text.length > 72) return false;
  if (/成龙|奥巴马|普京|刘德华|考证|乞丐|刀疤/.test(text)) return false;
  if (/^\d+[、.]/.test(text)) return false;
  return true;
}

function synthesizeStars(profiles: BookStarProfile[]): SynthesizedStarProfile[] {
  const byStar = new Map<string, BookStarProfile[]>();
  for (const p of profiles) {
    const list = byStar.get(p.star) ?? [];
    list.push(p);
    byStar.set(p.star, list);
  }

  const result: SynthesizedStarProfile[] = [];

  for (const star of INTERPRETATION_STARS) {
    const entries = byStar.get(star) ?? [];
    const books = [...new Set(entries.map((e) => e.book))];

    const nature = dedupeStrings(
      entries.map((e) => e.nature).filter((n): n is string => !!n && isQualityLine(n)),
      6
    );
    const traits = dedupeStrings(
      entries.flatMap((e) => e.traits).filter(isQualityLine),
      10
    );

    const palaceMap = new Map<PalaceKey, Map<string, Set<string>>>();
    for (const entry of entries) {
      for (const [palace, text] of Object.entries(entry.palaceApplications) as [
        PalaceKey,
        string,
      ][]) {
        if (!text) continue;
        if (!palaceMap.has(palace)) palaceMap.set(palace, new Map());
        const textMap = palaceMap.get(palace)!;
        if (!textMap.has(text)) textMap.set(text, new Set());
        textMap.get(text)!.add(entry.book);
      }
    }

    const palaceApplications = PALACE_KEYS.map((palace) => {
      const textMap = palaceMap.get(palace);
      if (!textMap) return null;
      const texts = [...textMap.entries()].map(([text, bookSet]) => ({
        text,
        book: [...bookSet][0]!,
      }));
      if (!texts.length) return null;
      return { palace, texts };
    }).filter((x): x is NonNullable<typeof x> => x !== null);

    const summaryParts: string[] = [];
    if (nature.length) summaryParts.push(`星性：${nature.slice(0, 2).join('；')}`);
    if (traits.length) summaryParts.push(`特质：${traits.slice(0, 4).join('、')}`);
    if (palaceApplications.length) {
      summaryParts.push(`十二宫应用来自 ${books.length} 本书`);
    }
    const summary =
      summaryParts.join('。') ||
      (entries[0]?.passages[0]?.slice(0, 80) ?? `${star}：典籍语料待补充`);

    result.push({
      star,
      summary,
      nature,
      traits,
      palaceApplications,
      bookCount: books.length,
      sources: entries.map((e) => ({ book: e.book, sectionTitle: e.sectionTitle })).slice(0, 20),
    });
  }

  return result;
}

function synthesizePalaces(profiles: BookPalaceProfile[]): SynthesizedPalaceProfile[] {
  const byPalace = new Map<PalaceKey, BookPalaceProfile[]>();
  for (const p of profiles) {
    const list = byPalace.get(p.palace) ?? [];
    list.push(p);
    byPalace.set(p.palace, list);
  }

  return PALACE_KEYS.map((palace) => {
    const entries = byPalace.get(palace) ?? [];
    const books = [...new Set(entries.map((e) => e.book))];
    const base = PALACE_MEANINGS.find((m) => m.name === palace);

    const theme = dedupeStrings(
      [
        ...(base ? [base.theme] : []),
        ...entries.map((e) => e.theme).filter((t): t is string => !!t),
        ...entries.flatMap((e) => e.passages).slice(0, 3),
      ],
      5
    );

    const matters = dedupeStrings(
      [...(base?.matters ?? []), ...entries.flatMap((e) => e.matters)],
      10
    );

    const appMap = new Map<string, Set<string>>();
    for (const entry of entries) {
      for (const passage of entry.passages) {
        if (passage.length < 8) continue;
        if (!appMap.has(passage)) appMap.set(passage, new Set());
        appMap.get(passage)!.add(entry.book);
      }
    }

    const applications = [...appMap.entries()]
      .slice(0, 8)
      .map(([text, bookSet]) => ({ text, books: [...bookSet] }));

    return {
      palace,
      displayName: palace === '命宫' ? '命宫' : `${palace}宫`,
      theme,
      matters,
      applications,
      bookCount: books.length,
    };
  });
}

function main() {
  const starRaw = readFileSync(join(GEN_DIR, 'star-profiles-by-book.json'), 'utf-8');
  const palaceRaw = readFileSync(join(GEN_DIR, 'palace-profiles-by-book.json'), 'utf-8');
  const starProfiles = JSON.parse(starRaw) as BookStarProfile[];
  const palaceProfiles = JSON.parse(palaceRaw) as BookPalaceProfile[];

  const stars = synthesizeStars(starProfiles);
  const palaces = synthesizePalaces(palaceProfiles);

  writeFileSync(join(GEN_DIR, 'star-profiles-synthesized.json'), JSON.stringify(stars, null, 2));
  writeFileSync(
    join(GEN_DIR, 'palace-profiles-synthesized.json'),
    JSON.stringify(palaces, null, 2)
  );

  const covered = stars.filter((s) => s.bookCount > 0).length;
  console.log(`Synthesized stars: ${covered}/${INTERPRETATION_STARS.length}`);
  console.log(
    `Synthesized palaces: ${palaces.filter((p) => p.bookCount > 0 || p.theme.length).length}/12`
  );
}

main();
