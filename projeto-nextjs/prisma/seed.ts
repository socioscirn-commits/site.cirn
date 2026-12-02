// Dados de EXEMPLO para desenvolvimento. Substituir pelos dados oficiais pelo painel administrativo.
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const p = new PrismaClient();
async function main() {
  const pw = process.env.SEED_ADMIN_PASSWORD, ph = (process.env.SEED_ADMIN_PHONE || '').replace(/\D/g, '');
  if (pw && pw.length >= 10 && ph.length >= 12) await p.user.upsert({ where: { email: 'admin@cirn.example' }, update: {}, create: { phone: ph, email: 'admin@cirn.example', name: 'Administrador', passwordHash: await bcrypt.hash(pw, 12), role: 'ADMIN', permissions: [], canPublish: true } });
  else console.warn('SEED_ADMIN_PASSWORD ausente/curta ou SEED_ADMIN_PHONE ausente: administrador não criado.');
  const s = await p.seller.upsert({ where: { slug: 'loja-exemplo' }, update: {}, create: { slug: 'loja-exemplo', name: 'Loja de exemplo', bio: 'Vendedor de exemplo para testes.', email: 'exemplo@example.com', whatsapp: '5584900000000', status: 'APPROVED' } });
  if (!(await p.product.count())) await p.product.create({ data: { sellerId: s.id, title: 'Produto de exemplo', description: 'Descrição de exemplo.', priceCents: 1000, category: 'Exemplo', stock: 5, images: [], status: 'APPROVED' } });
  if (!(await p.campaign.count())) await p.campaign.create({ data: { title: 'Campanha de exemplo', description: 'Exemplo de campanha de Tsedacá.', goalCents: 500000, raisedCents: 125000 } });
  if (!(await p.brotosActivity.count())) await p.brotosActivity.create({ data: { title: 'Atividade de exemplo', group: 'CRIANCAS', description: 'Exemplo de atividade do Brotos.', published: true } });
}
main().finally(() => p.$disconnect());
