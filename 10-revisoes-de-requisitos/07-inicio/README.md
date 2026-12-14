---
id: REV-INI
status: ativo
deriva_de: [01-requisitos-funcionais/07-inicio, 10-revisoes-de-requisitos/README.md]
afeta: [01-requisitos-funcionais/07-inicio, 05-design, 03-arquitetura/01-sistema/02-decisoes-adr]
atualizado: 2026-12-13
---

# Revisões — 07-inicio (`07-inicio`)

Registro das auditorias de prontidão e das rodadas de revisão holística do módulo [`01-requisitos-funcionais/07-inicio`](../../01-requisitos-funcionais/07-inicio/README.md). Processo e comandos: [`../README.md`](../README.md).

- `estado.json`: última decisão de cada item (RF, pergunta, ADR, componente, tela, fluxo), com o histórico e o hash do conteúdo revisado.
- `auditorias/`: um HTML e um JSON por data (o JSON alimenta a evolução).
- `revisoes/AAAA-MM-DD-rNN/`: `revisao.html` gerado para a rodada, `decisoes.json` exportado da página e `resumo.md`.

<!-- gerado:inicio -->

_Seção gerada por `revisao_requisitos.py` em 2026-12-13T23:55:51. Não edite à mão._

## Prontidão atual (2026-12-13)

**9 de 14 RFs prontos para desenvolvimento (64.3%)**; 4 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 14 | 14 | 0 |
| Pergunta em aberto | 11 | 3 | 0 |
| ADR | 4 | 3 | 0 |
| Componente | 12 | 12 | 0 |
| Tela | 1 | 1 | 0 |

Principais bloqueios:

- ADR-0070 — Preferências do membro no servidor — proposto (5 RF)
- INI-P-10 — O passo "Falar com o assistente" (`RN-INI-PASSOS-002`) é feito quando há uma conversa do m — a confirmar (1 RF)
- INI-P-11 — De 0h até 4h a janela é a do lanche da noite (`RN-INI-RESUMO-003`). Vale o lanche da noite — a confirmar (1 RF)
- Telas da capacidade atalhos (não desenhadas) — ausentes (1 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-13 | 9 / 14 | 64.3% | 2 | [2026-12-13-auditoria.html](auditorias/2026-12-13-auditoria.html) |
| 2026-12-10 | 0 / 14 | 0.0% | 7 | [2026-12-10-auditoria.html](auditorias/2026-12-10-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-13-r07](revisoes/2026-12-13-r07/) | 2026-12-13 | — | — | — | — | — |
| [2026-12-13-r06](revisoes/2026-12-13-r06/) | 2026-12-13 | 2026-12-13 | Guilherme | 3 | 0 | 0 |
| [2026-12-13-r05](revisoes/2026-12-13-r05/) | 2026-12-13 | 2026-12-13 | Guilherme | 14 | 0 | 0 |
| [2026-12-11-r04](revisoes/2026-12-11-r04/) | 2026-12-11 | 2026-12-11 | Guilherme | 5 | 0 | 0 |
| [2026-12-10-r03](revisoes/2026-12-10-r03/) | 2026-12-10 | — | — | — | — | — |
| [2026-12-10-r02](revisoes/2026-12-10-r02/) | 2026-12-10 | 2026-12-10 | Guilherme | 18 | 2 | 0 |
| [2026-12-10-r01](revisoes/2026-12-10-r01/) | 2026-12-10 | 2026-12-10 | Guilherme | 17 | 3 | 0 |

<!-- gerado:fim -->
