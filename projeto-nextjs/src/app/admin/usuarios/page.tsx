import { prisma } from '@/lib/db';
import { requireStaff } from '@/lib/auth';
import { notFound } from 'next/navigation';
import { PT, PT_LABEL } from '@/lib/perm';
import { createUser } from '../actions';
import { maskPhone } from '@/lib/util';
export const dynamic = 'force-dynamic';
export default async function Users({ searchParams }: { searchParams: { erro?: string } }) {
  const u = await requireStaff(); if (u.role !== 'ADMIN') notFound();
  const users = await prisma.user.findMany({ where: { role: { not: 'SELLER' } }, orderBy: { createdAt: 'asc' } });
  return (<div><h1 className="mb-4 text-3xl">Usuários e permissões</h1>
    <form action={createUser} className="card mb-6 grid max-w-xl gap-3"><h2 className="text-xl">Cadastrar usuário</h2>
      <input className="field" name="name" placeholder="Nome completo" required /><input className="field" name="email" type="email" placeholder="E-mail (usado para recuperar o acesso)" required />
      <input className="field" name="phone" inputMode="numeric" placeholder="WhatsApp com DDI e DDD (ex.: 5584999999999)" required />
      <input className="field" name="password" type="password" placeholder="Senha provisória (mín. 10 caracteres)" minLength={10} required />
      <select className="field" name="role" aria-label="Perfil"><option value="EDITOR">Editor</option><option value="ADMIN">Administrador</option></select>
      <fieldset className="text-sm"><legend className="mb-1 font-semibold">Áreas permitidas (editores)</legend><div className="flex flex-wrap gap-3">{PT.map(t => <label key={t}><input type="checkbox" name="perm" value={t.toLowerCase()} /> {PT_LABEL[t]}</label>)}</div></fieldset>
      <label className="text-sm"><input type="checkbox" name="canPublish" /> Pode publicar sem aprovação</label>
      {searchParams.erro && <p role="alert" className="text-sm text-red-700">{searchParams.erro === 'email' ? 'E-mail ou telefone já cadastrado.' : searchParams.erro === 'tel' ? 'Telefone inválido. Use DDI e DDD, só números.' : 'Verifique os campos.'}</p>}
      <button className="btn justify-self-start">Cadastrar</button></form>
    <ul className="grid gap-2 text-sm">{users.map(x => <li key={x.id} className="card">{x.name} · {x.email} · {x.phone ? maskPhone(x.phone) : 'sem telefone'} · {x.role}{x.role === 'EDITOR' ? ` · ${x.permissions.join(', ') || 'sem áreas'}${x.canPublish ? ' · publica direto' : ''}` : ''}</li>)}</ul></div>);
}
