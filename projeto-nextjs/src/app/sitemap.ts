import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/db';
export const dynamic = 'force-dynamic';
const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const news = await prisma.post.findMany({ where: { type: 'NOTICIA', status: 'APPROVED' }, select: { id: true, updatedAt: true } });
  return [...['', '/noticias', '/tsedaca', '/brotos', '/lojinha', '/privacidade', '/termos'].map(p => ({ url: base + p })), ...news.map(n => ({ url: `${base}/noticias/${n.id}`, lastModified: n.updatedAt }))];
}
