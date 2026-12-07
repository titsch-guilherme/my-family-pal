---
id: CODIGO
status: rascunho
deriva_de: [codigo/README, ADR-0030]
afeta: [codigo]
atualizado: 2026-12-07
---

# codigo

Monorepo de código e testes do My Family Pal. A documentação vive nas pastas numeradas da raiz; aqui só há código.

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `apps/` | app-android, app-ios, web-app, web-admin-app, landing-page |
| `servicos/` | api-agente e servicos-cqrs (um serviço por domínio) |
| `pacotes/` | bibliotecas compartilhadas entre componentes: `design-tokens/` (build Style Dictionary, ADR-0025), `ui-web/` (`@mfp/ui`, ADR-0026). Módulos de design system nativos ficam dentro de cada app (`ui/designsystem` no Android, pacote Swift `MFPDesignSystem` no iOS) |
| `contratos/` | schemas de commands, queries e eventos; catálogo de feature flags em `contratos/flags/flags.yaml` (ADR-0013) |
| `infra/` | infraestrutura como código (ver [`infra/README.md`](infra/README.md)) |
| `_template-componente/` | modelo com `src/` e `tests/` |

## Regra

Cada pasta de código tem a ficha correspondente em `04-componentes/<componente>`. Código sem ficha, ou ficha sem código planejado, é inconsistência.

## Convenções

- Nomes de pastas e identificadores em inglês são aceitos; documentação em português.
- Testes ficam junto ao código do componente, em `tests/`. Testes transversais e estratégia ficam em `06-qualidade`.
- Sem segredos no repositório.

## Como adicionar um componente

1. Crie a ficha em `04-componentes/<c>` a partir de `04-componentes/_template-componente`.
2. Copie `codigo/_template-componente` para `codigo/apps/<c>` ou `codigo/servicos/<c>`.
3. Garanta que `03-arquitetura/02-por-componente/<c>` e o RNF por componente existam.
