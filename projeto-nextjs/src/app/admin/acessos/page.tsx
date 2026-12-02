import Link from 'next/link';
import { prisma } from '@/lib/db';
import { requireStaff } from '@/lib/auth';
export const dynamic = 'force-dynamic';
const EV: Record<string, string> = { SENHA_OK: 'Senha correta', LOGIN_FALHOU: 'Senha incorreta', CODIGO_ENVIADO_WHATSAPP: 'Código enviado por WhatsApp', CODIGO_ENVIADO_EMAIL: 'Código enviado por e-mail', CODIGO_INVALIDO: 'Código inválido', LOGIN_OK: 'Acesso confirmado', SAIDA: 'Saída', RECUPERACAO_SOLICITADA: 'Recuperação solicitada', RECUPERACAO_OK: 'E-mail confirmado', TELEFONE_ALTERADO: 'Telefone alterado' };
export default async function Acessos({ searchParams }: { searchParams: { u?: string } }) {
  const me = await requireStaff(); const admin = me.role === 'ADMIN';
  const users = admin ? await prisma.user.findMany({ where: { role: { not: 'SELLER' } }, orderBy: { name: 'asc' } }) : [me];
  const sel = admin ? users.find(x => x.id === searchParams.u) ?? users[0] : me;
  const logs = await prisma.accessLog.findMany({ where: { userId: sel.id }, orderBy: { createdAt: 'desc' }, take: 100 });
  return (<div><h1 className="mb-3 text-3xl">Histórico de acessos</h1>
    {admin && <div className="mb-4 flex flex-wrap gap-2">{users.map(x => <Link key={x.id} href={`/admin/acessos?u=${x.id}`} className={`btn ${x.id === sel.id ? '' : 'opacity-60'}`}>{x.name}</Link>)}</div>}
    <p className="mb-2 text-sm text-mute">Últimos registros de {sel.name}.</p>
    <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="text-xs text-mute"><th className="p-2">Data e hora</th><th className="p-2">Evento</th><th className="p-2">IP</th><th className="p-2">Dispositivo</th></tr></thead>
      <tbody>{logs.map(l => <tr key={l.id} className="border-t border-line"><td className="p-2">{l.createdAt.toLocaleString('pt-BR')}</td><td className="p-2">{EV[l.event] ?? l.event}</td><td className="p-2">{l.ip}</td><td className="p-2 text-xs text-mute">{l.userAgent.slice(0, 60)}</td></tr>)}</tbody></table>
      {!logs.length && <p className="p-2 text-mute">Nenhum acesso registrado.</p>}</div></div>);
}
