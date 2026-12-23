---
id: REV-LND
status: ativo
deriva_de: [01-requisitos-funcionais/06-landing-page, 10-revisoes-de-requisitos/README.md]
afeta: [01-requisitos-funcionais/06-landing-page, 05-design, 03-arquitetura/01-sistema/02-decisoes-adr]
atualizado: 2026-12-23
---

# Revisões — 06-landing-page (`06-landing-page`)

Registro das auditorias de prontidão e das rodadas de revisão holística do módulo [`01-requisitos-funcionais/06-landing-page`](../../01-requisitos-funcionais/06-landing-page/README.md). Processo e comandos: [`../README.md`](../README.md).

- `estado.json`: última decisão de cada item (RF, pergunta, ADR, componente, tela, fluxo), com o histórico e o hash do conteúdo revisado.
- `auditorias/`: um HTML e um JSON por data (o JSON alimenta a evolução).
- `revisoes/AAAA-MM-DD-rNN/`: `revisao.html` gerado para a rodada, `decisoes.json` exportado da página e `resumo.md`.

<!-- gerado:inicio -->

_Seção gerada por `revisao_requisitos.py` em 2026-12-23T18:17:30. Não edite à mão._

## Prontidão atual (2026-12-23)

**37 de 42 RFs prontos para desenvolvimento (88.1%)**; 1 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 42 | 42 | 0 |
| Pergunta em aberto | 13 | 13 | 0 |
| ADR | 14 | 13 | 0 |
| Componente | 21 | 21 | 0 |
| Tela | 7 | 7 | 0 |
| Fluxo | 3 | 3 | 0 |

Principais bloqueios:

- ADR-0037 — Lista de espera da landing: serviço próprio (`servico-lista-de-espera`), duplo opt-in com Amazon SES e inscrição sem data de vencimento — alterado depois da aprovação (5 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-14 | 37 / 42 | 88.1% | 1 | [2026-12-14-auditoria.html](auditorias/2026-12-14-auditoria.html) |
| 2026-12-11 | 42 / 42 | 100.0% | 0 | [2026-12-11-auditoria.html](auditorias/2026-12-11-auditoria.html) |
| 2026-12-09 | 42 / 42 | 100.0% | 0 | [2026-12-09-auditoria.html](auditorias/2026-12-09-auditoria.html) |
| 2026-12-08 | 0 / 42 | 0.0% | 65 | [2026-12-08-auditoria.html](auditorias/2026-12-08-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-23-r05](revisoes/2026-12-23-r05/) | 2026-12-23 | — | — | — | — | — |
| [2026-12-13-r04](revisoes/2026-12-13-r04/) | 2026-12-13 | 2026-12-13 | Guilherme | 42 | 0 | 1 |
| [2026-12-11-r03](revisoes/2026-12-11-r03/) | 2026-12-11 | 2026-12-11 | Guilherme | 7 | 0 | 0 |
| [2026-12-08-r02](revisoes/2026-12-08-r02/) | 2026-12-08 | 2026-12-09 | Guilherme Titschkoski | 105 | 0 | 0 |
| [2026-12-08-r01](revisoes/2026-12-08-r01/) | 2026-12-08 | 2026-12-08 | — | 102 | 2 | 0 |

<!-- gerado:fim -->
