---
id: CAP-TAR-CALENDARIO
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario, api-agente]
atualizado: 2026-12-24
---

# calendario-da-familia

## Resumo

O calendário reúne os compromissos da família em agenda, semana e mês, com eventos próprios, os das agendas conectadas e, para quem quiser, o que vem de outros módulos.

## Atores

Adultos criam e editam. O dependente com conta consulta.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-TAR-CALENDARIO-001 | Ver o calendário da família | pedido de 2026-12-24 (referência: Agenda, Semana e Mês) | proposto |
| RF-TAR-CALENDARIO-002 | Criar um evento | pedido de 2026-12-24; `VIS-FASE-3` | proposto |
| RF-TAR-CALENDARIO-003 | Editar e excluir um evento | derivado de `RF-TAR-CALENDARIO-002` | proposto |
| RF-TAR-CALENDARIO-004 | Filtrar o calendário | pedido de 2026-12-24 (referência: Filtro) | proposto |
| RF-TAR-CALENDARIO-005 | Buscar no calendário | pedido de 2026-12-24 (referência: Buscar) | proposto |
| RF-TAR-CALENDARIO-006 | Ver no calendário o que vem de outros módulos | `VIS-FASE-3`; [sugestão TAR-P-15] | proposto |
| RF-TAR-CALENDARIO-007 | O calendário do dependente com conta | `RN-IDF-MEMBRO-007`; [sugestão TAR-P-09] | proposto |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Produto: Camadas: `QRY-GetWeeklyMenu` (módulo 02) e `QRY-GetWorkoutPlan` (módulo 03).
- Design: ainda sem protótipo; as telas são o próximo passo depois da aprovação dos requisitos.
- RNF: `RNF-CQRS-DISP-001`, `RNF-CQRS-SEG-001`, `RNF-DESEMP-001`, `RNF-DESEMP-011`, `RNF-I18N-003`, `RNF-PRIV-003`, `RNF-PRIV-017`, `RNF-USAB-008`, `RNF-USAB-011`, `RNF-USAB-013`.
- Arquitetura: ADR-0015, ADR-0042, ADR-0086, ADR-0087; contratos em [`catalogo-tarefas-e-calendario.md`](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md).
- Validação: `06-qualidade/validacoes/08-tarefas-e-calendario/calendario-da-familia/`.
