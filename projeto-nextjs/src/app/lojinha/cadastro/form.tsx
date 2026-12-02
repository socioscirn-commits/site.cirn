'use client';
import { useState } from 'react';
export default function Form() {
  const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMsg('');
    const body = Object.fromEntries(new FormData(e.currentTarget));
    const r = await fetch('/api/vendedores', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json(); setBusy(false);
    setMsg(r.ok ? 'Cadastro recebido. Ele será publicado após a aprovação da diretoria.' : j.error);
    if (r.ok) e.currentTarget.reset();
  }
  return (<form onSubmit={submit} className="grid max-w-md gap-3">
    <input className="field" name="name" placeholder="Nome da loja ou do vendedor" required />
    <input className="field" name="email" type="email" placeholder="E-mail" required />
    <input className="field" name="whatsapp" inputMode="numeric" placeholder="WhatsApp com DDI e DDD (ex.: 5584999999999)" required />
    <textarea className="field" name="bio" rows={3} placeholder="Apresentação da loja" required />
    <button className="btn justify-self-start" disabled={busy}>{busy ? 'Enviando…' : 'Enviar cadastro'}</button>
    <p role="status" className="text-sm">{msg}</p></form>);
}
