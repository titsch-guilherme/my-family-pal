---
id: CODIGO-SERVICOS-SERVICOS-CQRS
status: proposto
deriva_de: [04-componentes/servicos-cqrs, ADR-0030, ADR-0033]
afeta: [servicos-cqrs]
atualizado: 2026-12-07
---

# servicos-cqrs

Um diretório por serviço (`servico-identidade-familia`, `servico-alimentacao`, `servico-saude`), cada um com `command-side` e `query-side` (pacotes do workspace pnpm, ADR-0034), criados a partir de [`_template-servico`](_template-servico/README.md). Stack: Node 26.14.0, Fastify 5.12.8, hexagonal, uma função Lambda por lado ([ADR-0033](../../../03-arquitetura/01-sistema/02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md)). Kit compartilhado: [`@mfp/service-kit`](../../pacotes/service-kit/README.md). Ficha: [`04-componentes/servicos-cqrs`](../../../04-componentes/servicos-cqrs/README.md); arquitetura: [`03-arquitetura/02-por-componente/servicos-cqrs`](../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md).

## Criar um serviço

```bash
cd codigo/servicos/servicos-cqrs
node scripts/new-service.ts <servico-nome> <slug>   # ex.: servico-saude health
```

`scripts/new-service.ts` copia o template para `<servico-nome>/` sem sobrescrever nada (README já existente é preservado) e renomeia pacotes, nome do serviço e slug da rota. Detalhes e próximos passos: [`_template-servico`](_template-servico/README.md).

## Conteúdo

| Pasta | O que é |
|---|---|
| `_template-servico/` | Template funcional (workspace pnpm): `command-side` e `query-side` com exemplo ponta a ponta |
| `scripts/new-service.ts` | Scaffolding de serviço novo |
| `scripts/lambda-guard.ts` | Usado pelo `scripts/build.ts` de cada lado: reprova o bundle da Lambda que contiver um módulo local (memória, sementes, `main/local.ts`, o subpath `local` dos kits), pelo metafile do esbuild ([ADR-0067](../../../03-arquitetura/01-sistema/02-decisoes-adr/0067-nenhum-codigo-simulado-em-artefatos-de-dev-e-prod.md)). A entrada da Lambda é `main/container.ts` (só AWS); o `pnpm local:up` e os testes usam `main/local.ts` |
| `servico-identidade-familia/`, `servico-alimentacao/`, `servico-saude/` | Serviços do MVP; ainda sem código (só ficha). Criar com o comando acima, usando o slug da tabela da ficha |
