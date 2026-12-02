import { prisma } from '@/lib/db';
import { requireStaff, canPublish } from '@/lib/auth';
import { notFound } from 'next/navigation';
import { review } from '../actions';
export const dynamic = 'force-dynamic';
const Row = ({ kind, id, title, sub }: { kind: string; id: string; title: string; sub: string }) => (
  <form action={review} className="card grid gap-2"><input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={id} />
    <b>{title}</b><span className="text-xs text-mute">{sub}</span><input className="field" name="note" placeholder="Observação ao rejeitar ou solicitar alterações (opcional)" />
    <div className="flex gap-2"><button className="btn" name="act" value="approve">Aprovar</button><button className="btn" style={{ background: '#766F65' }} name="act" value="reject">Rejeitar</button></div></form>);
export default async function Aprov() {
  const u = await requireStaff(); if (!canPublish(u)) notFound();
  const [posts, sellers, products] = await Promise.all([prisma.post.findMany({ where: { status: 'PENDING' }, include: { author: true }, orderBy: { updatedAt: 'asc' } }), prisma.seller.findMany({ where: { status: 'PENDING' } }), prisma.product.findMany({ where: { status: 'PENDING' }, include: { seller: true } })]);
  return (<div><h1 className="mb-4 text-3xl">Publicações aguardando aprovação</h1><div className="grid gap-3">
    {posts.map(p => <Row key={p.id} kind="post" id={p.id} title={`${p.type}: ${p.title}`} sub={`Criado por ${p.author.name} · ${p.updatedAt.toLocaleString('pt-BR')}`} />)}
    {sellers.map(s => <Row key={s.id} kind="seller" id={s.id} title={`Vendedor: ${s.name}`} sub={`${s.email} · ${s.whatsapp}`} />)}
    {products.map(p => <Row key={p.id} kind="product" id={p.id} title={`Produto: ${p.title}`} sub={`Vendedor: ${p.seller.name}`} />)}
    {!posts.length && !sellers.length && !products.length && <p className="text-mute">Nada aguardando aprovação.</p>}</div></div>);
}
