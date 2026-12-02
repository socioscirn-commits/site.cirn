import { prisma } from './db';
import { DEFAULT, sanitize, type Theme } from './theme';
export async function getTheme(kind: 'published' | 'draft' = 'published'): Promise<Theme> {
  try { const c = await prisma.siteConfig.findUnique({ where: { id: 'site' } }); const raw = kind === 'draft' ? c?.draft ?? c?.published : c?.published; return raw ? sanitize(raw) : DEFAULT; } catch { return DEFAULT; }
}
