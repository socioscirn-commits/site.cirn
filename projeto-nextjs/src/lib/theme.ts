export const TITLE_FONTS = { cormorant: 'Cormorant Garamond', playfair: 'Playfair Display', lora: 'Lora' } as const;
export const BODY_FONTS = { inter: 'Inter', lato: 'Lato', montserrat: 'Montserrat' } as const;
export const PAGES = { home: 'Home', noticias: 'Notícias', tsedaca: 'Tsedacá', brotos: 'Brotos', lojinha: 'Lojinha' } as const;
export const SECTIONS = ['sinagoga', 'noticias', 'eventos', 'chaguim', 'parasha', 'brotos', 'lojinha'] as const;
export const SHADOWS = ['none', '0 2px 10px rgba(40,40,40,.06)', '0 6px 18px rgba(40,40,40,.14)', '0 14px 34px rgba(40,40,40,.22)'];
export type Look = { gold: string; slate: string; ink: string; sand: string; bg: string; fontTitle: keyof typeof TITLE_FONTS; fontBody: keyof typeof BODY_FONTS; base: number; radius: number; shadow: number };
export type Theme = { g: Look; pages: Partial<Record<keyof typeof PAGES, Partial<Look>>>; sections: { id: string; on: boolean }[]; hero: number; btn: 'pill' | 'round' | 'square'; motion: boolean };
export const DEFAULT: Theme = { g: { gold: '#D49A2A', slate: '#183153', ink: '#1F2421', sand: '#EEE8DA', bg: '#F6F2E9', fontTitle: 'cormorant', fontBody: 'inter', base: 15, radius: 12, shadow: 1 }, pages: {}, sections: SECTIONS.map(id => ({ id, on: true })), hero: 360, btn: 'pill', motion: true };
const hex = (v: unknown, d: string) => (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v : d);
const num = (v: unknown, min: number, max: number, d: number) => (typeof v === 'number' && isFinite(v) ? Math.min(max, Math.max(min, v)) : d);
const oneOf = <T extends string>(v: unknown, o: readonly T[], d: T): T => ((o as readonly string[]).includes(v as string) ? (v as T) : d);
/** Valida tudo contra listas fixas: nenhum texto livre chega ao CSS. */
export function sanitize(i: any): Theme {
  const d = DEFAULT;
  const lk = (x: any, b: Look): Look => ({ gold: hex(x?.gold, b.gold), slate: hex(x?.slate, b.slate), ink: hex(x?.ink, b.ink), sand: hex(x?.sand, b.sand), bg: hex(x?.bg, b.bg),
    fontTitle: oneOf(x?.fontTitle, Object.keys(TITLE_FONTS) as (keyof typeof TITLE_FONTS)[], b.fontTitle), fontBody: oneOf(x?.fontBody, Object.keys(BODY_FONTS) as (keyof typeof BODY_FONTS)[], b.fontBody),
    base: num(x?.base, 13, 19, b.base), radius: num(x?.radius, 0, 28, b.radius), shadow: Math.round(num(x?.shadow, 0, 3, b.shadow)) });
  const g = lk(i?.g, d.g); const pages: Theme['pages'] = {};
  for (const p of Object.keys(PAGES) as (keyof typeof PAGES)[]) { const x = i?.pages?.[p]; if (x && typeof x === 'object') pages[p] = Object.fromEntries(Object.entries(lk(x, g)).filter(([k]) => k in x)) as Partial<Look>; }
  const seen = new Set<string>(); const sections: { id: string; on: boolean }[] = [];
  for (const s of Array.isArray(i?.sections) ? i.sections : []) if ((SECTIONS as readonly string[]).includes(s?.id) && !seen.has(s.id)) { seen.add(s.id); sections.push({ id: s.id, on: s.on !== false }); }
  for (const id of SECTIONS) if (!seen.has(id)) sections.push({ id, on: true });
  return { g, pages, sections, hero: Math.round(num(i?.hero, 200, 560, d.hero)), btn: oneOf(i?.btn, ['pill', 'round', 'square'] as const, 'pill'), motion: i?.motion !== false };
}
export const vars = (l: Look, hero = 360, btn: Theme['btn'] = 'pill'): Record<string, string> => ({ '--gold': l.gold, '--slate': l.slate, '--ink': l.ink, '--sand': l.sand, '--bg': l.bg,
  '--font-serif': `var(--f-${l.fontTitle})`, '--font-sans': `var(--f-${l.fontBody})`, '--base': `${l.base}px`, '--radius': `${l.radius}px`, '--shadow': SHADOWS[l.shadow], '--hero': `${hero}px`, '--btn-radius': btn === 'pill' ? '999px' : btn === 'round' ? '8px' : '0px' });
const block = (v: Record<string, string>) => Object.entries(v).map(([k, x]) => `${k}:${x}`).join(';');
export function themeCss(t: Theme) {
  let css = `:root{${block(vars(t.g, t.hero, t.btn))}}`;
  for (const [p, o] of Object.entries(t.pages)) css += `body[data-page="${p}"]{${block(vars({ ...t.g, ...o }, t.hero, t.btn))}}`;
  return css;
}
