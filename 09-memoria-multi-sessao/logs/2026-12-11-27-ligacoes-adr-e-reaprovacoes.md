---
id: MEM-LOG-2026-12-11-27
iteracao: 27
status: ativo
data: 2026-12-11
executado_por: agente (Claude Opus 5.5)
pedido: pedidos do responsável na thread do projeto (2026-12-11), sem prompt bruto em 98-prompt
atualizado: 2026-12-11
resumo: "Ligações RF → ADR (`_ligacoes-adr` r01: 39 RFs; `n/a (decidido em …)` aceito pela auditoria); ADR-0042 aprovado; reaprovação dos itens invalidados no 00 (r04, módulo aprovado), 01 (r05, 44/44 prontos) e 07 (r04)"
---

# Iteração 27 — Ligações RF → ADR e reaprovação dos itens invalidados (00, 01, 07)

## Pedido

Gerar uma revisão dos RFs sem nenhum ADR ligado na matriz de rastreabilidade e, depois, rodadas para reaprovar os itens que mudaram depois de aprovados nos módulos 00-compartilhado, 01-identidade-e-familia e 07-inicio.

## O que foi feito

| Pasta | Mudança |
|---|---|
| `10-revisoes-de-requisitos/_ligacoes-adr` | Nova rodada 2026-12-11-r01 (39 RFs sem ADR), gerada por `_ferramentas/gerar.py` a partir de `sugestoes-2026-12-11-r01.json`, reusando o `revisao_requisitos.py`; 39 aprovadas e registradas |
| `06-qualidade/rastreabilidade` | Coluna ADR: 28 RFs com os ADRs aprovados; 11 com `n/a (decidido em 2026-12-11, _ligacoes-adr r01)` |
| `10-revisoes-de-requisitos/_ferramentas` | A auditoria trata `n/a (decidido em …)` na coluna ADR como "não se aplica", sem aviso; README atualizado |
| `10-revisoes-de-requisitos/00-compartilhado` | Rodada r04: MOD-APP, CAP-APP-DADOS, `RF-APP-DADOS-001` a `-005`, ART-TEXTOS e ADR-0042 aprovados |
| `10-revisoes-de-requisitos/01-identidade-e-familia` | Rodada r05: telas Compartilhar, Convite, FamiliaAdaptativa, MembroPendente e PerfilAdulto (de volta a `3-aprovado`) e ART-TEXTOS aprovados |
| `10-revisoes-de-requisitos/07-inicio` | Rodada r04: CAP-INI-RESUMO, `RF-INI-RESUMO-001` e `-003`, ART-TEXTOS e ADR-0042 aprovados |
| `03-arquitetura/.../02-decisoes-adr` | ADR-0042 aprovado (front matter e índice) |
| `01-requisitos-funcionais/00-compartilhado` | MOD-APP e CAP-APP-DADOS com `status: aprovado` |

## Decisões

| Decisão | Quem decidiu | Onde está registrada |
|---|---|---|
| 39 ligações RF → ADR (28 com ADR, 11 sem ADR aplicável) | Responsável | `10-revisoes-de-requisitos/_ligacoes-adr/2026-12-11-r01/decisoes.json` |
| ADR-0042 aprovado | Responsável | rodadas r04 do 00 e do 07 |
| Reaprovação dos itens invalidados do 00, 01 e 07 | Responsável | `decisoes.json` das rodadas 00 r04, 01 r05, 07 r04 |

## Prontidão

00-compartilhado 0/15 (falta "Tela desenhada"); 01-identidade-e-familia 44/44; 07-inicio 0/14 (falta "Tela desenhada"; 3 RFs com contratos pendentes no catálogo).

## Perguntas em aberto

- As perguntas invalidadas (APP-P-01 a 04, 06 a 08 e INI-P-04 a 09) mudaram depois de decididas e não entraram nas rodadas, porque continuam como decididas nos documentos. Falta confirmar se as mudanças pedem nova decisão.
- 00-compartilhado não tem linha em `decisoes-adiadas.md`; a aprovação do módulo ficou registrada só no README e no `estado.json`.

## Próximos passos sugeridos

- Desenhar as telas que faltam do 00 e do 07.
- Revalidar os 13 RFs `automatizado` do 01 marcados pelo `validacao.py impacto`.
