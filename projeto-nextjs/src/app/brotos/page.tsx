import { prisma } from '@/lib/db';
export const dynamic = 'force-dynamic';
const G = { CRIANCAS: 'Crianças', ADOLESCENTES: 'Adolescentes', JOVENS: 'Jovens' } as const;
export default async function Brotos() {
  const items = await prisma.brotosActivity.findMany({ where: { published: true }, orderBy: { startsAt: 'asc' } });
  return (<section className="mx-auto max-w-[1000px] px-5 py-8"><h1 className="text-3xl">Brotos <span lang="he">ניצנים</span></h1>
    <p className="text-mute">Crianças, adolescentes e jovens da comunidade. Imagens e dados de menores dependem de autorização dos responsáveis.</p>
    {(Object.keys(G) as (keyof typeof G)[]).map(k => { const list = items.filter(i => i.group === k); return (<div key={k} className="mt-6"><h2 className="text-2xl">{G[k]}</h2>
      <div className="mt-2 grid gap-4 sm:grid-cols-2">{list.map(a => <article key={a.id} className="card"><h3 className="text-lg">{a.title}</h3><p className="text-sm text-mute">{a.description}</p>
        {a.startsAt && <p className="text-xs text-mute">{a.startsAt.toLocaleDateString('pt-BR')}</p>}</article>)}
        {!list.length && <p className="text-sm text-mute">Nenhuma atividade publicada.</p>}</div></div>); })}</section>);
}
