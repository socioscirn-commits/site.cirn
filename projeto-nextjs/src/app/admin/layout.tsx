import Link from 'next/link';
import { currentUser, canPublish } from '@/lib/auth';
import { logout } from './actions';
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const u = await currentUser(); if (!u || u.role === 'SELLER') return <>{children}</>;
  const items: [string, string][] = [['/admin', 'Dashboard'], ['/admin/publicacoes', 'Publicações'], ['/admin/acessos', 'Acessos'], ...(canPublish(u) ? [['/admin/aprovacoes', 'Aprovações'] as [string, string]] : []), ...(u.role === 'ADMIN' ? [['/admin/usuarios', 'Usuários'] as [string, string], ['/admin/personalizar', 'Personalizar site'] as [string, string]] : [])];
  return (<div className="mx-auto grid max-w-[1240px] gap-6 px-5 py-6 md:grid-cols-[200px_1fr]">
    <aside className="card h-fit"><p className="mb-3 text-xs text-mute">{u.name} · {u.role}</p>
      <ul className="grid gap-2 text-sm font-semibold">{items.map(([h, l]) => <li key={h}><Link href={h} className="hover:text-gold">{l}</Link></li>)}</ul>
      <form action={logout} className="mt-4"><button className="btn">Sair</button></form></aside><div>{children}</div></div>);
}
