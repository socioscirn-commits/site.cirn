import { redirect } from 'next/navigation';
import Box from '../../box';
import { getStep } from '@/lib/mfa';
import { setNewPhone } from '../../actions';
export const dynamic = 'force-dynamic';
export default async function Tel({ searchParams }: { searchParams: { erro?: string } }) {
  const s = await getStep(); if (!s || s.purpose !== 'NOVOTEL') redirect('/admin/login');
  return (<Box title="Novo telefone" err={searchParams.erro ? 'Telefone inválido ou já em uso.' : undefined}><p className="text-sm text-mute">Informe o novo número de WhatsApp, com DDI e DDD (ex.: 5584999999999).</p>
    <form action={setNewPhone} className="grid gap-3"><input className="field" name="phone" inputMode="numeric" placeholder="5584999999999" required /><button className="btn justify-self-start">Enviar código</button></form></Box>);
}
