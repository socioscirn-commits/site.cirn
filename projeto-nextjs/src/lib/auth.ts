import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { User } from '@prisma/client';
import { prisma } from './db';
const key = () => new TextEncoder().encode(process.env.AUTH_SECRET!);
export async function createSession(uid: string) {
  const t = await new SignJWT({ uid }).setProtectedHeader({ alg: 'HS256' }).setExpirationTime('8h').sign(key());
  cookies().set('cirn_session', t, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 28800 });
}
export const destroySession = () => cookies().delete('cirn_session');
export async function currentUser() {
  const c = cookies().get('cirn_session')?.value; if (!c) return null;
  try { const { payload } = await jwtVerify(c, key()); return await prisma.user.findUnique({ where: { id: payload.uid as string } }); } catch { return null; }
}
export async function requireStaff() { const u = await currentUser(); if (!u || u.role === 'SELLER') redirect('/admin/login'); return u; }
export const canPublish = (u: User) => u.role === 'ADMIN' || u.canPublish;
export const canEdit = (u: User, perm: string) => u.role === 'ADMIN' || u.permissions.includes(perm);
export const audit = (actorId: string | null, action: string, entity: string, entityId: string) => prisma.auditLog.create({ data: { actorId, action, entity, entityId } });
