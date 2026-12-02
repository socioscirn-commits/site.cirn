import Link from 'next/link';
import { getTheme } from '@/lib/theme-server';
export const revalidate = 60;
const S: Record<string, [string, string | null]> = { sinagoga: ['Sinagoga Braz Palatnik', null], noticias: ['Notícias', '/noticias'], eventos: ['Eventos', null], chaguim: ['Chaguim', null], parasha: ['Parashá', null], brotos: ['Brotos ניצנים', '/brotos'], lojinha: ['Lojinha', '/lojinha'] };
export default async function Home() {
  const t = await getTheme('published');
  return (<>
    <div className="flex items-center text-white" style={{ minHeight: 'var(--hero)', background: 'linear-gradient(120deg,var(--slate),var(--gold))' }}><div className="mx-auto w-full max-w-[1000px] px-5"><h1 className="text-4xl" style={{ color: '#fff' }}>Tradição, identidade e união.</h1><p>Uma comunidade, uma história, um futuro.</p></div></div>
    <section className="mx-auto grid max-w-[1000px] gap-4 px-5 py-10 sm:grid-cols-2">
      {t.sections.filter(s => s.on && S[s.id]).map(s => { const [l, h] = S[s.id]; return h ? <Link key={s.id} href={h} className="card font-serif text-xl">{l}</Link> : <div key={s.id} className="card font-serif text-xl">{l}<div className="text-xs font-sans text-mute">Em breve (página a portar do protótipo).</div></div>; })}
    </section></>);
}
