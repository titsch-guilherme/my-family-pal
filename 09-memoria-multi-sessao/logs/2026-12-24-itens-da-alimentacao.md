---
status: ativo
resumo: "Itens da alimentação (módulo 02): alimento composto (`RF-ALI-ALIMENTO-018`, PR 580) e alimentos do dia a dia (`RF-ALI-MACRO-013`) no serviço e no web; depois as receitas do app na família"
---
# 2026-12-24: itens da alimentação que vieram da lista de compras

- Pedido: os quatro itens que o Guilherme autorizou para depois do PR 475 ([prompt](../../98-prompt/2026-12-24-005-itens-da-alimentacao.md)). Faixa: DEC, DIV e PQ 1670 a 1689 (usadas: DEC-1670 a DEC-1677, DIV-1670 a DIV-1675).
- Ordem, um PR por vez, cada um a partir da `main`: alimento composto (`RF-ALI-ALIMENTO-018`), alimentos do dia a dia (`RF-ALI-MACRO-013`), carga do catálogo base de receitas (`RF-ALI-RECEITA-011`) e receitas do app na família (`RF-ALI-RECEITA-010`). Serviço e web; Android e iOS depois, no Mac.
- PR 1, alimento composto: `CMD-CreateCompositeFood`, `CMD-UpdateCompositeFood` e a composição no `QRY-GetFood`. O composto é um alimento da família com `composition`; busca, diário e refeições do cardápio já valem para ele. O recálculo em cadeia fica em `application/made-with.ts`, e a lista de compras abre os ingredientes em `domain/menu.ts` (`withOpenComposites`).
- PR dos alimentos do dia a dia: `CMD-SetDailyFood`, `EVT-DailyFoodSet` e `dailyFoods` no `QRY-GetMemberMacroTargets`. O registro novo é `dailyfoods`, um por membro. O cardápio desconta em `domain/menu.ts` (`leftForMenu`, `coverageOf`) e lê a lista em `loadMembers`. No web, `DailyFoodsPage` e o `FoodPicker`, que saiu do formulário do composto. Traz também o C04 do composto e apaga o adiamento (DEC-1671).
- PR das receitas do app na família: `QRY-SearchBaseRecipes`, `QRY-GetBaseRecipe` e `CMD-AddRecipeToFamily`. A leitura guarda o catálogo por 5 min (`DynamoBaseRecipes`) e calcula os valores na hora (`domain/base-recipe-view.ts`). A cópia é uma receita da família com `fromBaseRecipeId`. No web, `AppRecipePage` e o filtro em `RecipesListPage` (`/recipes?source=app`).
- A planilha das receitas já está nos arquivos do projeto e fica fora do repositório (DEC-521).
- Pendente: revisão depois do PR 315 (mexe nos mesmos arquivos do serviço), jornada E2E do web dos alimentos do dia a dia, depois do deploy em dev. A rodada r23 (telas `MetaNutricional` e `Alimentos` e o catálogo de textos) foi aprovada pelo Guilherme na thread em 2026-12-24 18:33 UTC ("r23 aprovado").
- A rodada r24 (tela `Receitas` e catálogo de textos) foi aprovada pelo Guilherme no chat do projeto em 2026-12-24 19:00 UTC ("Aprovado").
- Ao trazer a main com o PR 315, `CMD-CreateCompositeFood` e `CMD-UpdateCompositeFood` ganharam `locale`: os ingredientes do catálogo base guardam o nome no idioma do app, como nas receitas (DEC-347).
- No PR dos alimentos do dia a dia, `QRY-GetMemberMacroTargets` também ganhou `locale` (opcional): o alimento do catálogo base sai com o nome no idioma do app (DEC-347).
- No PR das receitas do app, o formulário de receita passou a mostrar "Marque ao menos uma refeição" e "Adicione ao menos um ingrediente.": o design system esconde `mfp-field__error` fora de um campo com erro, e os dois avisos existiam sem aparecer.
- 2026-12-25: a jornada web `15-alimento-composto` cobre C01, C02, C03, C05 e C06 do `RF-ALI-ALIMENTO-018` e passou contra dev, com o deploy do PR 580. Vem neste PR.
- 2026-12-25: a espera da leitura pela versão escrita é a comum do módulo `foods` (`read-scopes.json` ganhou `dailyfoods`), e os comandos do operador (`AdminMemberDeps`) recebem o catálogo base.
- 2026-12-25: PR das receitas do app, depois do PR 655. A rodada r26 do 02 (favoritos da família, 5 itens) foi aprovada pelo Guilherme às 01:29 UTC e vai registrada nele. O limite de 20 alimentos do dia a dia deixou de contar o alimento que a família excluiu (achado da revisão do PR 655).
- 2026-12-25: a jornada web `16-alimentos-do-dia-a-dia` cobre C01 a C04 do `RF-ALI-MACRO-013` e o C04 do `RF-ALI-ALIMENTO-018` e passou contra dev, com o deploy do PR 655.
- 2026-12-25: a lista de receitas do web (da família e do app) lê todas as páginas de 50 (`http-recipes-gateway.ts`); antes, a família com mais de 50 receitas não via as últimas. A jornada web `17-receitas-do-app` cobre C01 a C03 do `RF-ALI-RECEITA-010`, confere em dev as 36 receitas da carga (C04 do `RF-ALI-RECEITA-011`) e passou.
