'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/db';
import { currentUser, createSession, destroySession, requireStaff, canPublish, canEdit, audit } from '@/lib/auth';
import { PT } from '@/lib/perm';
import { normalizePhone, isValidPhone } from '@/lib/util';
import { logAccess, issueChallenge, checkCode, setStep, getStep, clearStep } from '@/lib/mfa';
const tries = new Map<string, { n: number; t: number }>(); // bloqueio simples por instância
export async function login(fd: FormData) {
  const email = String(fd.get('email') || '').toLowerCase().trim(), pw = String(fd.get('password') || '');
  const a = tries.get(email) ?? { n: 0, t: Date.now() };
  if (a.n >= 5 && Date.now() - a.t < 900000) redirect('/admin/login?erro=bloqueado');
  const u = await prisma.user.findUnique({ where: { email } });
  const ok = !!u && u.role !== 'SELLER' && (await bcrypt.compare(pw, u.passwordHash));
  if (!u || !ok) { if (u) await logAccess(u.id, 'LOGIN_FALHOU'); tries.set(email, { n: a.n + 1, t: a.n ? a.t : Date.now() }); redirect('/admin/login?erro=1'); }
  tries.delete(email);
  if (!u.phone) redirect('/admin/login?erro=semtelefone');
  await logAccess(u.id, 'SENHA_OK');
  const cid = await issueChallenge(u.id, 'WHATSAPP', 'LOGIN', u.phone);
  if (!cid) redirect('/admin/login?erro=envio');
  await setStep(cid, u.id, 'LOGIN'); redirect('/admin/verificar');
}
async function finish(uid: string) { clearStep(); await createSession(uid); await logAccess(uid, 'LOGIN_OK'); await audit(uid, 'login', 'User', uid); redirect('/admin'); }
export async function verifyCode(fd: FormData) {
  const s = await getStep(); if (!s || s.purpose !== 'LOGIN') redirect('/admin/login');
  if (!(await checkCode(s.cid, String(fd.get('code') || '').trim()))) { await logAccess(s.uid, 'CODIGO_INVALIDO'); redirect('/admin/verificar?erro=1'); }
  await prisma.user.update({ where: { id: s.uid }, data: { phoneVerified: true } }); await finish(s.uid);
}
export async function requestRecovery(fd: FormData) {
  const u = await prisma.user.findUnique({ where: { email: String(fd.get('email') || '').toLowerCase().trim() } });
  if (u && u.role !== 'SELLER') { await logAccess(u.id, 'RECUPERACAO_SOLICITADA'); const cid = await issueChallenge(u.id, 'EMAIL', 'RECOVERY', u.email); if (cid) await setStep(cid, u.id, 'RECOVERY'); }
  redirect('/admin/recuperar/codigo'); // mesma resposta exista ou não o e-mail
}
export async function verifyRecovery(fd: FormData) {
  const s = await getStep(); if (!s || s.purpose !== 'RECOVERY' || !(await checkCode(s.cid, String(fd.get('code') || '').trim()))) redirect('/admin/recuperar/codigo?erro=1');
  await logAccess(s.uid, 'RECUPERACAO_OK'); await setStep('', s.uid, 'NOVOTEL'); redirect('/admin/recuperar/telefone');
}
export async function setNewPhone(fd: FormData) {
  const s = await getStep(); if (!s || s.purpose !== 'NOVOTEL') redirect('/admin/login');
  const phone = normalizePhone(String(fd.get('phone') || ''));
  const taken = isValidPhone(phone) ? await prisma.user.findFirst({ where: { phone, id: { not: s.uid } } }) : true;
  if (taken) redirect('/admin/recuperar/telefone?erro=1');
  const cid = await issueChallenge(s.uid, 'WHATSAPP', 'NEWPHONE', phone); if (!cid) redirect('/admin/recuperar/telefone?erro=1');
  await setStep(cid, s.uid, 'NEWPHONE'); redirect('/admin/recuperar/confirmar');
}
export async function confirmNewPhone(fd: FormData) {
  const s = await getStep(); const c = s && s.purpose === 'NEWPHONE' ? await checkCode(s.cid, String(fd.get('code') || '').trim()) : null;
  if (!s || !c || !c.pendingPhone) redirect('/admin/recuperar/confirmar?erro=1');
  await prisma.user.update({ where: { id: s.uid }, data: { phone: c.pendingPhone, phoneVerified: true } }); await logAccess(s.uid, 'TELEFONE_ALTERADO'); await finish(s.uid);
}
export async function logout() { const u = await currentUser(); if (u) await logAccess(u.id, 'SAIDA'); destroySession(); redirect('/admin/login'); }
const postSchema = z.object({ type: z.enum(PT), title: z.string().trim().min(3).max(160), summary: z.string().trim().max(300).optional(), body: z.string().trim().min(1).max(20000) });
export async function savePost(fd: FormData) {
  const u = await requireStaff(); const id = String(fd.get('id') || ''), intent = String(fd.get('intent'));
  const p = postSchema.safeParse({ type: fd.get('type'), title: fd.get('title'), summary: fd.get('summary') || undefined, body: fd.get('body') });
  if (!p.success) redirect(`/admin/publicacoes/${id || 'nova'}?erro=1`);
  const d = p.data; if (!canEdit(u, d.type.toLowerCase())) throw new Error('Sem permissão');
  let status: 'DRAFT' | 'PENDING' | 'APPROVED' = intent === 'submit' ? 'PENDING' : 'DRAFT';
  if (intent === 'publish') { if (!canPublish(u)) throw new Error('Sem permissão'); status = 'APPROVED'; }
  const pub = status === 'APPROVED' ? { approvedById: u.id, approvedAt: new Date(), publishedAt: new Date() } : { approvedById: null, approvedAt: null, publishedAt: null };
  let post;
  if (id) {
    const old = await prisma.post.findUnique({ where: { id } });
    if (!old || !(old.authorId === u.id || canPublish(u))) throw new Error('Sem permissão');
    post = await prisma.post.update({ where: { id }, data: { ...d, status, ...pub, reviewNote: null } });
  } else post = await prisma.post.create({ data: { ...d, status, ...pub, authorId: u.id } });
  await prisma.postVersion.create({ data: { postId: post.id, title: post.title, body: post.body, authorId: u.id } });
  await audit(u.id, `post.${intent}`, 'Post', post.id); revalidatePath('/noticias'); redirect('/admin/publicacoes');
}
export async function restoreVersion(fd: FormData) {
  const u = await requireStaff(); const v = await prisma.postVersion.findUnique({ where: { id: String(fd.get('id')) }, include: { post: true } });
  if (!v || !(v.post.authorId === u.id || canPublish(u))) throw new Error('Sem permissão');
  await prisma.post.update({ where: { id: v.postId }, data: { title: v.title, body: v.body, status: 'DRAFT', approvedById: null, approvedAt: null, publishedAt: null } });
  await audit(u.id, 'post.restore', 'Post', v.postId); revalidatePath('/noticias'); redirect(`/admin/publicacoes/${v.postId}`);
}
export async function review(fd: FormData) {
  const u = await requireStaff(); if (!canPublish(u)) throw new Error('Sem permissão');
  const kind = String(fd.get('kind')), id = String(fd.get('id')), act = String(fd.get('act')), note = String(fd.get('note') || '') || null;
  const status: 'APPROVED' | 'REJECTED' = act === 'approve' ? 'APPROVED' : 'REJECTED';
  if (kind === 'post') await prisma.post.update({ where: { id }, data: status === 'APPROVED' ? { status, approvedById: u.id, approvedAt: new Date(), publishedAt: new Date(), reviewNote: null } : { status, reviewNote: note } });
  else if (kind === 'seller') await prisma.seller.update({ where: { id }, data: { status } });
  else if (kind === 'product') await prisma.product.update({ where: { id }, data: { status } });
  else throw new Error('Tipo inválido');
  await audit(u.id, `${kind}.${act}`, kind, id); revalidatePath('/admin'); revalidatePath('/noticias'); revalidatePath('/lojinha');
}
export async function createUser(fd: FormData) {
  const u = await requireStaff(); if (u.role !== 'ADMIN') throw new Error('Sem permissão');
  const s = z.object({ name: z.string().trim().min(3), email: z.string().email(), password: z.string().min(10), role: z.enum(['ADMIN', 'EDITOR']), phone: z.string().min(8) }).safeParse(Object.fromEntries(fd));
  if (!s.success) redirect('/admin/usuarios?erro=1');
  const { password, phone: rawPhone, ...rest } = s.data; const phone = normalizePhone(rawPhone); if (!isValidPhone(phone)) redirect('/admin/usuarios?erro=tel'); const ok = PT.map(t => t.toLowerCase());
  let created = false;
  try { const nu = await prisma.user.create({ data: { ...rest, phone, email: rest.email.toLowerCase(), passwordHash: await bcrypt.hash(password, 12), permissions: fd.getAll('perm').map(String).filter(x => ok.includes(x)), canPublish: fd.get('canPublish') === 'on' } }); await audit(u.id, 'user.create', 'User', nu.id); created = true; } catch {}
  revalidatePath('/admin/usuarios'); redirect(created ? '/admin/usuarios' : '/admin/usuarios?erro=email');
}
