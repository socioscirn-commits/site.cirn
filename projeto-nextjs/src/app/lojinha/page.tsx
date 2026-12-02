import Link from 'next/link';
import { prisma, brl } from '@/lib/db';
export const dynamic = 'force-dynamic';
export default async function Lojinha({ searchParams }: { searchParams: { q?: string; categoria?: string } }) {
  const { q, categoria } = searchParams;
  const [products, cats] = await Promise.all([
    prisma.product.findMany({
      where: { status: 'APPROVED', available: true, stock: { gt: 0 }, seller: { status: 'APPROVED' },
        ...(categoria ? { category: categoria } : {}),
        ...(q ? { OR: [{ title: { contains: q, mode: 'insensitive' } }, { description: { contains: q, mode: 'insensitive' } }] } : {}) },
      include: { seller: true }, orderBy: { createdAt: 'desc' }, take: 60 }),
    prisma.product.findMany({ where: { status: 'APPROVED' }, select: { category: true }, distinct: ['category'] }),
  ]);
  return (<section className="mx-auto max-w-[1000px] px-5 py-8">
    <h1 className="text-3xl">Compre e ajude nossos chaverim e chaverot</h1>
    <p className="text-mute">Produtos e serviços de membros da comunidade. A negociação é feita direto com o vendedor.</p>
    <form className="my-5 grid gap-2 sm:grid-cols-[1fr_200px_auto]" role="search">
      <input className="field" name="q" defaultValue={q} placeholder="Buscar produtos" aria-label="Buscar produtos" />
      <select className="field" name="categoria" defaultValue={categoria ?? ''} aria-label="Categoria"><option value="">Todas as categorias</option>{cats.map(c => <option key={c.category}>{c.category}</option>)}</select>
      <button className="btn">Filtrar</button></form>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {products.map(p => (<article key={p.id} className="card"><h3 className="text-lg">{p.title}</h3>
        <p className="text-sm text-mute">{p.description}</p><p className="mt-2 font-semibold">{brl(p.priceCents)}</p>
        <p className="text-xs text-mute">Vendedor: <Link className="underline" href={`/lojinha/${p.seller.slug}`}>{p.seller.name}</Link></p>
        <a className="btn mt-3" href={`https://wa.me/${p.seller.whatsapp}?text=${encodeURIComponent(`Olá! Tenho interesse em: ${p.title}`)}`} target="_blank" rel="noopener">Falar no WhatsApp</a></article>))}
      {!products.length && <p className="text-mute">Nenhum produto encontrado.</p>}</div>
    <p className="mt-8 text-sm">É membro da comunidade? <Link className="underline" href="/lojinha/cadastro">Cadastre sua lojinha</Link> (sujeito à aprovação).</p></section>);
}
