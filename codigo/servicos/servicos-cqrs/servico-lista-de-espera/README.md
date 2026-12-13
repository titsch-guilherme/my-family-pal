---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-LISTA-DE-ESPERA
status: implementado
deriva_de: [04-componentes/servicos-cqrs/servico-lista-de-espera, 03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md, ADR-0033]
afeta: [servico-lista-de-espera]
atualizado: 2026-12-13
---

# servico-lista-de-espera

Lista de espera da landing (ADR-0037). Criado de `_template-servico` por `node scripts/new-service.ts servico-lista-de-espera waitlist`; o lado query foi removido porque a lista não tem contrato de query (nada é lido de fora).

- [`command-side`](command-side/README.md) (`@mfp/servico-lista-de-espera-command`): as rotas públicas e as duas reações (e-mail de confirmação e bounces do SES).
- Ficha e diferenças em relação ao ADR: [`04-componentes/servicos-cqrs/servico-lista-de-espera`](../../../../04-componentes/servicos-cqrs/servico-lista-de-espera/README.md).
