# ADR 0010 — Perfis com credibilidade, grupos, organizações, consentimentos e SEO

Estado: aceite · Data: 11/12/2026

## Perfis públicos (`/u/<slug>`)
- Mostram contribuições, verificadas (e taxa), pesquisas vendidas, missões concluídas, avaliações e — se o membro
  escolher — o valor arrecadado (`showEarnings`, por defeito **desligado** na BD; perfil configurável, secção 9).
- **Índice de credibilidade** (0–100) transparente: Verificação 35 · Avaliações 25 · Vendas 15 · Missões 15 ·
  Antiguidade 10 (`lib/credibility.ts`). Mostra cada parcela; não é garantia de verdade.
- Só avaliam compradores que desbloquearam dados ou organizações com missões concluídas.

## Interesses
- Categorias e províncias escolhidas depois do registo (`/welcome`) ou nas Definições. Dão prioridade no "Para ti"
  sem esconder o resto. BD: `members.interest_categories` / `interest_provinces`.

## Grupos de pesquisa (`/g/<slug>`)
- Membros investigam e vendem em conjunto. **Divisão da receita** em percentagens (soma 100%), aceite por todos antes
  da primeira venda (regra 9: condições definidas). Convite por link.

## Organizações e equipa (`/team`)
- Registo como organização (empresa de pesquisa, empresa, instituição). O administrador convida funcionários por
  e-mail ou **link de convite** (papel, validade, limite de utilizações, revogável) → `/join/<token>`.
- Papéis: administrador, investigador, revisor, financeiro. Em produção: plugin de organizações do Better Auth.

## Termos, Privacidade e consentimentos
- Páginas públicas `/terms` e `/privacy` (rascunho para revisão jurídica — Lei n.º 22/11).
- No registo, cada documento abre numa janela; "Li e aceito" só fica activo após ler até ao fim.
- A aceitação guarda **documento + versão + data** (`members.consents`); nova versão pede nova aceitação.
- Entrada social sem consentimento: pede os documentos antes de continuar.

## Eliminação de conta (`/settings/delete`)
- Exportar dados (portabilidade) → confirmar (escrever ELIMINAR) → conta desactivada; eliminação definitiva em
  30 dias, cancelável. Pagamentos ficam anonimizados pelo prazo legal (`members.deletion_requests`).

## Pesquisa e SEO
- `/search` (publicações, pessoas, grupos, organizações, atalhos para categorias/regiões), `noindex`.
- Slugs, SSR com loaders, JSON-LD, sitemap/robots e páginas programáticas: ver `docs/seo/strategy.md`.

## BD (alterações)
`members.members`: `slug`, `bio`, `province`, `show_full_name`, `show_earnings`, `interest_*` ·
`members.consents` · `members.deletion_requests` · `discovery.discoveries`: `slug`, `province`, `price`.
A API gera `slug` e `province` ao registar. Correr `bun run db:generate` para a migração.

## Actualização — registo em menos de 30 segundos

- Criar conta = 2 passos: **Pessoa | Organização** → pessoa: Google, Apple, TikTok ou só e-mail; organização: nome +
  e-mail de trabalho. Nome, palavra-passe, tipo de organização, NIF e equipa completam-se depois no painel
  (Definições → Conta; cartão "Completa o teu perfil" no painel).
- Consentimento por clique ("Ao continuar, aceitas os Termos e a Política de Privacidade"), com links que abrem os
  documentos; regista versão e data dos dois documentos. Substitui a leitura obrigatória até ao fim (que atrasava
  o registo). A janela com leitura obrigatória continua a ser usada quando há **nova versão** a aceitar (Definições).
- `/welcome` em ecrã inteiro e opcional: interesses (cartões) → experiência (nível + competências) → províncias
  (mapa-mosaico de Angola) → pronto (cartão de membro).
- Identidade: exportar o cartão em PNG (1712 × 1080, canvas) e PDF (tamanho ID-1, 85,6 × 54 mm) e partilhar
  (Web Share com o PNG + texto + link do perfil; sem suporte: descarrega o PNG e copia o link).
