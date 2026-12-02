import { prisma, brl } from '@/lib/db';
import { progressPct } from '@/lib/util';
export const dynamic = 'force-dynamic';
export default async function Tsedaca() {
  const campaigns = await prisma.campaign.findMany({ where: { active: true }, orderBy: { createdAt: 'desc' } });
  return (<section className="mx-auto max-w-[1000px] px-5 py-8"><h1 className="text-3xl">Tsedacá</h1>
    <p className="text-mute">Justiça e solidariedade: dar é um dever e um modo de construir comunidade. Dados de doadores nunca são exibidos.</p>
    <div className="mt-5 grid gap-4 sm:grid-cols-2">{campaigns.map(c => { const pct = progressPct(c.raisedCents, c.goalCents);
      return (<article key={c.id} className="card"><h3 className="text-xl">{c.title}</h3><p className="text-sm text-mute">{c.description}</p>
        <div className="mt-3 h-2 rounded bg-sand" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><div className="h-2 rounded bg-gold" style={{ width: `${pct}%` }} /></div>
        <p className="mt-1 text-xs text-mute">{brl(c.raisedCents)} de {brl(c.goalCents)} ({pct}%)</p></article>); })}
      {!campaigns.length && <p className="text-mute">Nenhuma campanha ativa no momento.</p>}</div>
    <p className="mt-6 text-sm text-mute">{process.env.PIX_KEY ? <>Contribua via PIX. Chave: <b>{process.env.PIX_KEY}</b>{process.env.PIX_HOLDER ? ` (${process.env.PIX_HOLDER})` : ''}. </> : 'Formas de contribuir (PIX e plataformas de pagamento): a definir pela tesouraria. '}A baixa de valores arrecadados é atualizada pela tesouraria.</p></section>);
}
