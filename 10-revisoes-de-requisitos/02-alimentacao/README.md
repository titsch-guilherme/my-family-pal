---
id: REV-ALI
status: ativo
deriva_de: [01-requisitos-funcionais/02-alimentacao, 10-revisoes-de-requisitos/README.md]
afeta: [01-requisitos-funcionais/02-alimentacao, 05-design, 03-arquitetura/01-sistema/02-decisoes-adr]
atualizado: 2026-12-22
---

# Revisões — 02-alimentacao (`02-alimentacao`)

Registro das auditorias de prontidão e das rodadas de revisão holística do módulo [`01-requisitos-funcionais/02-alimentacao`](../../01-requisitos-funcionais/02-alimentacao/README.md). Processo e comandos: [`../README.md`](../README.md).

- `estado.json`: última decisão de cada item (RF, pergunta, ADR, componente, tela, fluxo), com o histórico e o hash do conteúdo revisado.
- `auditorias/`: um HTML e um JSON por data (o JSON alimenta a evolução).
- `revisoes/AAAA-MM-DD-rNN/`: `revisao.html` gerado para a rodada, `decisoes.json` exportado da página e `resumo.md`.

<!-- gerado:inicio -->

_Seção gerada por `revisao_requisitos.py` em 2026-12-22T21:43:13. Não edite à mão._

## Prontidão atual (2026-12-22)

**51 de 79 RFs prontos para desenvolvimento (64.6%)**; 17 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 79 | 77 | 0 |
| Pergunta em aberto | 41 | 36 | 0 |
| ADR | 15 | 14 | 0 |
| Componente | 30 | 30 | 0 |
| Tela | 7 | 5 | 0 |
| Fluxo | 3 | 3 | 0 |

Principais bloqueios:

- Tela Cardapio — alterada depois da aprovação (14 RF)
- Tela Receitas — alterada depois da aprovação (10 RF)
- ALI-P-38 — Até quanto o cardápio pode mudar um **ingrediente flexível**? — a confirmar (1 RF)
- ALI-P-39 — A pessoa pode **mudar à mão** a quantidade de um ingrediente flexível no cardápio? — a confirmar (1 RF)
- ALI-P-40 — "Ajustar refeição" mostra o **total a preparar** de cada ingrediente flexível? — a confirmar (1 RF)
- ALI-P-41 — Com ingredientes flexíveis, as **porções inteiras** continuam mudando por membro (0,5 a 3) — a confirmar (1 RF)
- Aprovação dos RFs da capacidade cardapio-semanal — não aprovados (1 RF)
- Aprovação dos RFs da capacidade catalogo-de-receitas — não aprovados (1 RF)
- Aprovação dos casos de teste da capacidade cardapio-semanal — não aprovados (1 RF)
- Aprovação dos casos de teste da capacidade catalogo-de-receitas — não aprovados (1 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-22 | 51 / 79 | 64.6% | 17 | [2026-12-22-auditoria.html](auditorias/2026-12-22-auditoria.html) |
| 2026-12-19 | 71 / 77 | 92.2% | 7 | [2026-12-19-auditoria.html](auditorias/2026-12-19-auditoria.html) |
| 2026-12-18 | 71 / 71 | 100.0% | 0 | [2026-12-18-auditoria.html](auditorias/2026-12-18-auditoria.html) |
| 2026-12-14 | 71 / 71 | 100.0% | 0 | [2026-12-14-auditoria.html](auditorias/2026-12-14-auditoria.html) |
| 2026-12-12 | 71 / 71 | 100.0% | 0 | [2026-12-12-auditoria.html](auditorias/2026-12-12-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-22-r20](revisoes/2026-12-22-r20/) | 2026-12-22 | — | — | — | — | — |
| [2026-12-19-r19](revisoes/2026-12-19-r19/) | 2026-12-19 | 2026-12-19 | Guilherme | 22 | 0 | 0 |
| [2026-12-19-r19](revisoes/2026-12-19-r19/) | 2026-12-19 | 2026-12-19 | Guilherme | 22 | 0 | 0 |
| [2026-12-17-r16](revisoes/2026-12-17-r16/) | 2026-12-17 | 2026-12-17 | Guilherme | 5 | 0 | 0 |
| [2026-12-14-r15](revisoes/2026-12-14-r15/) | 2026-12-14 | 2026-12-14 | Guilherme | 4 | 0 | 0 |
| [2026-12-14-r14](revisoes/2026-12-14-r14/) | 2026-12-14 | 2026-12-14 | Guilherme | 3 | 0 | 0 |
| [2026-12-14-r13](revisoes/2026-12-14-r13/) | 2026-12-14 | — | — | — | — | — |
| [2026-12-14-r12](revisoes/2026-12-14-r12/) | 2026-12-14 | 2026-12-14 | Guilherme | 70 | 0 | 0 |
| [2026-12-14-r11](revisoes/2026-12-14-r11/) | 2026-12-14 | 2026-12-14 | Guilherme | 2 | 0 | 0 |
| [2026-12-14-r11](revisoes/2026-12-14-r11/) | 2026-12-14 | 2026-12-14 | Guilherme | 2 | 0 | 0 |
| [2026-12-13-r10](revisoes/2026-12-13-r10/) | 2026-12-13 | 2026-12-13 | Guilherme | 8 | 0 | 0 |
| [2026-12-13-r09](revisoes/2026-12-13-r09/) | 2026-12-13 | 2026-12-13 | Guilherme | 4 | 0 | 0 |
| [2026-12-13-r08](revisoes/2026-12-13-r08/) | 2026-12-13 | 2026-12-13 | Guilherme | 71 | 0 | 0 |
| [2026-12-12-r07](revisoes/2026-12-12-r07/) | 2026-12-12 | 2026-12-12 | Guilherme | 19 | 0 | 1 |
| [2026-12-12-r06](revisoes/2026-12-12-r06/) | 2026-12-12 | — | — | — | — | — |
| [2026-12-12-r05](revisoes/2026-12-12-r05/) | 2026-12-12 | 2026-12-12 | Guilherme | 1 | 1 | 0 |
| [2026-12-12-r04](revisoes/2026-12-12-r04/) | 2026-12-12 | 2026-12-12 | Guilherme | 1 | 1 | 0 |
| [2026-12-12-r04](revisoes/2026-12-12-r04/) | 2026-12-12 | 2026-12-12 | Guilherme | 1 | 1 | 0 |
| [2026-12-12-r03](revisoes/2026-12-12-r03/) | 2026-12-12 | 2026-12-12 | Guilherme | 32 | 2 | 0 |
| [2026-12-12-r02](revisoes/2026-12-12-r02/) | 2026-12-12 | 2026-12-12 | Guilherme | 99 | 7 | 2 |
| [2026-12-12-r01](revisoes/2026-12-12-r01/) | 2026-12-12 | 2026-12-12 | Guilherme | 25 | 9 | 104 |
| [2026-12-12-r01](revisoes/2026-12-12-r01/) | 2026-12-12 | 2026-12-12 | Guilherme | 25 | 9 | 104 |

<!-- gerado:fim -->
