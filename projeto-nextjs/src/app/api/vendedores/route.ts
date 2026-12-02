import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { slugify, rateLimit } from '@/lib/util';
const store = new Map<string, number[]>();
const schema = z.object({ name: z.string().trim().min(3).max(80), email: z.string().email(), whatsapp: z.string().regex(/^\d{12,13}$/, 'Use apenas números, com DDI e DDD'), bio: z.string().trim().min(10).max(500) });
export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'local';
  if (!rateLimit(store, ip, 5, 3_600_000)) return NextResponse.json({ error: 'Muitas tentativas. Tente novamente mais tarde.' }, { status: 429 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  const d = parsed.data;
  const seller = await prisma.seller.create({ data: { ...d, slug: `${slugify(d.name)}-${Math.random().toString(36).slice(2, 6)}`, status: 'PENDING' } });
  await prisma.auditLog.create({ data: { action: 'seller.register', entity: 'Seller', entityId: seller.id } });
  return NextResponse.json({ ok: true }, { status: 201 });
}
