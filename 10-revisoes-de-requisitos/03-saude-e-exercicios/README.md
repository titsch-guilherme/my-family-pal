---
id: REV-SAU
status: ativo
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios, 10-revisoes-de-requisitos/README.md]
afeta: [01-requisitos-funcionais/03-saude-e-exercicios, 05-design, 03-arquitetura/01-sistema/02-decisoes-adr]
atualizado: 2026-12-19
---

# Revisões — 03-saude-e-exercicios (`03-saude-e-exercicios`)

Registro das auditorias de prontidão e das rodadas de revisão holística do módulo [`01-requisitos-funcionais/03-saude-e-exercicios`](../../01-requisitos-funcionais/03-saude-e-exercicios/README.md). Processo e comandos: [`../README.md`](../README.md).

- `estado.json`: última decisão de cada item (RF, pergunta, ADR, componente, tela, fluxo), com o histórico e o hash do conteúdo revisado.
- `auditorias/`: um HTML e um JSON por data (o JSON alimenta a evolução).
- `revisoes/AAAA-MM-DD-rNN/`: `revisao.html` gerado para a rodada, `decisoes.json` exportado da página e `resumo.md`.

<!-- gerado:inicio -->

_Seção gerada por `revisao_requisitos.py` em 2026-12-19T00:51:22. Não edite à mão._

## Prontidão atual (2026-12-19)

**1 de 51 RFs prontos para desenvolvimento (2.0%)**; 11 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 51 | 49 | 0 |
| Pergunta em aberto | 29 | 6 | 0 |
| ADR | 11 | 11 | 0 |
| Componente | 25 | 25 | 0 |
| Tela | 7 | 0 | 0 |
| Fluxo | 2 | 2 | 0 |

Principais bloqueios:

- Tela TreinosPlano — alterada depois da aprovação (16 RF)
- Tela ExecucaoTreino — alterada depois da aprovação (13 RF)
- Tela BibliotecaExercicios — alterada depois da aprovação (9 RF)
- Tela Progresso — alterada depois da aprovação (9 RF)
- Tela Objetivos — alterada depois da aprovação (7 RF)
- Tela ResumoTreino — alterada depois da aprovação (6 RF)
- Tela AvaliacaoCorporal — alterada depois da aprovação (3 RF)
- Aprovação dos RFs da capacidade execucao-de-treino — não aprovados (1 RF)
- Aprovação dos RFs da capacidade progresso — não aprovados (1 RF)
- Aprovação dos casos de teste da capacidade execucao-de-treino — não aprovados (1 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-19 | 49 / 51 | 96.1% | 6 | [2026-12-19-auditoria.html](auditorias/2026-12-19-auditoria.html) |
| 2026-12-13 | 47 / 47 | 100.0% | 0 | [2026-12-13-auditoria.html](auditorias/2026-12-13-auditoria.html) |
| 2026-12-12 | 47 / 47 | 100.0% | 0 | [2026-12-12-auditoria.html](auditorias/2026-12-12-auditoria.html) |
| 2026-12-11 | 47 / 47 | 100.0% | 0 | [2026-12-11-auditoria.html](auditorias/2026-12-11-auditoria.html) |
| 2026-12-10 | 47 / 47 | 100.0% | 0 | [2026-12-10-auditoria.html](auditorias/2026-12-10-auditoria.html) |
| 2026-12-09 | 0 / 45 | 0.0% | 22 | [2026-12-09-auditoria.html](auditorias/2026-12-09-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-19-r28](revisoes/2026-12-19-r28/) | 2026-12-19 | — | — | — | — | — |
| [2026-12-17-r26](revisoes/2026-12-17-r26/) | 2026-12-17 | 2026-12-17 | Guilherme | 2 | 0 | 1 |
| [2026-12-16-r25](revisoes/2026-12-16-r25/) | 2026-12-16 | 2026-12-16 | Guilherme | 1 | 0 | -1 |
| [2026-12-16-r24](revisoes/2026-12-16-r24/) | 2026-12-16 | 2026-12-16 | Guilherme | 2 | 0 | -2 |
| [2026-12-16-r23](revisoes/2026-12-16-r23/) | 2026-12-16 | 2026-12-16 | Guilherme | 31 | 0 | 6 |
| [2026-12-15-r22](revisoes/2026-12-15-r22/) | 2026-12-15 | 2026-12-16 | Guilherme | 9 | 0 | 0 |
| [2026-12-15-r21](revisoes/2026-12-15-r21/) | 2026-12-15 | — | — | — | — | — |
| [2026-12-15-r20](revisoes/2026-12-15-r20/) | 2026-12-15 | 2026-12-15 | Guilherme | 1 | 0 | 1 |
| [2026-12-14-r19](revisoes/2026-12-14-r19/) | 2026-12-14 | 2026-12-14 | Guilherme | 2 | 0 | 0 |
| [2026-12-14-r18](revisoes/2026-12-14-r18/) | 2026-12-14 | 2026-12-14 | Guilherme | 1 | 0 | 0 |
| [2026-12-14-r17](revisoes/2026-12-14-r17/) | 2026-12-14 | 2026-12-14 | Guilherme | 1 | 0 | 0 |
| [2026-12-13-r16](revisoes/2026-12-13-r16/) | 2026-12-13 | 2026-12-13 | Guilherme | 47 | 0 | 0 |
| [2026-12-13-r15](revisoes/2026-12-13-r15/) | 2026-12-13 | 2026-12-13 | Guilherme | 2 | 0 | 0 |
| [2026-12-12-r13](revisoes/2026-12-12-r13/) | 2026-12-12 | 2026-12-13 | Guilherme | 5 | 0 | 0 |
| [2026-12-12-r12](revisoes/2026-12-12-r12/) | 2026-12-12 | 2026-12-12 | Guilherme | 7 | 0 | 0 |
| [2026-12-12-r11](revisoes/2026-12-12-r11/) | 2026-12-12 | 2026-12-12 | Guilherme | 10 | 0 | 0 |
| [2026-12-12-r10](revisoes/2026-12-12-r10/) | 2026-12-12 | 2026-12-12 | Guilherme | 5 | 0 | 0 |
| [2026-12-12-r09](revisoes/2026-12-12-r09/) | 2026-12-12 | 2026-12-12 | Guilherme | 9 | 0 | 0 |
| [2026-12-11-r08](revisoes/2026-12-11-r08/) | 2026-12-11 | 2026-12-11 | Guilherme | 1 | 0 | 0 |
| [2026-12-11-r07](revisoes/2026-12-11-r07/) | 2026-12-11 | 2026-12-11 | Guilherme | 9 | 0 | 0 |
| [2026-12-10-r06](revisoes/2026-12-10-r06/) | 2026-12-10 | 2026-12-10 | Guilherme | 2 | 0 | 0 |
| [2026-12-10-r06](revisoes/2026-12-10-r06/) | 2026-12-10 | 2026-12-10 | Guilherme | 2 | 0 | 0 |
| [2026-12-10-r05](revisoes/2026-12-10-r05/) | 2026-12-10 | 2026-12-10 | Guilherme | 4 | 0 | 0 |
| [2026-12-10-r04](revisoes/2026-12-10-r04/) | 2026-12-10 | 2026-12-10 | Guilherme | 1 | 0 | 0 |
| [2026-12-10-r04](revisoes/2026-12-10-r04/) | 2026-12-10 | 2026-12-10 | Guilherme | 1 | 0 | 0 |
| [2026-12-10-r03](revisoes/2026-12-10-r03/) | 2026-12-10 | 2026-12-10 | Guilherme | 11 | 0 | 0 |
| [2026-12-09-r02](revisoes/2026-12-09-r02/) | 2026-12-09 | 2026-12-10 | Guilherme | 65 | 2 | 0 |
| [2026-12-09-r01](revisoes/2026-12-09-r01/) | 2026-12-09 | 2026-12-09 | Guilherme | 28 | 4 | 77 |

<!-- gerado:fim -->
