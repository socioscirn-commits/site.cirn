'use client';
import { useState, useTransition, type CSSProperties } from 'react';
import { type Theme, type Look, TITLE_FONTS, BODY_FONTS, PAGES, vars } from '@/lib/theme';
import { saveTheme, restoreTheme } from './actions';
type Scope = 'g' | keyof typeof PAGES;
const NAMES: Record<string, string> = { sinagoga: 'Sinagoga', noticias: 'Notícias', eventos: 'Eventos', chaguim: 'Chaguim', parasha: 'Parashá', brotos: 'Brotos', lojinha: 'Lojinha' };
const COLORS: [keyof Look, string][] = [['gold', 'Destaque'], ['slate', 'Títulos e rodapé'], ['ink', 'Texto'], ['sand', 'Fundo suave'], ['bg', 'Fundo da página']];
export default function Editor({ initial, published, versions }: { initial: Theme; published: Theme; versions: { id: string; at: string }[] }) {
  const [t, setT] = useState<Theme>(initial); const [scope, setScope] = useState<Scope>('g'); const [big, setBig] = useState(false); const [msg, setMsg] = useState(''); const [pend, start] = useTransition();
  const cur: Look = scope === 'g' ? t.g : { ...t.g, ...t.pages[scope] };
  const set = (p: Partial<Look>) => setT(x => scope === 'g' ? { ...x, g: { ...x.g, ...p } } : { ...x, pages: { ...x.pages, [scope]: { ...x.pages[scope], ...p } } });
  const move = (i: number, d: number) => setT(x => { const s = [...x.sections], j = i + d; if (j < 0 || j >= s.length) return x; [s[i], s[j]] = [s[j], s[i]]; return { ...x, sections: s }; });
  const run = (i: 'draft' | 'publish' | 'discard') => start(async () => { setMsg(await saveTheme(i, JSON.stringify(t))); if (i === 'discard') setT(published); });
  const restore = (id: string) => start(async () => { const j = await restoreTheme(id); if (j) { setT(JSON.parse(j)); setMsg('Versão carregada como rascunho. Publique para aplicar.'); } });
  const L = ({ c, children }: { c: string; children: React.ReactNode }) => <label className="grid gap-1 text-xs font-semibold" key={c}>{children}</label>;
  return (<div className={big ? '' : 'grid gap-5 lg:grid-cols-[360px_1fr]'}>
    {!big && <div className="card grid gap-3 text-sm">
      <L c="scope">Aplicar em<select className="field" value={scope} onChange={e => setScope(e.target.value as Scope)}><option value="g">Todo o site</option>{Object.entries(PAGES).map(([k, v]) => <option key={k} value={k}>Somente: {v}</option>)}</select></L>
      <div className="grid grid-cols-2 gap-2">{COLORS.map(([k, n]) => <label key={k} className="grid gap-1 text-xs font-semibold">{n}<input type="color" className="h-9 w-full" value={cur[k] as string} onChange={e => set({ [k]: e.target.value })} /></label>)}</div>
      <L c="ft">Fonte dos títulos<select className="field" value={cur.fontTitle} onChange={e => set({ fontTitle: e.target.value as Look['fontTitle'] })}>{Object.entries(TITLE_FONTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></L>
      <L c="fb">Fonte do texto<select className="field" value={cur.fontBody} onChange={e => set({ fontBody: e.target.value as Look['fontBody'] })}>{Object.entries(BODY_FONTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></L>
      <L c="b">Tamanho do texto: {cur.base}px<input type="range" min={13} max={19} value={cur.base} onChange={e => set({ base: +e.target.value })} /></L>
      <L c="r">Cantos arredondados: {cur.radius}px<input type="range" min={0} max={28} value={cur.radius} onChange={e => set({ radius: +e.target.value })} /></L>
      <L c="s">Sombra dos cartões: {cur.shadow}<input type="range" min={0} max={3} value={cur.shadow} onChange={e => set({ shadow: +e.target.value })} /></L>
      <hr className="border-line" /><p className="text-xs text-mute">Ajustes abaixo valem para todo o site.</p>
      <L c="h">Altura do banner: {t.hero}px<input type="range" min={200} max={560} step={10} value={t.hero} onChange={e => setT({ ...t, hero: +e.target.value })} /></L>
      <L c="bt">Botões<select className="field" value={t.btn} onChange={e => setT({ ...t, btn: e.target.value as Theme['btn'] })}><option value="pill">Redondos</option><option value="round">Cantos suaves</option><option value="square">Quadrados</option></select></L>
      <label className="flex items-center gap-2 text-xs font-semibold"><input type="checkbox" checked={t.motion} onChange={e => setT({ ...t, motion: e.target.checked })} /> Animações e transições</label>
      <b className="text-xs">Posição e visibilidade das seções (home)</b>
      <ul className="grid gap-1">{t.sections.map((s, i) => <li key={s.id} className="flex items-center gap-2"><input type="checkbox" checked={s.on} aria-label={`Mostrar ${NAMES[s.id]}`} onChange={e => setT({ ...t, sections: t.sections.map(x => x.id === s.id ? { ...x, on: e.target.checked } : x) })} /><span className="flex-1">{NAMES[s.id]}</span>
        <button type="button" className="btn" aria-label="Subir" onClick={() => move(i, -1)}>↑</button><button type="button" className="btn" aria-label="Descer" onClick={() => move(i, 1)}>↓</button></li>)}</ul>
    </div>}
    <div className="grid h-fit gap-3">
      <div className="flex flex-wrap gap-2"><button className="btn" disabled={pend} onClick={() => run('draft')}>Salvar rascunho</button><button className="btn" onClick={() => setBig(!big)}>{big ? 'Voltar a editar' : 'Visualizar'}</button><button className="btn" disabled={pend} onClick={() => run('publish')}>Publicar</button><button className="btn" style={{ background: '#766F65' }} disabled={pend} onClick={() => run('discard')}>Descartar alterações</button></div>
      <p role="status" className="text-sm">{msg}</p>
      <div style={vars(cur, t.hero, t.btn) as CSSProperties} className="overflow-hidden rounded-lg border border-line"><div style={{ background: 'var(--bg)', color: 'var(--ink)', fontFamily: 'var(--font-sans)', fontSize: 'var(--base)' }}>
        <div style={{ background: 'var(--slate)', color: '#fff', padding: '.6rem 1rem', borderBottom: '4px solid var(--gold)' }}>CIRN · Home · Notícias · Tsedacá</div>
        <div style={{ height: big ? t.hero : t.hero / 2, background: 'linear-gradient(120deg,var(--slate),var(--gold))', color: '#fff', padding: '1.2rem', display: 'flex', alignItems: 'center' }}><span style={{ fontFamily: 'var(--font-serif)', fontSize: '2em' }}>Tradição, identidade e união.</span></div>
        <div style={{ padding: '1rem', display: 'grid', gap: '.7rem', gridTemplateColumns: '1fr 1fr' }}>{t.sections.filter(s => s.on).map(s => <div key={s.id} style={{ background: '#fff', border: '1px solid #E4DED4', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', padding: '.8rem', fontFamily: 'var(--font-serif)', color: 'var(--slate)', fontSize: '1.2em' }}>{NAMES[s.id]}</div>)}</div>
        <div style={{ padding: '0 1rem 1rem' }}><button style={{ background: 'var(--gold)', color: '#fff', border: 0, borderRadius: 'var(--btn-radius)', padding: '.5rem 1.1rem', fontWeight: 600 }}>Botão de exemplo</button></div></div></div>
      {versions.length > 0 && <div className="card text-sm"><b>Histórico de versões publicadas</b><ul className="mt-2 grid gap-1">{versions.map(v => <li key={v.id} className="flex items-center justify-between gap-2"><span>{v.at}</span><button className="btn" disabled={pend} onClick={() => restore(v.id)}>Restaurar</button></li>)}</ul></div>}
    </div></div>);
}
