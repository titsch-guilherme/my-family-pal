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

_Seção gerada por `revisao_requisitos.py` em 2026-12-13T22:19:53. Não edite à mão._

## Prontidão atual (2026-12-13)

**31 de 63 RFs prontos para desenvolvimento (49.2%)**; 19 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 63 | 52 | 0 |
| Pergunta em aberto | 21 | 21 | 0 |
| ADR | 20 | 17 | 0 |
| Componente | 18 | 18 | 0 |
| Tela | 14 | 14 | 0 |
| Fluxo | 4 | 4 | 0 |

Principais bloqueios:

- ADR-0015 — Identidade com Amazon Cognito, Google federado e claims de família — alterado depois da aprovação (20 RF)
- Aprovação dos RFs da capacidade autenticacao-email-senha — não aprovados (9 RF)
- Aprovação dos casos de teste da capacidade autenticacao-email-senha — não aprovados (9 RF)
- Telas da capacidade autenticacao-email-senha (não desenhadas) — ausentes (9 RF)
- ADR-0066 — E2E caixa preta contra o ambiente real e login de teste por e-mail e senha — alterado depois da aprovação (4 RF)
- RF-IDF-TESTE-002 — Conta de teste entra pelo login de e-mail e senha do produto — alterado depois da aprovação (1 RF)
- RF-IDF-TESTE-003 — Contas de teste só em dev e só com o toggle ligado — alterado depois da aprovação (1 RF)
- Casos de teste de RF-IDF-TESTE-002 — alterados depois da aprovação (1 RF)
- Casos de teste de RF-IDF-TESTE-003 — alterados depois da aprovação (1 RF)
- RF-IDF-SENHA-001: linha na matriz de rastreabilidade — ausente (1 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-13 | 53 / 54 | 98.1% | 1 | [2026-12-13-auditoria.html](auditorias/2026-12-13-auditoria.html) |
| 2026-12-08 | 44 / 44 | 100.0% | 0 | [2026-12-08-auditoria.html](auditorias/2026-12-08-auditoria.html) |
| 2026-12-07 | 0 / 44 | 0.0% | 52 | [2026-12-07-auditoria.html](auditorias/2026-12-07-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-13-r24](revisoes/2026-12-13-r24/) | 2026-12-13 | — | — | — | — | — |
| [2026-12-13-r21](revisoes/2026-12-13-r21/) | 2026-12-13 | 2026-12-13 | Guilherme | 1 | 0 | 0 |
| [2026-12-13-r20](revisoes/2026-12-13-r20/) | 2026-12-13 | 2026-12-13 | Guilherme | 2 | 0 | 0 |
| [2026-12-13-r19](revisoes/2026-12-13-r19/) | 2026-12-13 | 2026-12-13 | Guilherme | 54 | 0 | 0 |
| [2026-12-13-r17](revisoes/2026-12-13-r17/) | 2026-12-13 | 2026-12-13 | — | 8 | 0 | 0 |
| [2026-12-13-r16](revisoes/2026-12-13-r16/) | 2026-12-13 | — | — | — | — | — |
| [2026-12-13-r15](revisoes/2026-12-13-r15/) | 2026-12-13 | 2026-12-13 | Guilherme | 1 | 0 | 0 |
| [2026-12-13-r14](revisoes/2026-12-13-r14/) | 2026-12-13 | 2026-12-13 | Guilherme | 2 | 0 | 0 |
| [2026-12-12-r11](revisoes/2026-12-12-r11/) | 2026-12-12 | 2026-12-13 | Guilherme | 14 | 0 | 0 |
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
