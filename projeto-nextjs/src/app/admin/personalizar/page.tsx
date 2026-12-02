import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireStaff } from '@/lib/auth';
import { getTheme } from '@/lib/theme-server';
import Editor from './editor';
export const dynamic = 'force-dynamic';
export default async function Page() {
  const u = await requireStaff(); if (u.role !== 'ADMIN') notFound();
  const [draft, published, versions] = await Promise.all([getTheme('draft'), getTheme('published'), prisma.siteConfigVersion.findMany({ orderBy: { createdAt: 'desc' }, take: 10 })]);
  return (<div><h1 className="mb-3 text-3xl">Personalizar site</h1><Editor initial={draft} published={published} versions={versions.map(v => ({ id: v.id, at: v.createdAt.toLocaleString('pt-BR') }))} /></div>);
}
