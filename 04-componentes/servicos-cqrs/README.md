---
id: COMP-servicos-cqrs
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/servicos-cqrs, 03-arquitetura/01-sistema/03-cqrs-e-eventos]
afeta: [app-android, app-ios, web-app, web-admin-app, api-agente]
atualizado: 2026-12-07
---

# servicos-cqrs

Conjunto de microsserviços com separação entre commands (escrita) e queries (leitura), atrás de `https://my-family-pal.com/api` (prod) e `https://dev.my-family-pal.com/api` (dev).

## Serviços

| Serviço | Módulo de RF | Ficha |
|---|---|---|
| servico-identidade-familia | 01 | [ficha](servico-identidade-familia/README.md) |
| servico-alimentacao | 02 | [ficha](servico-alimentacao/README.md) |
| servico-saude | 03 | [ficha](servico-saude/README.md) |

## Onde está cada coisa

- Código: [`codigo/servicos/servicos-cqrs`](../../codigo/servicos/servicos-cqrs/README.md)
- Contratos: catálogo documentado em `03-arquitetura/01-sistema/03-cqrs-e-eventos`; schemas máquina-legíveis em [`codigo/contratos`](../../codigo/contratos/README.md). Ver [_contratos-compartilhados](_contratos-compartilhados/README.md).
- Arquitetura: `03-arquitetura/02-por-componente/servicos-cqrs`
- RNF: `02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs`
- Novo serviço: copie [`_template-servico`](_template-servico/docs/README.md) e `codigo/servicos/servicos-cqrs/_template-servico`.
