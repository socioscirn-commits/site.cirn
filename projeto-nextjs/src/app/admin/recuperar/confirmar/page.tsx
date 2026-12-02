import { redirect } from 'next/navigation';
import Box from '../NEWPHONEbox';
import { getStep } from '@/lib/mfa';
import { confirmNewPhone } from '../NEWPHONEactions';
export const dynamic = 'force-dynamic';
export default async function Page({ searchParams }: { searchParams: { erro?: string } }) {
  const s = await getStep(); if (!s || s.purpose !== 'x') redirect('/admin/login');
  return (<Box title="Confirme o novo telefone" err={searchParams.erro ? 'Código inválido ou expirado.' : undefined}><p className="text-sm text-mute">Enviamos um código por WhatsApp para o novo número. Digite-o para concluir.</p>
    <form action={confirmNewPhone} className="grid gap-3"><input className="field" name="code" inputMode="numeric" pattern="\d{6}" maxLength={6} autoComplete="one-time-code" aria-label="Código de 6 dígitos" required /><button className="btn justify-self-start">Confirmar</button></form></Box>);
}
