import './globals.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Cormorant_Garamond, Playfair_Display, Lora, Inter, Lato, Montserrat } from 'next/font/google';
import { getTheme } from '@/lib/theme-server';
import { themeCss } from '@/lib/theme';
import PageTag from './page-tag';
const f1 = Cormorant_Garamond({ subsets: ['latin'], weight: ['500', '700'], variable: '--f-cormorant' });
const f2 = Playfair_Display({ subsets: ['latin'], variable: '--f-playfair' });
const f3 = Lora({ subsets: ['latin'], variable: '--f-lora' });
const f4 = Inter({ subsets: ['latin'], variable: '--f-inter' });
const f5 = Lato({ subsets: ['latin'], weight: ['400', '700'], variable: '--f-lato' });
const f6 = Montserrat({ subsets: ['latin'], variable: '--f-montserrat' });
export const metadata: Metadata = { title: 'CIRN – Centro Israelita do Rio Grande do Norte', description: 'Associação judaica sem fins lucrativos de Natal e do Rio Grande do Norte.' };
const MENU: [string, string][] = [['/', 'Home'], ['/noticias', 'Notícias'], ['/tsedaca', 'Tsedacá'], ['/brotos', 'Brotos'], ['/lojinha', 'Lojinha']];
export default async function Root({ children }: { children: React.ReactNode }) {
  const t = await getTheme('published');
  return (<html lang="pt-BR" data-motion={t.motion ? 'on' : 'off'} className={[f1, f2, f3, f4, f5, f6].map(f => f.variable).join(' ')}><head><style dangerouslySetInnerHTML={{ __html: themeCss(t) }} /></head><body>
    <PageTag />
    <header className="sticky top-0 z-30 border-b-4 border-gold bg-slate text-white"><nav className="mx-auto flex max-w-[1240px] items-center justify-between px-5 py-3" aria-label="Menu principal">
      <Link href="/" className="font-serif text-xl font-bold text-white">CIRN</Link>
      <ul className="nav flex gap-1 text-xs font-semibold">{MENU.map(([h, l]) => <li key={h}><Link href={h}>{l}</Link></li>)}</ul></nav></header>
    <main className="min-h-[60vh]">{children}</main>
    <footer className="border-t-4 border-gold bg-slate px-5 py-5 text-xs text-[#d8d3c9]"><div className="mx-auto max-w-[1240px]">© 2026 CIRN. Todos os direitos reservados. <Link href="/privacidade" className="underline">Política de privacidade</Link> · <Link href="/termos" className="underline">Termos de uso</Link></div></footer>
  </body></html>);
}
