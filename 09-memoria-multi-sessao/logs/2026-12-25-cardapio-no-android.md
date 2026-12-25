---
status: ativo
data: 2026-12-25
resumo: "Android: Cardápio no protótipo, com avisos empilhados e dispensáveis e a refeição repetida em outra"
pedido: 98-prompt/2026-12-25-010-visual-da-alimentacao-no-android.md
atualizado: 2026-12-25
---
# 2026-12-25: Cardápio no Android

- Pedido: último PR de visual da frente 3 do fechamento do módulo 02, depois da lista de compras (PR 702), de quem são o carrinho na barra e o "Ver lista".
- Avisos (`RF-ALI-CARDAPIO-009` C04 a C06, `RN-ALI-CARDAPIO-015`): dois ou mais viram um, com "Mais N avisos"; "Fechar aviso" some na hora, vale só para o membro (`CMD-DismissMenuWarnings`) e volta se o serviço recusar ou se o cardápio mudar. A ordem é a da regra, como no web.
- "Repetir em outros dias" ganhou a refeição de destino, como no protótipo (`RF-ALI-CARDAPIO-010` C01). O web ainda não tem esse campo.
- Design system: `MfpBannerStack` novo; `MfpPickerField` subiu de Alimentos; no `MfpBanner`, o título usava a fonte do sistema em vez da DM Sans, e o botão de fechar agora alinha com ele; `MfpMealCard` com a barra e os avatares do protótipo. Todas as telas com `MfpBanner` com título mudam um pouco.
- Encerra a DEC-1222 e a DIV-1222: as exceções das 6 capturas `cardapio-aprovado` saíram do `config.json`. As 90 comparações da tela, com a lista de compras, passam de 95%.
- Medidas: aviso do cardápio sem espaço entre o título e o texto (`mfp-menu-warning`), Snackbar a 16 dp da TabBar, guia de primeiros passos a 12 dp da semana.
