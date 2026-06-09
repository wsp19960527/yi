import starProfilesData from './generated/star-profiles-synthesized.json';
import palaceProfilesData from './generated/palace-profiles-synthesized.json';
import { normalizePalaceNameKey } from './palace-meanings';
import { isCatalogStar } from './star-catalog';
import type {
  PalaceKey,
  SynthesizedPalaceProfile,
  SynthesizedStarProfile,
} from './profile-types';

const starProfiles = starProfilesData as SynthesizedStarProfile[];
const palaceProfiles = palaceProfilesData as SynthesizedPalaceProfile[];

const starMap = new Map(starProfiles.map((p) => [p.star, p]));
const palaceMap = new Map(palaceProfiles.map((p) => [p.palace, p]));

export interface StarProfileView {
  star: string;
  summary: string;
  nature: string[];
  traits: string[];
  /** 当前宫位应用（若有） */
  palaceApplication?: { palace: string; text: string; book: string };
  /** 其它典籍摘录 */
  citations: Array<{ text: string; book: string }>;
  bookCount: number;
}

export interface PalaceProfileView {
  palace: string;
  displayName: string;
  theme: string[];
  matters: string[];
  applications: Array<{ text: string; books: string[] }>;
  bookCount: number;
}

export function getSynthesizedStarProfile(star: string): SynthesizedStarProfile | undefined {
  if (!isCatalogStar(star)) return undefined;
  return starMap.get(star);
}

export function getSynthesizedPalaceProfile(palaceName: string): SynthesizedPalaceProfile | undefined {
  const key = normalizePalaceNameKey(palaceName) as PalaceKey;
  return palaceMap.get(key);
}

/** 面向 UI 的星情视图（含当前宫位应用） */
export function buildStarProfileView(star: string, palaceName?: string): StarProfileView | null {
  const profile = getSynthesizedStarProfile(star);
  if (!profile) return null;

  const palaceKey = palaceName ? (normalizePalaceNameKey(palaceName) as PalaceKey) : undefined;
  let palaceApplication: StarProfileView['palaceApplication'];

  if (palaceKey) {
    const block = profile.palaceApplications.find((p) => p.palace === palaceKey);
    const first = block?.texts[0];
    if (first) {
      palaceApplication = {
        palace: palaceKey === '命宫' ? '命宫' : `${palaceKey}宫`,
        text: first.text,
        book: first.book,
      };
    }
  }

  const citations: StarProfileView['citations'] = [];
  for (const block of profile.palaceApplications) {
    for (const t of block.texts.slice(0, 2)) {
      citations.push({ text: `${block.palace === '命宫' ? '命宫' : `${block.palace}宫`}：${t.text}`, book: t.book });
    }
  }

  return {
    star,
    summary: profile.summary,
    nature: profile.nature,
    traits: profile.traits,
    palaceApplication,
    citations: citations.slice(0, 6),
    bookCount: profile.bookCount,
  };
}

export function buildPalaceProfileView(palaceName: string): PalaceProfileView | null {
  const profile = getSynthesizedPalaceProfile(palaceName);
  if (!profile) return null;
  return {
    palace: profile.palace,
    displayName: profile.displayName,
    theme: profile.theme,
    matters: profile.matters,
    applications: profile.applications.slice(0, 5),
    bookCount: profile.bookCount,
  };
}

export function formatStarProfileForTooltip(view: StarProfileView): { title: string; text: string; source?: string } {
  const lines: string[] = [];
  if (view.nature.length) lines.push(`星性：${view.nature.join('；')}`);
  if (view.traits.length) lines.push(`特质：${view.traits.slice(0, 5).join('、')}`);
  if (view.palaceApplication) {
    lines.push(
      `入${view.palaceApplication.palace}：${view.palaceApplication.text}（《${view.palaceApplication.book}》）`
    );
  } else if (view.citations[0]) {
    lines.push(`${view.citations[0].text}（《${view.citations[0].book}》）`);
  } else {
    lines.push(view.summary);
  }
  if (view.bookCount > 1) lines.push(`融汇 ${view.bookCount} 本书`);

  const source =
    view.palaceApplication?.book ??
    view.citations[0]?.book ??
    (view.bookCount > 0 ? `${view.bookCount} 本书` : undefined);

  return {
    title: view.star,
    text: lines.join('\n'),
    source,
  };
}

export function formatPalaceProfileForTooltip(view: PalaceProfileView): { title: string; text: string; source?: string } {
  const lines: string[] = [];
  if (view.theme.length) lines.push(view.theme[0]!);
  if (view.matters.length) lines.push(`关注：${view.matters.slice(0, 6).join('、')}`);
  if (view.applications[0]) {
    lines.push(view.applications[0].text);
  }
  if (view.bookCount > 0) lines.push(`参考 ${view.bookCount} 本书`);

  return {
    title: view.displayName,
    text: lines.join('\n'),
    source: view.applications[0]?.books[0],
  };
}

export function listSynthesizedStarNames(): import('./star-catalog').InterpretationStar[] {
  return starProfiles
    .filter((p) => p.bookCount > 0)
    .map((p) => p.star)
    .filter((s): s is import('./star-catalog').InterpretationStar => isCatalogStar(s));
}
