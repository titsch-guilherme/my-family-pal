---
id: REV-APP
status: ativo
deriva_de: [01-requisitos-funcionais/00-compartilhado, 10-revisoes-de-requisitos/README.md]
afeta: [01-requisitos-funcionais/00-compartilhado, 05-design, 03-arquitetura/01-sistema/02-decisoes-adr]
atualizado: 2026-12-10
---

# Revisões — 00-compartilhado (`00-compartilhado`)

Registro das auditorias de prontidão e das rodadas de revisão holística do módulo [`01-requisitos-funcionais/00-compartilhado`](../../01-requisitos-funcionais/00-compartilhado/README.md). Processo e comandos: [`../README.md`](../README.md).

- `estado.json`: última decisão de cada item (RF, pergunta, ADR, componente, tela, fluxo), com o histórico e o hash do conteúdo revisado.
- `auditorias/`: um HTML e um JSON por data (o JSON alimenta a evolução).
- `revisoes/AAAA-MM-DD-rNN/`: `revisao.html` gerado para a rodada, `decisoes.json` exportado da página e `resumo.md`.

<!-- gerado:inicio -->

_Seção gerada por `revisao_requisitos.py` em 2026-12-10T12:30:39. Não edite à mão._

## Prontidão atual (2026-12-10)

**0 de 9 RFs prontos para desenvolvimento (0.0%)**; 8 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 9 | 0 | 0 |
| Pergunta em aberto | 6 | 0 | 0 |
| ADR | 2 | 2 | 0 |

Principais bloqueios:

- Aprovação dos RFs da capacidade navegacao-principal — não aprovados (9 RF)
- Telas da capacidade navegacao-principal (não desenhadas) — ausentes (9 RF)
- APP-P-01 — O que acontece ao tocar no destino que já está ativo? — a confirmar (1 RF)
- APP-P-02 — O "voltar" do Android na tela raiz de um destino fecha o app ou leva ao Início? — a confirmar (1 RF)
- APP-P-03 — Alimentação tem seções, como Saúde? Quais e em que ordem? — a confirmar (1 RF)
- APP-P-04 — Qual o endereço de cada destino no `web-app`? Alimentação e Saúde têm rota própria? — a confirmar (1 RF)
- APP-P-06 — Onde ficam o próprio perfil e a conta (sair, excluir conta, idioma)? — a confirmar (1 RF)
- APP-P-05 — Onde entram os módulos futuros (calendário, tarefas, tarefas domésticas, medicação, plano  — a confirmar (0 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-10 | 0 / 9 | 0.0% | 8 | [2026-12-10-auditoria.html](auditorias/2026-12-10-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-10-r01](revisoes/2026-12-10-r01/) | 2026-12-10 | — | — | — | — | — |

<!-- gerado:fim -->
