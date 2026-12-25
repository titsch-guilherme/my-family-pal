---
status: ativo
data: 2026-12-25
resumo: "Android: Alimentos, Adicionar alimento e Diário a 95% do protótipo, com o trabalho da branch visual-02-android; encerra a DEC-1720"
pedido: 98-prompt/2026-12-25-010-visual-da-alimentacao-no-android.md
atualizado: 2026-12-25
---
# 2026-12-25: Visual de Alimentos, Adicionar alimento e Diário no Android

- Pedido: fechar o módulo 02; esta é a frente 3 (visual do Android), em um PR por vez.
- Origem do código: os 44 commits da branch `claude/visual-02-android-u09xzi`, que nunca viraram PR, e a branch `local/visual-alimentos` (seis telas do composto). Foram trazidos como diferença líquida sobre a `main`, porque a branch antiga conflita em centenas de arquivos gerados. O que sobrou dela é do Cardápio e entra no terceiro PR.
- Feito nas telas: barra com "Alimentação" e título grande, campos de escolha como o protótipo, botões grandes na barra de baixo, "Alterar registro" em tela própria, leitor de código a partir da lista de Alimentos, painéis e listas com as medidas do protótipo.
- Feito no comportamento, porque o protótipo e o web já tinham: no diário de outra pessoa, o registro de um terceiro diz quem registrou (`RF-ALI-DIARIO-011`); o detalhe da refeição copia de outro dia (`RF-ALI-DIARIO-010`); a lanterna, depois de oferecida, não some quando a luz muda (`RF-ALI-DIARIO-004`).
- Faltava código, não só visual: "Comi o planejado" registrava direto. Agora abre a folha "Registrar jantar", com os itens marcados, a quantidade e a troca de um item (`RF-ALI-DIARIO-006` C01, C02 e C05, `RN-ALI-DIARIO-020`), como no web. O registro trocado por um alimento vem do serviço como `food` com `fromMenu`, e o app passou a ler esse campo.
- Capturas que faltavam e entraram: `diario-registrar-planejado`, `diario-trocar-item`, `diario-lia-propria`, `adicionar-alimento-codigo-invalido` e `alimentos-detalhe-sem-alergenos`.
- DIV-1625 (o coração do favorito não desmarcava): a leitura dos favoritos passou a esperar a versão gravada com o PR 672. Este PR prova isso com teste no gateway e na tela. Falta a jornada no aparelho.
- Design system: `MfpMacroSplit` alinha as colunas da legenda, `MfpMealLog` conta a borda e o nome fica no alto quando não há faixa, `MfpListItem` selecionado tem 2 dp de borda, o campo com ícone usa 20 dp e texto a 44 dp, e o leitor usa o gradiente e a cor do protótipo.
- Dado de exemplo: a Marina tem o almoço planejado que o protótipo mostra. Na captura dos favoritos, a granola da família sai da lista, porque o protótipo daquela aba tem três itens.
- Achados da revisão, corrigidos com teste: a quantidade acima de 1.000 levava separador de milhar no campo e voltava como decimal ("1.250" virava 1,25; o PR 703 corrigiu o mesmo no web); "Ver diário" só voltava, e agora abre o diário do dia também para quem veio da receita; "Copiar refeição de outro dia" avisa sem conexão; a lista de alimentos relê os favoritos a cada mudança. O campo da quantidade do ingrediente, em `:feature:recipes`, tem o mesmo problema do separador e ficou para o PR do `RF-ALI-RECEITA-010`.
- Exceção: DEC-1961 (`receitas-lista` em compact, filtro "Do app").
- Para a próxima sessão: Meta e Dieta e alergias (PR 2), Cardápio com os avisos empilhados (PR 3), PR 528.
