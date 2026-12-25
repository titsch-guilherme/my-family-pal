---
id: MEM-LOG-2026-12-07-12
iteracao: 12
status: ativo
data: 2026-12-07
executado_por: Claude (Opus 5.5)
pedido: 98-prompt/2026-12-08-005-revisao-estruturada-requisitos.md
atualizado: 2026-12-07
resumo: "Skills de auditoria e revisão holística de requisitos (`10-revisoes-de-requisitos`)"
---

# Iteração 12 — Auditoria e revisão holística de requisitos

## Pedido

A revisão de um requisito estava fragmentada entre RF, ADRs, telas e componentes do design system, sem visão de o que está aprovado e o que falta. O responsável pediu duas skills, ambas a partir de um módulo de `01-requisitos-funcionais`: (1) auditoria com HTML de rastreabilidade do que falta para o módulo ir para desenvolvimento; (2) revisão holística num único HTML, granular, com aprovação, rejeição e feedback por item; e uma pasta nova para guardar as revisões e o progresso. Prompt bruto em [`98-prompt/2026-12-08-005-revisao-estruturada-requisitos.md`](../../98-prompt/2026-12-08-005-revisao-estruturada-requisitos.md).

## O que foi feito

| Onde | Mudança |
|---|---|
| `10-revisoes-de-requisitos/` | Nova pasta (registro): README com processo, critérios de prontidão, fontes de cada ligação e estrutura; `_ferramentas/revisao_requisitos.py` (stdlib) com `auditar`, `revisar`, `registrar [--propagar]` e `coletar` |
| `10-revisoes-de-requisitos/01-identidade-e-familia/` | Auditoria inicial (0 de 44 RFs prontos; 52 artefatos bloqueando) e rodada `2026-12-07-r01` gerada, aguardando o responsável |
| `.claude/skills/` | `auditar-requisito` e `revisar-requisito` |
| `AGENTS.md`, `README.md` | Pasta nova nos mapas e no fluxo de etapas |

## Decisões

| Decisão | Quem decidiu | Onde está registrada |
|---|---|---|
| Pasta de topo `10-revisoes-de-requisitos` com nível de registro (não define requisito; decisões propagadas para a casa do artefato) | Responsável pediu a pasta; nome e nível propostos pelo Claude | `10-revisoes-de-requisitos/README.md`, `AGENTS.md` §2/§3 |
| Decisões ficam no navegador e são exportadas em `decisoes.json`; `estado.json` guarda decisão e hash do conteúdo revisado; mudança depois da decisão invalida a aprovação | Proposto pelo Claude | `10-revisoes-de-requisitos/README.md` |
| Propagação só com confirmação; design movido pelo `design_status.py` (mantém a regra de dependência) | Proposto pelo Claude | `.claude/skills/revisar-requisito/SKILL.md` |

## Achados da primeira auditoria (01-identidade-e-familia)

- Nenhum RF aprovado (revisão do módulo adiada, ADI-003) e nenhum componente, tela ou fluxo em `3-aprovado/`.
- Nenhum schema em `codigo/contratos/<servico>/` (35 RFs dependem de contratos já catalogados).
- 7 RFs dependem de sugestões ainda a confirmar; 3 RFs com interface sem tela; 2 RFs sem linha na matriz.

## Pendências

- O responsável fazer a rodada `r01` e exportar `decisoes.json`; depois `registrar` e, com OK, `--propagar`.
- Primeira auditoria dos módulos 02 a 05 quando forem revisados.
