import { redirect } from 'next/navigation';
import Box from '../RECOVERYbox';
import { getStep } from '@/lib/mfa';
import { verifyRecovery } from '../RECOVERYactions';
export const dynamic = 'force-dynamic';
export default async function Page({ searchParams }: { searchParams: { erro?: string } }) {
  const s = await getStep(); if (!s || s.purpose !== 'x') redirect('/admin/login');
  return (<Box title="Recuperar acesso" err={searchParams.erro ? 'Código inválido ou expirado.' : undefined}><p className="text-sm text-mute">Se o e-mail estiver cadastrado, enviamos um código para ele. Digite-o abaixo.</p>
    <form action={verifyRecovery} className="grid gap-3"><input className="field" name="code" inputMode="numeric" pattern="\d{6}" maxLength={6} autoComplete="one-time-code" aria-label="Código de 6 dígitos" required /><button className="btn justify-self-start">Confirmar</button></form></Box>);
}
