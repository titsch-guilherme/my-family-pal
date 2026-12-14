---
id: REV-APP
status: ativo
deriva_de: [01-requisitos-funcionais/00-compartilhado, 10-revisoes-de-requisitos/README.md]
afeta: [01-requisitos-funcionais/00-compartilhado, 05-design, 03-arquitetura/01-sistema/02-decisoes-adr]
atualizado: 2026-12-14
---

# Revisões — 00-compartilhado (`00-compartilhado`)

Registro das auditorias de prontidão e das rodadas de revisão holística do módulo [`01-requisitos-funcionais/00-compartilhado`](../../01-requisitos-funcionais/00-compartilhado/README.md). Processo e comandos: [`../README.md`](../README.md).

- `estado.json`: última decisão de cada item (RF, pergunta, ADR, componente, tela, fluxo), com o histórico e o hash do conteúdo revisado.
- `auditorias/`: um HTML e um JSON por data (o JSON alimenta a evolução).
- `revisoes/AAAA-MM-DD-rNN/`: `revisao.html` gerado para a rodada, `decisoes.json` exportado da página e `resumo.md`.

<!-- gerado:inicio -->

_Seção gerada por `revisao_requisitos.py` em 2026-12-14T16:54:47. Não edite à mão._

## Prontidão atual (2026-12-14)

**10 de 16 RFs prontos para desenvolvimento (62.5%)**; 8 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 16 | 14 | 0 |
| Pergunta em aberto | 10 | 3 | 0 |
| ADR | 6 | 6 | 0 |
| Componente | 16 | 15 | 0 |
| Tela | 2 | 1 | 0 |

Principais bloqueios:

- Componente Skeleton — em revisão (4 RF)
- Tela DadosEConexao — alterada depois da aprovação (4 RF)
- Telas da capacidade dados-e-conexao (não desenhadas) — ausentes (2 RF)
- Aprovação dos RFs da capacidade dados-e-conexao — não aprovados (1 RF)
- RF-APP-DADOS-001 — Abrir com o que está guardado e atualizar sozinho — alterado depois da aprovação (1 RF)
- Aprovação dos casos de teste da capacidade dados-e-conexao — não aprovados (1 RF)
- Casos de teste de RF-APP-DADOS-001 — alterados depois da aprovação (1 RF)
- RF-APP-DADOS-006: linha na matriz de rastreabilidade — ausente (1 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-14 | 14 / 15 | 93.3% | 1 | [2026-12-14-auditoria.html](auditorias/2026-12-14-auditoria.html) |
| 2026-12-10 | 0 / 15 | 0.0% | 4 | [2026-12-10-auditoria.html](auditorias/2026-12-10-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-14-r11](revisoes/2026-12-14-r11/) | 2026-12-14 | — | — | — | — | — |
| [2026-12-14-r11](revisoes/2026-12-14-r11/) | 2026-12-14 | — | — | — | — | — |
| [2026-12-14-r11](revisoes/2026-12-14-r11/) | 2026-12-14 | — | — | — | — | — |
| [2026-12-13-r09](revisoes/2026-12-13-r09/) | 2026-12-13 | 2026-12-13 | Guilherme | 15 | 0 | 0 |
| [2026-12-12-r08](revisoes/2026-12-12-r08/) | 2026-12-12 | 2026-12-12 | Guilherme | 3 | 0 | 0 |
| [2026-12-12-r07](revisoes/2026-12-12-r07/) | 2026-12-12 | 2026-12-12 | Guilherme | 2 | 0 | 0 |
| [2026-12-12-r06](revisoes/2026-12-12-r06/) | 2026-12-12 | 2026-12-12 | Guilherme | 3 | 0 | 0 |
| [2026-12-11-r05](revisoes/2026-12-11-r05/) | 2026-12-11 | 2026-12-11 | Guilherme | 2 | 0 | 0 |
| [2026-12-11-r04](revisoes/2026-12-11-r04/) | 2026-12-11 | 2026-12-11 | Guilherme | 9 | 0 | 0 |
| [2026-12-10-r03](revisoes/2026-12-10-r03/) | 2026-12-10 | — | — | — | — | — |
| [2026-12-10-r02](revisoes/2026-12-10-r02/) | 2026-12-10 | 2026-12-10 | Guilherme | 9 | 1 | 0 |
| [2026-12-10-r01](revisoes/2026-12-10-r01/) | 2026-12-10 | 2026-12-10 | Guilherme | 13 | 4 | 0 |

<!-- gerado:fim -->
