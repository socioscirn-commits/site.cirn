import { notFound } from 'next/navigation';
import { prisma, brl } from '@/lib/db';
export const dynamic = 'force-dynamic';
export default async function Vendedor({ params }: { params: { slug: string } }) {
  const s = await prisma.seller.findUnique({ where: { slug: params.slug }, include: { products: { where: { status: 'APPROVED', available: true }, orderBy: { createdAt: 'desc' } } } });
  if (!s || s.status !== 'APPROVED') notFound();
  return (<section className="mx-auto max-w-[1000px] px-5 py-8"><h1 className="text-3xl">{s.name}</h1><p className="text-mute">{s.bio}</p>
    <a className="btn my-4" href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener">Falar no WhatsApp</a>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{s.products.map(p => <article key={p.id} className="card"><h3 className="text-lg">{p.title}</h3><p className="text-sm text-mute">{p.description}</p><p className="mt-2 font-semibold">{brl(p.priceCents)}</p></article>)}</div></section>);
}
