---
id: REV-APP
status: ativo
deriva_de: [01-requisitos-funcionais/00-compartilhado, 10-revisoes-de-requisitos/README.md]
afeta: [01-requisitos-funcionais/00-compartilhado, 05-design, 03-arquitetura/01-sistema/02-decisoes-adr]
atualizado: 2026-12-16
---

# Revisões — 00-compartilhado (`00-compartilhado`)

Registro das auditorias de prontidão e das rodadas de revisão holística do módulo [`01-requisitos-funcionais/00-compartilhado`](../../01-requisitos-funcionais/00-compartilhado/README.md). Processo e comandos: [`../README.md`](../README.md).

- `estado.json`: última decisão de cada item (RF, pergunta, ADR, componente, tela, fluxo), com o histórico e o hash do conteúdo revisado.
- `auditorias/`: um HTML e um JSON por data (o JSON alimenta a evolução).
- `revisoes/AAAA-MM-DD-rNN/`: `revisao.html` gerado para a rodada, `decisoes.json` exportado da página e `resumo.md`.

<!-- gerado:inicio -->

_Seção gerada por `revisao_requisitos.py` em 2026-12-16T17:30:53. Não edite à mão._

## Prontidão atual (2026-12-16)

**0 de 18 RFs prontos para desenvolvimento (0.0%)**; 14 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 18 | 16 | 0 |
| Pergunta em aberto | 16 | 3 | 0 |
| ADR | 9 | 6 | 0 |
| Componente | 19 | 16 | 0 |
| Tela | 3 | 0 | 0 |

Principais bloqueios:

- Componente ActionDock — alterado depois da aprovação (18 RF)
- Componente Sheet — alterado depois da aprovação (13 RF)
- Tela NavegacaoPrincipal — alterada depois da aprovação (11 RF)
- Componente Skeleton — alterado depois da aprovação (5 RF)
- Tela DadosEConexao — alterada depois da aprovação (5 RF)
- Aprovação dos RFs da capacidade teclado-e-folhas — não aprovados (2 RF)
- Aprovação dos casos de teste da capacidade teclado-e-folhas — não aprovados (2 RF)
- Tela TecladoEFolhas — em revisão (2 RF)
- APP-P-11 — Com o teclado aberto no treino, o que acontece com o painel de descanso? — a confirmar (1 RF)
- APP-P-12 — Fechar uma folha com algo digitado e não salvo deve perguntar antes? — a confirmar (1 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-16 | 0 / 18 | 0.0% | 14 | [2026-12-16-auditoria.html](auditorias/2026-12-16-auditoria.html) |
| 2026-12-14 | 14 / 15 | 93.3% | 1 | [2026-12-14-auditoria.html](auditorias/2026-12-14-auditoria.html) |
| 2026-12-10 | 0 / 15 | 0.0% | 4 | [2026-12-10-auditoria.html](auditorias/2026-12-10-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-16-r13](revisoes/2026-12-16-r13/) | 2026-12-16 | — | — | — | — | — |
| [2026-12-14-r12](revisoes/2026-12-14-r12/) | 2026-12-14 | 2026-12-14 | Guilherme | 2 | 0 | 0 |
| [2026-12-14-r11](revisoes/2026-12-14-r11/) | 2026-12-14 | 2026-12-14 | Guilherme | 7 | 0 | 0 |
| [2026-12-14-r11](revisoes/2026-12-14-r11/) | 2026-12-14 | 2026-12-14 | Guilherme | 7 | 0 | 0 |
| [2026-12-14-r11](revisoes/2026-12-14-r11/) | 2026-12-14 | 2026-12-14 | Guilherme | 7 | 0 | 0 |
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
