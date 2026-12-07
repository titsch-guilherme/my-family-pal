---
id: ADR-0030
status: aprovado
deriva_de: [98-prompt/2026-12-07-001-initial-review.md (item 11), AGENTS.md]
afeta: [04-componentes, codigo, 07-devops/ci-cd, AGENTS.md]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0030 — Código e testes em `codigo/`, documentação em `04-componentes`

## Contexto

Cada componente em `04-componentes/<componente>/` tinha `docs/`, `src/` e `tests/`. O responsável pediu (item 11) que `04-componentes` contenha apenas documentação. A infraestrutura como código (IaC) também precisa de um lugar, e os contratos CQRS precisam de uma versão legível por máquina (schemas).

## Decisão

Todo código, teste, schema de contrato e IaC vive na pasta raiz `codigo/` (monorepo):

```
codigo/
├── apps/          app-android, app-ios, web-app, web-admin-app, landing-page
├── servicos/      api-agente, servicos-cqrs/<servico>/{command-side,query-side}
├── pacotes/       bibliotecas compartilhadas: design-tokens/ (ADR-0025), ui-web/ (@mfp/ui, ADR-0026)
├── contratos/     schemas de commands, queries e eventos; flags/flags.yaml (ADR-0013)
├── infra/         IaC
└── _template-componente/
```

`04-componentes/<componente>/` fica com a ficha do componente (`README.md`) e `docs/` (decisões locais e runbook). Cada pasta de código em `codigo/` tem uma ficha correspondente em `04-componentes`, e vice-versa.

## Alternativas consideradas

| Opção | Por que não |
|---|---|
| Manter `src/`/`tests/` dentro de `04-componentes` | Mistura documentação e código, contrário ao pedido |
| Repositórios separados por componente | Mais atrito para uma equipe pequena no início; pode ser revisto quando houver times por componente |
| Pastas `apps/`, `services/`, `infra/` direto na raiz | Polui a raiz numerada da documentação; o responsável escolheu `codigo/` |

## Consequências

- Pipelines de CI/CD (`07-devops/ci-cd`) filtram por caminho em `codigo/**`.
- A regra "uma informação tem uma casa" continua: a ficha em `04` linka o código em `codigo/`, sem copiar.
- Separar um componente em repositório próprio no futuro exige só mover a pasta de `codigo/` e atualizar o link na ficha.
