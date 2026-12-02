# CIRN – Centro Israelita do Rio Grande do Norte · Pacote completo

## O que há aqui
| Arquivo ou pasta | O que é |
|---|---|
| `index.html` | **Site institucional (protótipo visual completo)**. Abra no navegador, ou publique em qualquer hospedagem estática (Vercel, Netlify, GitHub Pages). Não precisa de instalação. |
| `painel.html` | **Painel administrativo (demonstração visual)**. Abra no navegador. |
| `assets/cirn-logo.png` | Logomarca com fundo transparente. |
| `projeto-nextjs/` | **Plataforma real** (Next.js, TypeScript, Tailwind, PostgreSQL e Prisma). Veja `projeto-nextjs/README.md`. |

## Estado de cada parte
- **index.html**: todas as páginas (Home, Quem somos, Diretoria, Nossa história, Parashá, Sinagoga, Notícias, Eventos, Brotos, Chaguim, Tsedacá, Lojinha, Calendário judaico e gregoriano, Contatos), horário de Shabat de Natal, paleta institucional com cor por seção, menus com relevo, edição direta no site (textos, fotos, blocos, rodapé, publicações), painéis arrastáveis e minimizáveis, painel 🎨 Cores, visão do visitante.
- **painel.html**: dashboard clicável com filtros, publicações com status (Rascunho, Publicado, Arquivado), editor com réguas, fotos arrastáveis, visualização lateral e "Visualizar no site", Personalizar site com pré-visualização, usuários e permissões, histórico de acessos, simulação de login com código por WhatsApp.
- **projeto-nextjs**: banco de dados, login com código por WhatsApp e recuperação por e-mail, painel, aprovação de publicações, Lojinha, Tsedacá, Brotos, personalização do tema, segurança, Docker e instruções para a Vercel. **Não foi executado nem testado** no ambiente de criação (sem internet); espere pequenos ajustes na primeira execução.

## Importante
- `index.html` e `painel.html` são **demonstrações**: guardam as edições só no navegador de quem usa (localStorage). Não há servidor nem banco de dados.
- O envio real de código por WhatsApp (Meta) e por e-mail (Resend) exige contas e chaves próprias.
- Textos de exemplo estão sinalizados. A história vem da página da CONIB. Telefones, endereço e e-mails reais devem ser informados pela diretoria.
- Páginas de privacidade e termos são modelos a revisar com advogado (LGPD).

## Publicar o site estático na Vercel
1. Envie esta pasta para um repositório do GitHub (ou use `vercel` pela linha de comando dentro da pasta).
2. Na Vercel, importe o repositório como projeto "Other" (sem build). O arquivo `index.html` vira a página inicial.
