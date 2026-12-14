# ADR 0007 — Landing em `apps/landing`, separada da app

Estado: aceite · Data: 11/12/2026

- O site institucional (Homepage, About, How it works, Partners, Become a member, Contact) vive em `apps/landing`,
  **não** dentro de `apps/web` (como no Wawera). Porta 5174.
- TanStack Start com **prerender** (`/` e `/en`) para SEO; mesmo Paraglide (pt/en) e mesmos tokens da web.
- Os CTAs apontam para a app via `VITE_APP_URL`.
- **Animações:** Motion (`motion`) para micro-interacções e transições de componentes React; GSAP (`gsap`, com
  ScrollTrigger) para sequências de scroll e timelines da narrativa. Regras: respeitar `prefers-reduced-motion`,
  animar só `transform`/`opacity`, não bloquear o conteúdo (SEO e leitura sem JS).

## Implementação (11/12/2026)

- Secções em `apps/landing/src/components/landing/`: Nav, Hero (campo de descoberta em canvas + wordmark animado),
  Marquee de categorias, Manifesto, Problema, Ciclo de valor (scroll horizontal fixo), Quick Capture (telemóvel
  com ecrãs animados), Dois caminhos, A rede, Member Identity (cartão 3D), IA, Origem (globo), Parcerias, Join + rodapé.
- **Lenis** para scroll suave sincronizado com o ScrollTrigger (`SmoothScroll.tsx`), desligado com reduced motion.
- Helpers em `src/lib/motion.ts` (`MOTION_OK`, `EASE`, `APP_URL`, `CONTACT_URL`). Todo o texto em `messages/{pt,en}.json`.
- Correr: `bun run dev:landing` (porta 5174).
