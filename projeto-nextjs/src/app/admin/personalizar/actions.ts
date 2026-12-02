'use server';
import { Prisma } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/db';
import { requireStaff, audit } from '@/lib/auth';
import { sanitize } from '@/lib/theme';
async function admin() { const u = await requireStaff(); if (u.role !== 'ADMIN') throw new Error('Sem permissão'); return u; }
const save = (data: { published?: Prisma.InputJsonValue; draft?: Prisma.InputJsonValue | typeof Prisma.DbNull }) => prisma.siteConfig.upsert({ where: { id: 'site' }, create: { id: 'site', ...data as object }, update: data });
export async function saveTheme(intent: 'draft' | 'publish' | 'discard', json: string) {
  const u = await admin();
  if (intent === 'discard') { await save({ draft: Prisma.DbNull }); await audit(u.id, 'theme.discard', 'SiteConfig', 'site'); return 'Alterações descartadas.'; }
  let raw: unknown; try { raw = JSON.parse(json); } catch { return 'Dados inválidos.'; }
  const cfg = sanitize(raw) as unknown as Prisma.InputJsonValue;
  if (intent === 'draft') { await save({ draft: cfg }); await audit(u.id, 'theme.draft', 'SiteConfig', 'site'); return 'Rascunho salvo. O site público não mudou.'; }
  await save({ published: cfg, draft: Prisma.DbNull }); await prisma.siteConfigVersion.create({ data: { config: cfg, authorId: u.id } });
  await audit(u.id, 'theme.publish', 'SiteConfig', 'site'); revalidatePath('/', 'layout'); return 'Publicado no site.';
}
export async function restoreTheme(id: string) {
  const u = await admin(); const v = await prisma.siteConfigVersion.findUnique({ where: { id } }); if (!v) return '';
  await save({ draft: v.config as Prisma.InputJsonValue }); await audit(u.id, 'theme.restore', 'SiteConfig', id); return JSON.stringify(sanitize(v.config));
}
