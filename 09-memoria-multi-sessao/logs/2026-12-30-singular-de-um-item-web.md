---
status: ativo
data: 2026-12-30
atualizado: 2026-12-30
pedido: 98-prompt/2026-12-30-singular-de-um-item-web.md
resumo: "Web: textos no singular com um item só em Adicionar alimento e em Copiar refeição (DIV-2475), com testes e a jornada 07"
---
# 2026-12-30: singular com um item só, no web

- **Feito:** com um item, "Registrar 1 item", "Escolhido: 1 item", "Descartar 1 item escolhido?", "{name} ainda não foi registrado." e "1 item copiado para o {meal}.". Os cinco textos foram aprovados pelo Guilherme em 2026-12-30, em português e em inglês.
- **Chaves:** `addFood.logCountOne`, `addFood.chosenSummaryOne`, `addFood.discardTitleOne`, `addFood.discardBodyOne` e `diary.copiedCountOne`, combinadas com a thread "Levar os RFs novos da alimentação ao Android". Aqui elas têm só o destino `web:foods`; na junção vale a união dos destinos.
- **Ordem:** este PR (1034) entra antes do Android, cuja branch já contém uma versão anterior deste trabalho. O registro da DIV-2475 veio de lá.
- **Provas:** 350 testes de foods; a jornada 07 passou com as telas desta branch contra a API de dev. Ela espera os textos novos: só passa em dev depois do deploy.
- **PR 1034:** junto com a DIV-2472, com capturas e registros. Falta repetir as jornadas 05, 07 e 23 em dev depois do deploy.
