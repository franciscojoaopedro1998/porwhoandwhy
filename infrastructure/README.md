# Infraestrutura

| Pasta         | Conteúdo                                                                                             |
| ------------- | ---------------------------------------------------------------------------------------------------- |
| `docker/`     | `docker-compose.yml` com Postgres, Redis, silo (S3), Mailpit e, opcionalmente, a API e as migrações. |
| `nginx/`      | Configuração do proxy reverso (a criar quando houver ambiente de staging).                           |
| `deployment/` | Scripts e notas de deploy, CI/CD, backups e gestão de segredos (a criar).                            |

Comandos (na raiz do monorepo):

```bash
bun run infra:up      # sobe Postgres, Redis, silo e Mailpit
bun run db:migrate    # aplica migrações
bun run db:seed       # categorias + membro de demonstração
bun run infra:down
```

O `Dockerfile` da raiz constrói a API (`--target api`) e o job de migrações (`--target migrate`).
A web e a landing são estáticas/SSR e serão servidas atrás do Nginx (decisão de hosting pendente).
