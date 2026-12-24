---
id: CAP-TAR-HABITO
status: aprovado
aprovado_em: 2026-12-24   # revisão holística (r03)
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario, api-agente]
atualizado: 2026-12-24
---

# habitos-e-cronometro

## Resumo

Para cada rotina, a pessoa vê os dias em que fez, a sequência e o recorde, sem cobrança pelo que ficou em branco. Uma tarefa pode ter duração e um cronômetro para ajudar a fazer.

## Atores

Todo membro da família. Adultos veem os hábitos de todos; o dependente com conta, só os próprios.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-TAR-HABITO-001 | Ver o histórico de um hábito | pedido de 2026-12-24 (`DEC-1247`) | aprovado |
| RF-TAR-HABITO-002 | Sequência e recorde | pedido de 2026-12-24 (`DEC-1247`); (decidido em 2026-12-24, TAR-P-23) | aprovado |
| RF-TAR-HABITO-003 | Dar uma duração à tarefa | pedido de 2026-12-24 (`DEC-1247`); (decidido em 2026-12-24, TAR-P-24) | aprovado |
| RF-TAR-HABITO-004 | Usar o cronômetro | pedido de 2026-12-24 (`DEC-1247`); (decidido em 2026-12-24, TAR-P-24) | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Produto: Rotinas: `RN-TAR-ROTINA-004` e `-005`. Início: a sequência de lá é outra (`RN-INI-PAINEL-009`).
- Design: ainda sem protótipo; as telas são o próximo passo depois da aprovação dos requisitos.
- RNF: `RNF-DESEMP-010`, `RNF-I18N-011`, `RNF-USAB-008`, `RNF-USAB-013`, `RNF-USAB-014`.
- Arquitetura: ADR-0086, ADR-0087, ADR-0090; contratos em [`catalogo-tarefas-e-calendario.md`](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md).
- Validação: `06-qualidade/validacoes/08-tarefas-e-calendario/habitos-e-cronometro/`.
