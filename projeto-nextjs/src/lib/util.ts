export const slugify = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const progressPct = (raised: number, goal: number) => Math.min(100, Math.round((raised / Math.max(1, goal)) * 100));
/** Limitador em memória (por processo). Para várias instâncias, trocar por Redis. */
export function rateLimit(store: Map<string, number[]>, key: string, max: number, windowMs: number, now = Date.now()) {
  const hits = (store.get(key) ?? []).filter(t => now - t < windowMs);
  if (hits.length >= max) { store.set(key, hits); return false; }
  hits.push(now); store.set(key, hits); return true;
}
export const normalizePhone = (s: string) => s.replace(/\D/g, '');
/** Telefone em formato internacional, só dígitos (ex.: 5584999999999). */
export const isValidPhone = (s: string) => /^\d{12,15}$/.test(s);
export const maskPhone = (s: string) => (s.length > 6 ? `${s.slice(0, 4)}••••${s.slice(-2)}` : '••••');
