import Link from 'next/link';
import { prisma } from '@/lib/db';
export const dynamic = 'force-dynamic';
export default async function Noticias() {
  const posts = await prisma.post.findMany({ where: { type: 'NOTICIA', status: 'APPROVED' }, orderBy: { publishedAt: 'desc' }, take: 50 });
  return (<section className="mx-auto max-w-[1000px] px-5 py-8"><h1 className="text-3xl">Notícias</h1><div className="mt-5 grid gap-4 sm:grid-cols-2">
    {posts.map(p => <Link key={p.id} href={`/noticias/${p.id}`} className="card"><h3 className="text-xl">{p.title}</h3>{p.summary && <p className="text-sm text-mute">{p.summary}</p>}<p className="text-xs text-mute">{p.publishedAt?.toLocaleDateString('pt-BR')}</p></Link>)}
    {!posts.length && <p className="text-mute">Nenhuma notícia publicada.</p>}</div></section>);
}
