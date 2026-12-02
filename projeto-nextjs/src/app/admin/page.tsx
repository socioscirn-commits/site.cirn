import { prisma } from '@/lib/db';
import { requireStaff } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export default async function Dash() {
  await requireStaff();
  const [posts, pend, news, ev, sellers, sellersPend, products, productsPend, camps, logs] = await Promise.all([
    prisma.post.count(), prisma.post.count({ where: { status: 'PENDING' } }), prisma.post.count({ where: { type: 'NOTICIA', status: 'APPROVED' } }), prisma.post.count({ where: { type: 'EVENTO', status: 'APPROVED' } }),
    prisma.seller.count(), prisma.seller.count({ where: { status: 'PENDING' } }), prisma.product.count(), prisma.product.count({ where: { status: 'PENDING' } }), prisma.campaign.count({ where: { active: true } }),
    prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 8 })]);
  const K: [string, number][] = [['Publicações', posts], ['Aguardando aprovação', pend + sellersPend + productsPend], ['Notícias publicadas', news], ['Eventos publicados', ev], ['Vendedores', sellers], ['Produtos', products], ['Campanhas de Tsedacá', camps]];
  return (<div><h1 className="mb-4 text-3xl">Dashboard</h1><div className="grid gap-3 sm:grid-cols-3">{K.map(([l, n]) => <div key={l} className="card"><div className="font-serif text-3xl text-gold">{n}</div><div className="text-xs text-mute">{l}</div></div>)}</div>
    <h2 className="mb-2 mt-6 text-xl">Atividades recentes</h2><ul className="text-sm text-mute">{logs.map(l => <li key={l.id}>{l.createdAt.toLocaleString('pt-BR')} · {l.action} · {l.entity}</li>)}</ul></div>);
}
