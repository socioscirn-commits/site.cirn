import { redirect } from 'next/navigation';
import Box from '../LOGINbox';
import { getStep } from '@/lib/mfa';
import { verifyCode } from '../LOGINactions';
export const dynamic = 'force-dynamic';
export default async function Page({ searchParams }: { searchParams: { erro?: string } }) {
  const s = await getStep(); if (!s || s.purpose !== 'x') redirect('/admin/login');
  return (<Box title="Confirme sua identidade" err={searchParams.erro ? 'Código inválido ou expirado.' : undefined}><p className="text-sm text-mute">Enviamos um código de 6 dígitos por WhatsApp para o telefone cadastrado. Ele vale por 5 minutos.</p>
    <form action={verifyCode} className="grid gap-3"><input className="field" name="code" inputMode="numeric" pattern="\d{6}" maxLength={6} autoComplete="one-time-code" aria-label="Código de 6 dígitos" required /><button className="btn justify-self-start">Confirmar</button></form><a className="text-sm underline" href="/admin/recuperar">Perdi acesso ao meu número</a></Box>);
}
