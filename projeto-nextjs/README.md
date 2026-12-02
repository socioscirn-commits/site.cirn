# CIRN – Site institucional (Next.js + TypeScript + Tailwind + PostgreSQL/Prisma)

## Como rodar
1. `npm install`
2. Copie `.env.example` para `.env` e ajuste `DATABASE_URL`.
3. `npm run db:push && npm run db:seed` (cria as tabelas e dados de EXEMPLO)
4. `npm run dev` e abra http://localhost:3000

## Etapa 3 (este pacote)
- **Lojinha:** lista só produtos APROVADOS de vendedores APROVADOS, com busca e categoria (`/lojinha`), página do vendedor (`/lojinha/[slug]`), cadastro público de vendedor com validação (`/lojinha/cadastro` → `POST /api/vendedores`, entra como PENDENTE) e contato por WhatsApp.
- **Tsedacá:** campanhas com meta e progresso (`/tsedaca`), sem dados de doadores.
- **Brotos:** atividades por faixa etária (`/brotos`), só as publicadas.
- **Banco:** `prisma/schema.prisma` já cobre usuários e papéis, vendedores, produtos, campanhas, atividades do Brotos e log de auditoria.

## Etapa 4 (painel administrativo)
- `/admin/login`: login com senha (bcrypt), sessão em cookie HttpOnly assinado (JWT, 8 h), bloqueio após 5 tentativas, `middleware` protegendo `/admin/*` e checagem de permissão dentro de cada ação.
- Perfis: **ADMIN** (tudo), **EDITOR** com áreas permitidas (notícia, evento, parashá, sinagoga, brotos, chaguim) e opção "pode publicar sem aprovação".
- **Publicações:** fluxo rascunho → aguardando aprovação → publicado/rejeitado, com botões Salvar rascunho, Enviar para aprovação, Publicar e Cancelar; histórico de versões com restauração; registro de quem criou e quem aprovou, com data.
- **Aprovações:** publicações, vendedores e produtos pendentes, com Aprovar, Rejeitar e observação.
- **Usuários:** o administrador cadastra editores e define permissões. **Dashboard** com contagens e atividades recentes (log de auditoria).
- Público: `/noticias` e `/noticias/[id]` mostram só o que foi publicado. A primeira conta admin (`admin@cirn.example`) é criada no seed com `SEED_ADMIN_PASSWORD`. Defina `AUTH_SECRET` no `.env`.

## Ainda NÃO feito (Etapa 5 e pendências da 4)
Editor visual rico (hoje é texto simples), personalização visual do site com pré-visualização, upload de imagens, área do vendedor, gestão de campanhas e do Brotos pelo painel, outras áreas públicas alimentadas por Publicações (eventos, parashá etc.), mensagens do formulário de contato, recuperação de senha, testes.
Antes, ainda de Etapa 3:
Login e permissões, painel administrativo (aprovação de vendedores e produtos, campanhas, atividades), cadastro de produtos pelo vendedor, upload de imagens, PIX e pagamentos, limite de requisições no cadastro, backup, testes, e a portagem das Etapas 1 e 2 do protótipo.
Este código NÃO foi executado nem testado (o ambiente de criação não tem acesso à internet para instalar dependências).

## Etapa 5 (segurança, testes e publicação)
- **Segurança:** cabeçalhos (CSP, HSTS em produção, anti-clickjacking), limite de 5 cadastros de vendedor por hora por IP, validação com zod, login com bloqueio, rotas `/admin` protegidas, `robots.txt` bloqueando `/admin` e `/api`.
- **SEO e LGPD:** `sitemap.xml`, `robots.txt`, páginas `/privacidade` e `/termos` (modelos a revisar com advogado).
- **Operação:** `Dockerfile` (build standalone), `docker-compose.yml` (app + PostgreSQL), `GET /api/health`, `scripts/backup.sh` (pg_dump diário, 14 dias).
- **PIX:** defina `PIX_KEY` e `PIX_HOLDER` no `.env` para exibir a chave na Tsedacá. Integração automática com plataformas de pagamento: fora deste pacote.

### Publicar
1. `cp .env.example .env` e preencha (`AUTH_SECRET`, `DB_PASSWORD`, `NEXT_PUBLIC_SITE_URL`...).
2. Na primeira vez, gere as migrações: `npx prisma migrate dev --name init` (com um banco de desenvolvimento) e commite a pasta `prisma/migrations`. No servidor: `npx prisma migrate deploy`.
3. `docker compose up -d --build`, depois crie o admin com `npm run db:seed`.
4. Use HTTPS (proxy como Caddy ou Nginx). Agende `scripts/backup.sh` no cron.

### Testes
- Automáticos: `npm test` (funções puras) e `npm run typecheck`.
- Roteiro manual: (1) login com senha errada 6 vezes bloqueia; (2) editor sem permissão não vê a área; (3) editor envia notícia, ela NÃO aparece em `/noticias`; (4) admin aprova, ela aparece; (5) editar a notícia publicada a tira do ar; (6) restaurar uma versão; (7) cadastrar vendedor, só aparece na Lojinha após aprovação, produto idem; (8) 6º cadastro de vendedor na mesma hora retorna erro; (9) `/admin` sem login redireciona; (10) celular: menu, Lojinha e painel legíveis.

## Publicar na Vercel
1. Suba o código para um repositório no GitHub (`git init`, `git add .`, `git commit`, `git push`). O `.env` não vai junto (está no `.gitignore`).
2. Crie um banco PostgreSQL na nuvem (Neon, Supabase ou Vercel Postgres) e copie a URL de conexão.
3. Na Vercel: Add New > Project > importe o repositório (o framework Next.js é detectado sozinho).
4. Em Environment Variables, cadastre: `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL` e, se quiser, `PIX_KEY` e `PIX_HOLDER`. Clique em Deploy.
5. No seu computador, crie as tabelas e o administrador no banco da nuvem: `DATABASE_URL="..." npx prisma db push` e depois `DATABASE_URL="..." SEED_ADMIN_PASSWORD="..." npm run db:seed` (use a URL direta, sem pooler, se o provedor oferecer as duas).
6. Faça um novo deploy e teste `/api/health` e `/admin/login`. Para usar um domínio próprio: Settings > Domains.
Atenção: na Vercel (serverless) o bloqueio de login e o limite de cadastros ficam em memória e não são compartilhados entre instâncias. Para proteção firme, troque por Redis (Upstash).

## Verificação em duas etapas por WhatsApp (painel)
- **Login:** e-mail e senha, depois um código de 6 dígitos enviado por WhatsApp ao telefone do usuário (vale 5 min, 5 tentativas, reenvio só após 30 s). A sessão só é criada depois do código. Códigos ficam guardados apenas como hash.
- **Cadastro de usuário:** agora exige o WhatsApp (DDI + DDD). O e-mail serve para recuperar o acesso.
- **Perdi o número:** `/admin/recuperar` envia um código por e-mail; confirmado, o usuário informa o novo número e confirma por WhatsApp.
- **Histórico:** `/admin/acessos` guarda data, evento, IP e dispositivo por usuário (o administrador escolhe o usuário; cada editor vê só o seu).
- **Envio:** WhatsApp Business Cloud API (Meta) com modelo de mensagem de AUTENTICAÇÃO aprovado (`WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`, `WHATSAPP_TEMPLATE`) e e-mail via Resend (`RESEND_API_KEY`, `EMAIL_FROM`). Sem essas chaves, em desenvolvimento o código aparece no console do servidor; em produção o login fica bloqueado. O envio real NÃO foi testado.
- Rode `npx prisma db push` de novo (novas tabelas) e defina `SEED_ADMIN_PHONE` antes do seed.

## Personalizar site (painel)
- `/admin/personalizar` (só administrador): cores, fontes (listas fixas), tamanho do texto, cantos, sombras, altura do banner, estilo dos botões, animações, posição e visibilidade das seções da home, com pré-visualização ao vivo. Pode valer para todo o site ou para uma página (Home, Notícias, Tsedacá, Brotos, Lojinha).
- Fluxo: **Salvar rascunho** (o site público não muda), **Visualizar**, **Publicar** (cria uma versão), **Descartar alterações**; versões publicadas podem ser restauradas como rascunho.
- Segurança: nada digitado vira CSS; tudo é validado contra listas e limites (`src/lib/theme.ts`, com testes).
- Limites: edição de textos, imagens e blocos livres de cada página ainda depende do editor visual (pendente). A home do projeto ainda é simples; a posição das seções já está ligada a ela. Rode `npx prisma db push` (novas tabelas).
