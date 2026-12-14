# ADR 0005 — Mobile em Expo (React Native)

Estado: aceite · Data: 11/12/2026

- Gerado com `bunx create-expo-app@latest` (SDK 58, Expo Router, React Compiler, typed routes). Nome `@pww/mobile`,
  scheme `porwhowhy`, bundle/package `ao.porwhowhy.app` (a confirmar com a marca registada).
- **Field-first:** câmara, localização, evidências e Quick Capture com rascunho offline têm prioridade.
- Partilha com a web: `@pww/shared` (tipos, Zod, estados), `@pww/design-tokens`, `@pww/api-client`. **Não** partilhamos
  componentes visuais com a web.
- Dependências nativas sempre com `bunx expo install <pacote>`; diagnóstico com `bunx expo-doctor`.
- O ecrã actual é o template do Expo com as cores da marca; a navegação final (Home · Discover · Submit · Missions ·
  Profile) sai do protótipo de design.
