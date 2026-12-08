---
id: REV-IDF
status: ativo
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 10-revisoes-de-requisitos/README.md]
afeta: [01-requisitos-funcionais/01-identidade-e-familia, 05-design, 03-arquitetura/01-sistema/02-decisoes-adr]
atualizado: 2026-12-08
---

# Revisões — 01-identidade-e-familia (`01-identidade-e-familia`)

Registro das auditorias de prontidão e das rodadas de revisão holística do módulo [`01-requisitos-funcionais/01-identidade-e-familia`](../../01-requisitos-funcionais/01-identidade-e-familia/README.md). Processo e comandos: [`../README.md`](../README.md).

- `estado.json`: última decisão de cada item (RF, pergunta, ADR, componente, tela, fluxo), com o histórico e o hash do conteúdo revisado.
- `auditorias/`: um HTML e um JSON por data (o JSON alimenta a evolução).
- `revisoes/AAAA-MM-DD-rNN/`: `revisao.html` gerado para a rodada, `decisoes.json` exportado da página e `resumo.md`.

<!-- gerado:inicio -->

_Seção gerada por `revisao_requisitos.py` em 2026-12-08T20:18:26. Não edite à mão._

## Prontidão atual (2026-12-08)

**1 de 44 RFs prontos para desenvolvimento (2.3%)**; 38 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 44 | 36 | 8 |
| Pergunta em aberto | 18 | 17 | 1 |
| ADR | 10 | 10 | 0 |
| Componente | 17 | 10 | 0 |
| Tela | 11 | 0 | 6 |
| Fluxo | 4 | 0 | 0 |

Principais bloqueios:

- Componente Button — alterado depois da aprovação (37 RF)
- Schemas JSON dos contratos em `codigo/contratos/<servico>/` — ausentes (35 RF)
- Componente Sheet — alterado depois da aprovação (31 RF)
- Componente Field — em revisão (26 RF)
- Componente IconButton — alterado depois da aprovação (26 RF)
- Componente Badge — alterado depois da aprovação (21 RF)
- Componente ProgressBar — alterado depois da aprovação (21 RF)
- Componente Card — alterado depois da aprovação (19 RF)
- Fluxo 02-adicionar-membro-e-convidar — em revisão (11 RF)
- Fluxo 01-entrada — em revisão (9 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-07 | 0 / 44 | 0.0% | 52 | [2026-12-07-auditoria.html](auditorias/2026-12-07-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-07-r01](revisoes/2026-12-07-r01/) | 2026-12-07 | 2026-12-08 | Guilherme Titschkoski | 92 | 17 | 0 |

<!-- gerado:fim -->
