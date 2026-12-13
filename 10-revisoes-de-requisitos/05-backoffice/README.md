---
id: REV-BKO
status: ativo
deriva_de: [01-requisitos-funcionais/05-backoffice, 10-revisoes-de-requisitos/README.md]
afeta: [01-requisitos-funcionais/05-backoffice, 05-design, 03-arquitetura/01-sistema/02-decisoes-adr]
atualizado: 2026-12-13
---

# Revisões — 05-backoffice (`05-backoffice`)

Registro das auditorias de prontidão e das rodadas de revisão holística do módulo [`01-requisitos-funcionais/05-backoffice`](../../01-requisitos-funcionais/05-backoffice/README.md). Processo e comandos: [`../README.md`](../README.md).

- `estado.json`: última decisão de cada item (RF, pergunta, ADR, componente, tela, fluxo), com o histórico e o hash do conteúdo revisado.
- `auditorias/`: um HTML e um JSON por data (o JSON alimenta a evolução).
- `revisoes/AAAA-MM-DD-rNN/`: `revisao.html` gerado para a rodada, `decisoes.json` exportado da página e `resumo.md`.

<!-- gerado:inicio -->

_Seção gerada por `revisao_requisitos.py` em 2026-12-13T13:50:27. Não edite à mão._

## Prontidão atual (2026-12-13)

**0 de 57 RFs prontos para desenvolvimento (0.0%)**; 15 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 57 | 57 | 0 |
| Pergunta em aberto | 13 | 13 | 0 |
| ADR | 11 | 11 | 0 |
| Componente | 16 | 14 | 0 |
| Tela | 9 | 0 | 0 |
| Fluxo | 3 | 0 | 0 |

Principais bloqueios:

- Contratos CQRS no catálogo (`03-arquitetura/01-sistema/03-cqrs-e-eventos`) — pendente / lacuna (57 RF)
- Componente DataTable — em revisão (36 RF)
- Componente InlineConfirm — em revisão (25 RF)
- Fluxo 01-atender-suporte — em revisão (17 RF)
- Tela FichaFamilia — em revisão (10 RF)
- Tela FichaUsuario — em revisão (8 RF)
- Fluxo 02-lote-do-catalogo — em revisão (8 RF)
- Tela Entrar — em revisão (7 RF)
- Fluxo 03-calibrar-assistente — em revisão (6 RF)
- Tela Lotes — em revisão (5 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-13 | 0 / 57 | 0.0% | 15 | [2026-12-13-auditoria.html](auditorias/2026-12-13-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-13-r02](revisoes/2026-12-13-r02/) | 2026-12-13 | — | — | — | — | — |
| [2026-12-13-r01](revisoes/2026-12-13-r01/) | 2026-12-13 | 2026-12-13 | Guilherme | 82 | 0 | 0 |
| [2026-12-13-r01](revisoes/2026-12-13-r01/) | 2026-12-13 | 2026-12-13 | Guilherme | 82 | 0 | 0 |
| [2026-12-13-r01](revisoes/2026-12-13-r01/) | 2026-12-13 | 2026-12-13 | Guilherme | 82 | 0 | 0 |

<!-- gerado:fim -->
