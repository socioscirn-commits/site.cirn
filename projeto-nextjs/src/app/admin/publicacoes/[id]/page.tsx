import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireStaff, canPublish, canEdit } from '@/lib/auth';
import { PT, PT_LABEL } from '@/lib/perm';
import { savePost, restoreVersion } from '../../actions';
export const dynamic = 'force-dynamic';
export default async function Edit({ params, searchParams }: { params: { id: string }; searchParams: { erro?: string } }) {
  const u = await requireStaff(); const isNew = params.id === 'nova';
  const post = isNew ? null : await prisma.post.findUnique({ where: { id: params.id }, include: { versions: { orderBy: { createdAt: 'desc' }, take: 10 } } });
  if (!isNew && (!post || !(post.authorId === u.id || canPublish(u)))) notFound();
  const types = PT.filter(t => canEdit(u, t.toLowerCase()));
  return (<div><h1 className="mb-4 text-3xl">{isNew ? 'Nova publicação' : 'Editar publicação'}</h1>
    {!types.length ? <p className="text-mute">Você ainda não tem permissão para nenhuma área. Peça ao administrador.</p> :
    <form action={savePost} className="card grid gap-3"><input type="hidden" name="id" value={post?.id ?? ''} />
      <select className="field" name="type" defaultValue={post?.type} aria-label="Área">{types.map(t => <option key={t} value={t}>{PT_LABEL[t]}</option>)}</select>
      <input className="field" name="title" defaultValue={post?.title} placeholder="Título" required minLength={3} />
      <input className="field" name="summary" defaultValue={post?.summary ?? ''} placeholder="Subtítulo (opcional)" />
      <textarea className="field" name="body" rows={12} defaultValue={post?.body} placeholder="Texto. Separe os parágrafos com uma linha em branco." required />
      {searchParams.erro && <p role="alert" className="text-sm text-red-700">Verifique os campos.</p>}
      <div className="flex flex-wrap gap-2"><button className="btn" name="intent" value="draft">Salvar rascunho</button><button className="btn" name="intent" value="submit">Enviar para aprovação</button>
        {canPublish(u) && <button className="btn" name="intent" value="publish">Publicar</button>}<Link href="/admin/publicacoes" className="btn" style={{ background: '#766F65' }}>Cancelar</Link></div></form>}
    {post && post.versions.length > 0 && <div className="mt-6"><h2 className="mb-2 text-xl">Histórico de versões</h2><ul className="grid gap-2 text-sm">{post.versions.map(v => <li key={v.id} className="flex items-center justify-between gap-3"><span>{v.createdAt.toLocaleString('pt-BR')} · {v.title}</span>
      <form action={restoreVersion}><input type="hidden" name="id" value={v.id} /><button className="btn">Restaurar</button></form></li>)}</ul></div>}</div>);
}
