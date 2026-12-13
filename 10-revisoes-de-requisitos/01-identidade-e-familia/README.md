---
id: REV-IDF
status: ativo
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 10-revisoes-de-requisitos/README.md]
afeta: [01-requisitos-funcionais/01-identidade-e-familia, 05-design, 03-arquitetura/01-sistema/02-decisoes-adr]
atualizado: 2026-12-13
---

# Revisões — 01-identidade-e-familia (`01-identidade-e-familia`)

Registro das auditorias de prontidão e das rodadas de revisão holística do módulo [`01-requisitos-funcionais/01-identidade-e-familia`](../../01-requisitos-funcionais/01-identidade-e-familia/README.md). Processo e comandos: [`../README.md`](../README.md).

- `estado.json`: última decisão de cada item (RF, pergunta, ADR, componente, tela, fluxo), com o histórico e o hash do conteúdo revisado.
- `auditorias/`: um HTML e um JSON por data (o JSON alimenta a evolução).
- `revisoes/AAAA-MM-DD-rNN/`: `revisao.html` gerado para a rodada, `decisoes.json` exportado da página e `resumo.md`.

<!-- gerado:inicio -->

_Seção gerada por `revisao_requisitos.py` em 2026-12-13T08:21:53. Não edite à mão._

## Prontidão atual (2026-12-13)

**40 de 50 RFs prontos para desenvolvimento (80.0%)**; 15 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 50 | 44 | 0 |
| Pergunta em aberto | 21 | 18 | 0 |
| ADR | 15 | 15 | 0 |
| Componente | 18 | 17 | 0 |
| Tela | 14 | 10 | 0 |
| Fluxo | 4 | 4 | 0 |

Principais bloqueios:

- Aprovação dos RFs da capacidade sobre-o-app — não aprovados (6 RF)
- Componente Accordion — alterado depois da aprovação (6 RF)
- Tela SobreApp — em revisão (6 RF)
- Tela Familia — alterada depois da aprovação (4 RF)
- Tela FamiliaAdaptativa — alterada depois da aprovação (2 RF)
- Tela InicioDependente — alterada depois da aprovação (2 RF)
- IDF-P-19 — O que a lista de perguntas frequentes oferece quando a resposta não basta? — a confirmar (1 RF)
- IDF-P-20 — O conteúdo das perguntas frequentes vai dentro do app (catálogo de textos, muda a cada ver — a confirmar (1 RF)
- IDF-P-21 — Como cada plataforma gera a lista de licenças no build? — a confirmar (1 RF)
- RF-IDF-SOBRE-001: linha na matriz de rastreabilidade — ausente (1 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-08 | 44 / 44 | 100.0% | 0 | [2026-12-08-auditoria.html](auditorias/2026-12-08-auditoria.html) |
| 2026-12-07 | 0 / 44 | 0.0% | 52 | [2026-12-07-auditoria.html](auditorias/2026-12-07-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-13-r11](revisoes/2026-12-13-r11/) | 2026-12-13 | — | — | — | — | — |
| [2026-12-13-r11](revisoes/2026-12-13-r11/) | 2026-12-13 | — | — | — | — | — |
| [2026-12-11-r10](revisoes/2026-12-11-r10/) | 2026-12-11 | 2026-12-11 | Guilherme | 1 | 0 | 0 |
| [2026-12-11-r09](revisoes/2026-12-11-r09/) | 2026-12-11 | 2026-12-11 | Guilherme | 1 | 0 | 0 |
| [2026-12-11-r08](revisoes/2026-12-11-r08/) | 2026-12-11 | 2026-12-11 | Guilherme | 1 | 0 | 0 |
| [2026-12-11-r07](revisoes/2026-12-11-r07/) | 2026-12-11 | 2026-12-11 | Guilherme | 1 | 0 | 0 |
| [2026-12-11-r06](revisoes/2026-12-11-r06/) | 2026-12-11 | 2026-12-11 | Guilherme | 5 | 0 | 0 |
| [2026-12-11-r05](revisoes/2026-12-11-r05/) | 2026-12-11 | 2026-12-11 | Guilherme | 6 | 0 | 0 |
| [2026-12-11-r04](revisoes/2026-12-11-r04/) | 2026-12-11 | 2026-12-11 | Guilherme | 6 | 0 | 0 |
| [2026-12-10-r03](revisoes/2026-12-10-r03/) | 2026-12-10 | 2026-12-10 | Guilherme Titschkoski | 2 | 0 | 0 |
| [2026-12-08-r02](revisoes/2026-12-08-r02/) | 2026-12-08 | 2026-12-08 | Guilherme Titschkoski | 111 | 0 | 0 |
| [2026-12-07-r01](revisoes/2026-12-07-r01/) | 2026-12-07 | 2026-12-08 | Guilherme Titschkoski | 92 | 17 | 0 |

<!-- gerado:fim -->
