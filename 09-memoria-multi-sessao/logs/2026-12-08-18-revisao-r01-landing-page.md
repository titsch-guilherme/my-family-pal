---
id: MEM-LOG-2026-12-08-18
iteracao: 18
status: ativo
data: 2026-12-08
executado_por: Claude (Opus 5.5), com dois agentes em paralelo (requisitos e código; design)
pedido: "faça o merge back da main (módulo 01 aprovado) e incorpore as decisões da r01 do 06-landing-page nos requisitos e no design"
atualizado: 2026-12-08
resumo: "Revisão r01 da landing incorporada: URLs e código em inglês (HARD), lista de espera antes do lançamento, `support@`, merge da main"
---

# Iteração 18: revisão r01 da landing incorporada

## O que foi feito

| Onde | Mudança |
|---|---|
| Merge da main | Módulo 01 aprovado, termo "Dependente", regras 11 (ActionDock) e 12 (quatro tamanhos), 42 schemas de `family` (os da main prevalecem). |
| `10-revisoes-de-requisitos/06-landing-page` | r01 registrada e propagada (102 aprovados, 2 rejeitados); `rebasear` para a nova normalização de hash. |
| Retrabalho (CAP-LND-LEGAL e RF-LND-LEGAL-004 rejeitados) | URLs em inglês (`/features/`, `/privacy/`, `/terms/`, `/delete-account/`, pt-BR em `/pt-br/`), âncoras em inglês; regra HARD de código e URLs em inglês (AGENTS.md, RNF-I18N-010, RNF-MANUT-015); rotas do `codigo/apps/landing-page` em inglês. |
| Perguntas LND-P-01 a 13 | Decididas (ata `08-governanca/atas-e-decisoes/2026-12-08-revisao-r01-landing-page.md`): landing lança antes do app no modo lista de espera, inscrição sem vencimento, aviso de lançamento vira requisito futuro (PQ-238); contato `support@my-family-pal.com`. |
| Design da landing | URLs, âncoras, "Dependente", `support@`, modo lista de espera como padrão, `?size=` nos quatro tamanhos, ActionDock nas páginas de tarefa. |

## Pendências

Itens aprovados que mudaram perderam a aprovação e voltam na r02. ADR-0037 foi ajustado depois de aprovado (anotado no ADR e na ata). Pontos a confirmar em `05-design/telas/landing-page.md` (dock nas páginas de marketing, envio no dock, remetente `lista@`).

## Rodada r02 gerada

`reabrir 06-landing-page --propagar` voltou para `proposto` os RFs, capacidades e módulo alterados e para `2-em-revisao` os componentes da landing. Os componentes compartilhados aprovados no módulo 01 (Avatar, Badge, Banner, Button, Card, Checkbox, Field, IconButton, ListItem, ProgressBar) foram devolvidos a `3-aprovado`: o conteúdo é o mesmo aprovado na r02 do módulo 01 (só links relativos mudaram), e mantê-los em revisão quebrava as telas aprovadas do módulo 01. Rodada `10-revisoes-de-requisitos/06-landing-page/revisoes/2026-12-08-r02` gerada para o responsável.
