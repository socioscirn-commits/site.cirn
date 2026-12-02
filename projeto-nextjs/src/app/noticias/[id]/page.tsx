import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
export const dynamic = 'force-dynamic';
export default async function Noticia({ params }: { params: { id: string } }) {
  const p = await prisma.post.findUnique({ where: { id: params.id }, include: { author: true } });
  if (!p || p.type !== 'NOTICIA' || p.status !== 'APPROVED') notFound();
  return (<article className="mx-auto max-w-[720px] px-5 py-8"><h1 className="text-3xl">{p.title}</h1>{p.summary && <p className="text-mute">{p.summary}</p>}
    <p className="my-3 text-xs text-mute">{p.publishedAt?.toLocaleDateString('pt-BR')} · {p.author.name}</p>{p.body.split(/\n{2,}/).map((t, i) => <p key={i} className="mb-4">{t}</p>)}</article>);
}
