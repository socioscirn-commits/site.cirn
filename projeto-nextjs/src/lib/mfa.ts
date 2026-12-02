import { createHmac, randomInt, timingSafeEqual } from 'crypto';
import { SignJWT, jwtVerify } from 'jose';
import { cookies, headers } from 'next/headers';
import { prisma } from './db';
const key = () => new TextEncoder().encode(process.env.AUTH_SECRET!);
const hash = (c: string) => createHmac('sha256', process.env.AUTH_SECRET!).update(c).digest('hex');
const newCode = () => String(randomInt(0, 1000000)).padStart(6, '0');
const same = (code: string, h: string) => { const a = Buffer.from(hash(code)), b = Buffer.from(h); return a.length === b.length && timingSafeEqual(a, b); };
export async function logAccess(userId: string, event: string) {
  const h = headers();
  await prisma.accessLog.create({ data: { userId, event, ip: h.get('x-forwarded-for')?.split(',')[0].trim() ?? 'desconhecido', userAgent: (h.get('user-agent') ?? '').slice(0, 255) } });
}
async function sendWhatsApp(phone: string, code: string) {
  const { WHATSAPP_TOKEN: t, WHATSAPP_PHONE_ID: id, WHATSAPP_TEMPLATE: tpl } = process.env;
  if (!t || !id || !tpl) { if (process.env.NODE_ENV !== 'production') { console.log(`[DEV] Código para ${phone}: ${code}`); return true; } return false; }
  // Exige modelo de mensagem de AUTENTICAÇÃO aprovado na WhatsApp Business Platform (Meta).
  const r = await fetch(`https://graph.facebook.com/v20.0/${id}/messages`, { method: 'POST', headers: { Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', to: phone, type: 'template', template: { name: tpl, language: { code: 'pt_BR' }, components: [{ type: 'body', parameters: [{ type: 'text', text: code }] }, { type: 'button', sub_type: 'url', index: '0', parameters: [{ type: 'text', text: code }] }] } }) });
  return r.ok;
}
async function sendEmail(to: string, code: string) {
  const { RESEND_API_KEY: k, EMAIL_FROM: from } = process.env;
  if (!k || !from) { if (process.env.NODE_ENV !== 'production') { console.log(`[DEV] Código para ${to}: ${code}`); return true; } return false; }
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${k}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to, subject: 'CIRN: código de recuperação de acesso', text: `Seu código é ${code}. Ele vale por 5 minutos. Se não foi você, ignore esta mensagem.` }) });
  return r.ok;
}
/** Cria e envia um código (6 dígitos, 5 min, 5 tentativas). Retorna o id do desafio ou null. */
export async function issueChallenge(userId: string, channel: 'WHATSAPP' | 'EMAIL', purpose: string, dest: string) {
  const last = await prisma.loginChallenge.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' } });
  if (last && Date.now() - last.createdAt.getTime() < 30000) return null;
  const code = newCode();
  if (!(channel === 'WHATSAPP' ? await sendWhatsApp(dest, code) : await sendEmail(dest, code))) return null;
  const c = await prisma.loginChallenge.create({ data: { userId, channel, purpose, codeHash: hash(code), pendingPhone: purpose === 'NEWPHONE' ? dest : null, expiresAt: new Date(Date.now() + 300000) } });
  await logAccess(userId, channel === 'WHATSAPP' ? 'CODIGO_ENVIADO_WHATSAPP' : 'CODIGO_ENVIADO_EMAIL');
  return c.id;
}
export async function checkCode(cid: string, code: string) {
  const c = await prisma.loginChallenge.findUnique({ where: { id: cid } });
  if (!c || c.usedAt || c.expiresAt < new Date() || c.attempts >= 5) return null;
  if (!same(code, c.codeHash)) { await prisma.loginChallenge.update({ where: { id: cid }, data: { attempts: { increment: 1 } } }); return null; }
  await prisma.loginChallenge.update({ where: { id: cid }, data: { usedAt: new Date() } }); return c;
}
export async function setStep(cid: string, uid: string, purpose: string) {
  const t = await new SignJWT({ cid, uid, purpose }).setProtectedHeader({ alg: 'HS256' }).setExpirationTime('10m').sign(key());
  cookies().set('cirn_mfa', t, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/admin', maxAge: 600 });
}
export async function getStep() {
  const c = cookies().get('cirn_mfa')?.value; if (!c) return null;
  try { return (await jwtVerify(c, key())).payload as unknown as { cid: string; uid: string; purpose: string }; } catch { return null; }
}
export const clearStep = () => cookies().delete('cirn_mfa');
