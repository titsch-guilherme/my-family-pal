---
status: ativo
data: 2026-12-31
resumo: "Rodada r38 do 02 aprovada: refeição do cardápio com vários alimentos, busca do Diário no cardápio, ALI-P-77 a 83 e ADR-0096"
pedido: 98-prompt/2026-12-31-refeicao-com-varios-alimentos.md
atualizado: 2027-01-01
---
# 2026-12-31: refeição do cardápio com vários alimentos (rodada r38 do 02)

- **Leitura do pedido:** "Ver todas" do passo a passo sai e dá lugar à busca do Diário; as 3 sugestões continuam (`ALI-P-79`). Cada refeição aceita de 1 a 10 itens, com ou sem receita.
- **Aprovado pelo responsável em 2026-12-31 19:02 UTC (`DEC-2700`), com o ícone do código de barras igual ao do Diário:** `RF-ALI-CARDAPIO-021`, `RN-ALI-CARDAPIO-026` a `-028`, `ALI-P-77` a `-83`, ADR-0096 e os estados novos de `Cardapio` e `AdicionarAlimento`. A aprovação muda a `DEC-2362` (um prato por refeição). A rodada foi registrada e propagada.
- **Medido no gerador atual, com um teste à parte que não ficou no repositório:** 3 itens por refeição dão de 220% a 264% da meta do dia; com receita flexível e 6 pessoas, o dia passa de 12 ms para 3,8 s; o documento da semana chega a 459 KB com 8 itens por refeição, acima dos 400 KB do banco. O ADR-0096 trata os três.
- **Serviço e assistente (PR 1125):** a refeição aceita `items`, e os campos antigos resumem o prato, sem versão nova de contrato nem migração. As ferramentas `update_menu_meal`, `log_planned_meal` e `generate_weekly_menu` recebem os itens.
- **Tempo medido de novo, como pede o ADR-0096 (item 4), com um teste à parte que não ficou no repositório:** 6 pessoas, 5 refeições e 10 itens em cada, com dados sintéticos: o cálculo do dia leva de 20 a 56 ms (meta da prévia: 300 ms). A semana com 4 itens por refeição, um deles com ingrediente flexível, leva até 293 ms (orçamento: 5 s).
- **Achados da revisão do PR 1125, corrigidos com teste em `11d447f52`:** item sem `measureId` usa a medida padrão do alimento, também no cartão do assistente, e a medida da cópia só quando o alimento saiu do catálogo; quem fica com 0 de um item perde também o ingrediente mudado à mão; o alimento que só está dentro de um prato pode ir sozinho a outra refeição, na porção padrão.
- **Regra escolhida (achado 4):** na troca de um item, quem tinha 0 dele fica com 0 do que entra, porque a `RN-ALI-CARDAPIO-009` mantém as calorias de cada um. O 0 não fica marcado como manual: "Voltar ao calculado" devolve a parte dele no prato.
- **Web (PR 1133):** o cardápio passa a usar a busca do Diário (`modules/foods`, rota do cardápio com a refeição e o membro), e a busca de receitas do cardápio sai. "Ver todas" e a folha de receitas do passo a passo também saem. Os avisos de restrição e de refeição incompatível ficam num lugar só, na busca (`RN-ALI-CARDAPIO-027`).
- **Da revisão do PR 1125, feito no web:** a página da refeição diz a restrição de cada item, e quem está com 0 de um item não vê a barra dos ingredientes dele nem manda quantidade de ingrediente.
- **Pacote do 08:** a tela e o roteiro de Tarefas estavam sem classe desde a r08. Foram classificados aqui com a mesma referência dos PRs 1120, 1130 e 1131 (`DIV-1251`); quem entrar depois mantém uma linha de cada.
- **Revisão do PR 1133 (2027-01-01):** (1) em "Ajustar refeição", mudar um item à mão e depois pôr ou tirar outro mostrava uma quantidade e salvava outra (`DIV-2701`). `PreviewMenuDay.adjust` passa a aceitar `servings`, `itemAmounts` e `ingredientAmounts`, opcionais, e os apps atuais, que não os mandam, não mudam. (2) "Copiar de" lê os avisos na prévia do serviço, e enquanto não lê não deixa copiar o prato com alimento fora da lista. (3) "Alterar" acha os ingredientes de um item do prato. (4) Quatro textos que não passaram pela r38 saíram do catálogo. Na semana com mais de 150 itens, a tela diz "Não foi possível salvar. Tente de novo."; um texto próprio fica para a próxima rodada do 02: "A semana tem no máximo 150 itens." e "O cardápio desta semana ficou grande demais. Tire alguns itens e tente de novo."
- **Deploy:** o serviço e o web sobem no mesmo `cdk deploy`, um stack por vez, e o serviço saiu antes do web na execução conferida (53056615584: posições 20 e 29 de 30).
- **Falta:** a jornada E2E do web em dev depois do merge (`DEC-673`), que também cobre a `RF-ALI-CARDAPIO-021`; os protótipos da `DIV-2700` na próxima rodada do 02; Android e iPhone. A virada do dia (`RN-ALI-CARDAPIO-028`) vai num PR à parte. As linhas de cada app nos registros da `DEC-2701` são revalidadas no PR dele.
- **Conferido:** casos de teste do 02 sem incoerência; os dois protótipos sem bloqueio em 73 estados e quatro tamanhos.
- **Conferido no web:** foods 399, menu 232, recipes 84, home 183, shell 225 e teclado 70, sem falha; 45 telas em quatro tamanhos acima de 95% do protótipo.
- **Catálogo de ferramentas do assistente (r29 do 04):** aprovado pelo responsável em 2027-01-01 00:55 UTC, com as seis referências dos PRs 1103 e 1125.
