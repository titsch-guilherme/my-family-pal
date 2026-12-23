---
id: REV-INI
status: ativo
deriva_de: [01-requisitos-funcionais/07-inicio, 10-revisoes-de-requisitos/README.md]
afeta: [01-requisitos-funcionais/07-inicio, 05-design, 03-arquitetura/01-sistema/02-decisoes-adr]
atualizado: 2026-12-22
---

# Revisões — 07-inicio (`07-inicio`)

Registro das auditorias de prontidão e das rodadas de revisão holística do módulo [`01-requisitos-funcionais/07-inicio`](../../01-requisitos-funcionais/07-inicio/README.md). Processo e comandos: [`../README.md`](../README.md).

- `estado.json`: última decisão de cada item (RF, pergunta, ADR, componente, tela, fluxo), com o histórico e o hash do conteúdo revisado.
- `auditorias/`: um HTML e um JSON por data (o JSON alimenta a evolução).
- `revisoes/AAAA-MM-DD-rNN/`: `revisao.html` gerado para a rodada, `decisoes.json` exportado da página e `resumo.md`.

<!-- gerado:inicio -->

_Seção gerada por `revisao_requisitos.py` em 2026-12-22T21:34:43. Não edite à mão._

## Prontidão atual (2026-12-22)

**1 de 27 RFs prontos para desenvolvimento (3.7%)**; 20 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 27 | 22 | 0 |
| Pergunta em aberto | 26 | 11 | 0 |
| ADR | 6 | 6 | 0 |
| Componente | 16 | 16 | 0 |
| Tela | 2 | 0 | 0 |

Principais bloqueios:

- Tela InicioPainel — alterada depois da aprovação (18 RF)
- Tela Inicio — alterada depois da aprovação (13 RF)
- INI-P-25 — O que acontece com os requisitos do Início atual que o painel contradiz (`RF-INI-PASSOS-00 — a confirmar (2 RF)
- INI-P-18 — O plano **por estrutura** (o modelo padrão) tem dias livres. Quando "hoje" é dia de treino — a confirmar (1 RF)
- INI-P-19 — A sequência olha dias passados. O que vale quando o plano mudou depois, ou quando o regist — a confirmar (1 RF)
- INI-P-21 — Onde fica guardado o **recorde** da sequência? (PQ-429) — a confirmar (1 RF)
- INI-P-22 — O treino que outro membro está fazendo agora aparece como "Em andamento"? (PQ-430) — a confirmar (1 RF)
- INI-P-23 — Tocar em "Semana de treinos" abriria um histórico de treinos, tela que não existe. Para on — a confirmar (1 RF)
- INI-P-24 — Dia completo e Sequência dependem de Alimentação e de Saúde. O que mostram quando uma falh — a confirmar (1 RF)
- INI-P-26 — A tela de exemplo mostrava "4 de 9 receitas", mas o guia do cardápio pede 2 + 3 + 2. Qual  — a confirmar (1 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-22 | 9 / 27 | 33.3% | 19 | [2026-12-22-auditoria.html](auditorias/2026-12-22-auditoria.html) |
| 2026-12-20 | 27 / 27 | 100.0% | 0 | [2026-12-20-auditoria.html](auditorias/2026-12-20-auditoria.html) |
| 2026-12-14 | 14 / 14 | 100.0% | 0 | [2026-12-14-auditoria.html](auditorias/2026-12-14-auditoria.html) |
| 2026-12-13 | 9 / 14 | 64.3% | 2 | [2026-12-13-auditoria.html](auditorias/2026-12-13-auditoria.html) |
| 2026-12-10 | 0 / 14 | 0.0% | 7 | [2026-12-10-auditoria.html](auditorias/2026-12-10-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-22-r11](revisoes/2026-12-22-r11/) | 2026-12-22 | — | — | — | — | — |
| [2026-12-20-r10](revisoes/2026-12-20-r10/) | 2026-12-20 | 2026-12-20 | Guilherme | 38 | 0 | 0 |
| [2026-12-20-r09](revisoes/2026-12-20-r09/) | 2026-12-20 | — | — | — | — | — |
| [2026-12-14-r08](revisoes/2026-12-14-r08/) | 2026-12-14 | 2026-12-14 | Guilherme | 2 | 0 | 0 |
| [2026-12-13-r07](revisoes/2026-12-13-r07/) | 2026-12-13 | 2026-12-14 | Guilherme | 4 | 0 | 0 |
| [2026-12-13-r06](revisoes/2026-12-13-r06/) | 2026-12-13 | 2026-12-13 | Guilherme | 3 | 0 | 0 |
| [2026-12-13-r05](revisoes/2026-12-13-r05/) | 2026-12-13 | 2026-12-13 | Guilherme | 14 | 0 | 0 |
| [2026-12-11-r04](revisoes/2026-12-11-r04/) | 2026-12-11 | 2026-12-11 | Guilherme | 5 | 0 | 0 |
| [2026-12-10-r03](revisoes/2026-12-10-r03/) | 2026-12-10 | — | — | — | — | — |
| [2026-12-10-r02](revisoes/2026-12-10-r02/) | 2026-12-10 | 2026-12-10 | Guilherme | 18 | 2 | 0 |
| [2026-12-10-r01](revisoes/2026-12-10-r01/) | 2026-12-10 | 2026-12-10 | Guilherme | 17 | 3 | 0 |

<!-- gerado:fim -->
