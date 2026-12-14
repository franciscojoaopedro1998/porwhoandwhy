# Bun é o runtime, o gestor de pacotes e o executor de testes. Imagem final da API: binário compilado
# (`bun build --compile`), sem node_modules, utilizador não-root.
# Alvos:  api · migrate   (ex.: docker build --target api -t pww-api .)
ARG BUN_VERSION=1.4.5

FROM oven/bun:${BUN_VERSION}-slim AS base
WORKDIR /app

# ── deps: só os package.json (cache até o bun.lock mudar) ─────────────────────
FROM base AS deps
COPY package.json bun.lock bunfig.toml ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY apps/landing/package.json apps/landing/
COPY apps/mobile/package.json apps/mobile/
COPY packages/api-client/package.json packages/api-client/
COPY packages/config/package.json packages/config/
COPY packages/db/package.json packages/db/
COPY packages/design-tokens/package.json packages/design-tokens/
COPY packages/shared/package.json packages/shared/
RUN --mount=type=cache,target=/root/.bun/install/cache \
    bun install --frozen-lockfile --ignore-scripts

# ── build: compila a API num binário único ────────────────────────────────────
FROM deps AS build
COPY apps/api apps/api
COPY packages packages
RUN bun build --compile apps/api/src/index.ts --outfile /out/api --no-compile-autoload-dotenv

# ── migrate: one-shot ─────────────────────────────────────────────────────────
FROM deps AS migrate
ENV NODE_ENV=production
COPY packages packages
WORKDIR /app/packages/db
CMD ["bun", "run", "db:migrate"]

# ── api ───────────────────────────────────────────────────────────────────────
FROM base AS api
ENV NODE_ENV=production PORT=3000 TZ=Africa/Luanda
COPY --from=build --chown=bun:bun /out/api ./api
USER bun
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD bun -e 'const r = await fetch(`http://127.0.0.1:${process.env.PORT}/api/v1/health`); process.exit(r.ok ? 0 : 1)'
CMD ["./api"]
