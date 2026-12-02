import Link from 'next/link';
import { prisma } from '@/lib/db';
import { requireStaff, canPublish } from '@/lib/auth';
import { PT_LABEL } from '@/lib/perm';
export const dynamic = 'force-dynamic';
const ST = { DRAFT: 'Rascunho', PENDING: 'Aguardando aprovação', APPROVED: 'Publicado', REJECTED: 'Rejeitado', PAUSED: 'Pausado' };
export default async function List() {
  const u = await requireStaff();
  const posts = await prisma.post.findMany({ where: canPublish(u) ? {} : { authorId: u.id }, include: { author: true }, orderBy: { updatedAt: 'desc' }, take: 100 });
  return (<div><div className="mb-4 flex items-center justify-between"><h1 className="text-3xl">Publicações</h1><Link href="/admin/publicacoes/nova" className="btn">Nova publicação</Link></div>
    <div className="grid gap-2">{posts.map(p => <Link key={p.id} href={`/admin/publicacoes/${p.id}`} className="card"><b>{p.title}</b><div className="text-xs text-mute">{PT_LABEL[p.type]} · {ST[p.status]} · {p.author.name}{p.reviewNote ? ` · Observação: ${p.reviewNote}` : ''}</div></Link>)}
      {!posts.length && <p className="text-mute">Nenhuma publicação ainda.</p>}</div></div>);
}
