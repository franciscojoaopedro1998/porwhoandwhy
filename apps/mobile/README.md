# @pww/mobile — POR WHO? & WHY? (Expo)

App mobile Field-first: Quick Capture, evidências, localização, missões e cartão digital.

```bash
bun install                 # na raiz do monorepo
bun run dev:mobile          # ou: cd apps/mobile && bun run start
bunx expo install <pacote>  # dependências nativas (versões compatíveis com o SDK)
bunx expo-doctor            # diagnóstico
bun run typecheck
```

Rotas em `src/app/` (Expo Router). Cores da marca em `src/constants/theme.ts` (de `@pww/design-tokens`).
Antes de mexer em APIs do Expo, ler `AGENTS.md` (o Expo muda a cada SDK).
Documentação do produto: `../../docs/`.
