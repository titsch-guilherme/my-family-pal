---
id: REV-IDF
status: ativo
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 10-revisoes-de-requisitos/README.md]
afeta: [01-requisitos-funcionais/01-identidade-e-familia, 05-design, 03-arquitetura/01-sistema/02-decisoes-adr]
atualizado: 2026-12-17
---

# Revisões — 01-identidade-e-familia (`01-identidade-e-familia`)

Registro das auditorias de prontidão e das rodadas de revisão holística do módulo [`01-requisitos-funcionais/01-identidade-e-familia`](../../01-requisitos-funcionais/01-identidade-e-familia/README.md). Processo e comandos: [`../README.md`](../README.md).

- `estado.json`: última decisão de cada item (RF, pergunta, ADR, componente, tela, fluxo), com o histórico e o hash do conteúdo revisado.
- `auditorias/`: um HTML e um JSON por data (o JSON alimenta a evolução).
- `revisoes/AAAA-MM-DD-rNN/`: `revisao.html` gerado para a rodada, `decisoes.json` exportado da página e `resumo.md`.

<!-- gerado:inicio -->

_Seção gerada por `revisao_requisitos.py` em 2026-12-17T20:48:28. Não edite à mão._

## Prontidão atual (2026-12-17)

**35 de 65 RFs prontos para desenvolvimento (53.8%)**; 15 artefatos bloqueando.

| Tipo | Total | Aprovados | Rejeitados na revisão |
|---|---|---|---|
| Requisito | 65 | 62 | 0 |
| Pergunta em aberto | 31 | 24 | 0 |
| ADR | 22 | 20 | 0 |
| Componente | 19 | 18 | 0 |
| Tela | 19 | 17 | 0 |
| Fluxo | 4 | 4 | 0 |

Principais bloqueios:

- Componente Card — alterado depois da aprovação (30 RF)
- Tela PerfilAdulto — alterada depois da aprovação (12 RF)
- Aprovação dos RFs da capacidade cadastro-de-membros — não aprovados (2 RF)
- Aprovação dos casos de teste da capacidade cadastro-de-membros — não aprovados (2 RF)
- ADR-0082 — Idioma e unidades nas preferências do membro — proposto (2 RF)
- Tela FamiliaAdaptativa — alterada depois da aprovação (2 RF)
- IDF-P-25 — Onde ficam o idioma e as unidades, e de quem são? (PQ-395; responde PQ-208 e PQ-211) — a confirmar (1 RF)
- IDF-P-26 — Como o iPhone troca o idioma, se a Apple só permite a troca nos Ajustes do sistema? (PQ-39 — a confirmar (1 RF)
- IDF-P-27 — Quais grupos o modo granular separa? (PQ-397) — a confirmar (1 RF)
- IDF-P-31 — No perfil de outro adulto, "Remover da família" também vai para a zona de perigo? (PQ-400) — a confirmar (1 RF)

## Auditorias

| Data | RFs prontos | % | Bloqueios | Relatório |
|---|---|---|---|---|
| 2026-12-17 | 35 / 65 | 53.8% | 15 | [2026-12-17-auditoria.html](auditorias/2026-12-17-auditoria.html) |
| 2026-12-14 | 63 / 63 | 100.0% | 0 | [2026-12-14-auditoria.html](auditorias/2026-12-14-auditoria.html) |
| 2026-12-13 | 54 / 63 | 85.7% | 7 | [2026-12-13-auditoria.html](auditorias/2026-12-13-auditoria.html) |
| 2026-12-08 | 44 / 44 | 100.0% | 0 | [2026-12-08-auditoria.html](auditorias/2026-12-08-auditoria.html) |
| 2026-12-07 | 0 / 44 | 0.0% | 52 | [2026-12-07-auditoria.html](auditorias/2026-12-07-auditoria.html) |

## Rodadas de revisão

| Rodada | Gerada | Registrada | Revisor | Aprovados | Rejeitados | Pendentes |
|---|---|---|---|---|---|---|
| [2026-12-17-r27](revisoes/2026-12-17-r27/) | 2026-12-17 | — | — | — | — | — |
| [2026-12-17-portoes-e-casos-sem-e2e](revisoes/2026-12-17-portoes-e-casos-sem-e2e/) | 2026-12-17 | 2026-12-16 | Guilherme | 13 | 0 | 0 |
| [2026-12-13-r25](revisoes/2026-12-13-r25/) | 2026-12-13 | 2026-12-14 | Guilherme | 2 | 0 | 0 |
| [2026-12-13-r24](revisoes/2026-12-13-r24/) | 2026-12-13 | 2026-12-13 | Guilherme | 30 | 0 | 0 |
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
