# Thread "Feedbacks do 02 (alimentação)": estado em 2026-12-20 ~17:00 UTC

Thread do projeto: `cmsg_01BhvHafZXCXoX3zaoHyXggyEJmLLQExCra2y25tb8xUDE`, aberta em 2026-12-18. Ela atende os itens do módulo 02 na primeira rodada de feedbacks. O plano está em `08-governanca/backlog/revisoes/2026-12-16-primeira-rodada-de-feedbacks/` (DEC-522 a 528).

A thread foi congelada a pedido do Guilherme (cota semanal a 95%). Todas as branches desta thread estão no GitHub, sem nada pendente em nenhuma worktree local. Este arquivo é a passagem completa.

Faixas desta thread:
- DEC-740 a 759. Usadas: 740 a 745, 747, 748 e 749 (lanterna só no escuro, PR 402 do iPhone). A 746 foi retirada e está livre de novo. A próxima é a **DEC-750**. DIV-347 usada no PR 402.
- DIV: a próxima livre do 02 é a **DIV-337**. Antes de usar, confira em `08-governanca/backlog/divergencias.md` na main.
- PQ-375 a 394. A PQ-377 foi usada; a 375 e a 376 foram usadas por outra thread.

## 1. Itens reportados e situação de cada um

| Item | O que é | Requisitos | Web | Android | iPhone | Falta para fechar |
|---|---|---|---|---|---|---|
| ALI-01 | Guia de primeiro uso do cardápio | r18 aprovada (PR 369): RF-ALI-CARDAPIO-013, RN-ALI-CARDAPIO-014, componente SetupGuide | PR 372 ✓ | PR 394 ✓ | PR 394 ✓ | E2E do RF-ALI-CARDAPIO-013 contra dev (DEC-673), nas 3 plataformas |
| ALI-02 | Deslizar no Cardápio e no Diário | r18 aprovada (DEC-526: deslizar muda o dia no Diário e a semana no Cardápio) | não há código de deslizar no web (`modules/foods` e `modules/menu`); confirmar se o RF cobra deslizar no web (tela de toque) | **falta** | **falta** | Implementar o gesto no Diário (RF-ALI-DIARIO-002) e no Cardápio (RF-ALI-CARDAPIO-008) nos apps, com testes e E2E |
| ALI-03 | Diário como primeira aba | r17 do 00 aprovada (RN-APP-NAV-008, DIV-335) | PR 373 ✓, jornada E2E PR 387 ✓ | PR 394 ✓ | PR 394 ✓ | Nada além do E2E dos apps |
| ALI-04 | Avisos dispensáveis e empilhados | r19 aprovada (PR 374): RF-ALI-CARDAPIO-009 C04–C06, RN-ALI-CARDAPIO-015, componente BannerStack. Respostas 2A: o aviso some só para quem dispensou e volta ao gerar ou ajustar; vários avisos viram um que expande | **falta** | **falta** | **falta** | Código da r19 nas 3 plataformas (web primeiro) |
| ALI-06 | Cardápio considera alimentos fora das refeições ("do dia a dia") | r19 aprovada: RF-ALI-MACRO-013, RN-ALI-MACRO-017, RN-ALI-CARDAPIO-016. Resposta 1A: alimentos do dia a dia por membro, descontados da meta no cardápio | **falta** | **falta** | **falta** | Serviço, web e apps (estado `diaADia`) |
| ALI-07 | Substituições na refeição (Trocar) | r18 aprovada (RN-ALI-CARDAPIO-009 mudada, estados trocarItem/trocarReceita) | PR 388 ✓ (`LogPlannedMeal.replacement`) | **falta** | **falta** | Apps e E2E |
| ALI-08 | Registrar a refeição alimento por alimento | r18 aprovada (RN-ALI-DIARIO-020 nova, RN-ALI-DIARIO-007 mudada, estado registrarPlanejado) | PR 388 ✓ (folha "Registrar <refeição>", `GetFoodDiary.fromMenu`) | **falta** | **falta** | Apps e E2E |
| Composto (pedido de 18/12) | Alimento composto (ex.: carne de panela) com macros pelos ingredientes, na busca do diário e no cardápio pela regra do alimento avulso (resposta 3A) | r19 aprovada: RF-ALI-ALIMENTO-018, RN-ALI-ALIMENTO-020, e RF-ALI-ALIMENTO-019 / RN-ALI-ALIMENTO-021 (refeições do alimento no cardápio). Se precisar de ADR, o número é o ADR-0083 | **falta** | **falta** | **falta** | Serviço, web e apps (estado `criarComposto`) |
| CAR-02 parte 2 | Produtos de marca com código de barras (Open Food Facts, GTIN) | ADR-0046 | — | — | — | Não começou. Carga do OFF, depois das capacidades |
| CAR-04 | Catálogo base de receitas (DEC-521: só ingredientes e quantidades) | r19 aprovada: RF-ALI-RECEITA-010/011, RN-ALI-RECEITA-011..013, estados catalogoBase/detalheBase em Receitas | **falta** | **falta** | **falta** | Carga e telas. **A planilha não está no Mac Air** (veja a seção 4) |
| PR 315 | Nomes pt-BR do catálogo base (ADR-0075 D, DEC-346/347), branch `claude/alimentos-pt-br-54486` | r17 do 02 | pronto | aderência abaixo de 95% | aderência abaixo de 95% | Levar Diário, Adicionar alimento e Alimentos a 95% no Android e no iPhone (seção 3). O Guilherme pediu "sem exceção" |
| ALI-09 (novo, 2026-12-22) | Ingrediente flexível na receita, ajustado pelo gerador do cardápio conforme a meta de cada membro. Texto do Guilherme no [índice](00-indice-rodada-de-feedbacks.md) | **falta** | — | — | — | Só registrado, fora dos 69 itens. Requisitos primeiro (receitas e cardápio) |
| ALI-05, MEN-01 | Backlog | — | — | — | — | Fora da rodada (esperam o assistente / reabrir SAU-P-13) |

Divergências do 02 abertas pela rodada e ainda com parte nos apps:
- **DIV-206** ("Repetir uma semana" com as quatro semanas anteriores): web feito no PR 321; falta no Android e no iPhone.
- **DIV-207** (porção do "Ajustar refeição" sobrescrita): web no PR 326; falta rodar o E2E do RF-ALI-CARDAPIO-004 C02 contra dev e fechar a DIV.
- **DIV-215** (plural pt-BR a partir de 2, "1,5 porção"): web feito; falta no Android e no iPhone.
- **DIV-321 / DEC-742** (favoritos primeiro na busca do Adicionar alimento): web feito; Android e iPhone seguem a DEC ao alinhar a tela.
- **DIV-336** (oz e fl oz no sistema dos EUA): web nos PRs 395 e 398; falta no Android e no iPhone.
- **DIV-204 e 205** (cartão do cardápio e duplicar refeição): levadas à r18; conferir na main se o código acompanha o protótipo aprovado.

## 2. O que foi feito (PRs e decisões)

PRs mergeados por esta thread, em ordem: 309 (protótipos r16), 316 (Restrições web), 320 (Alimentos e Adicionar alimento web), 321 (Cardápio web), 326 (DIV-207), 329, 331, 338 (capturas web do 02 a 95%), 339 (busca com erro), 343 (serviço da meta sugerida), 345 (web da meta sugerida), 352, 367 (nome do objetivo de peso), 369 (r18 do 02 e r16 do 00), 372 (guia do cardápio no web), 373 (Diário primeiro no web, r17 do 00), 374 (r19 do 02), 387 (jornada E2E em /app/diary), 388 (ALI-07/08 no web), 394 (Diário primeiro e guia nos apps), 395 (unidades oz/fl oz no web) e 398 (peso da meta em lb no web).

Decisões:
- DEC-740: r16 aprovada.
- DEC-741: o web digita o código de barras.
- DEC-742: favoritos primeiro na busca.
- DEC-743: meta sugerida agora.
- DEC-744: eventos da Saúde levam o peso, o alvo e o perfil.
- DEC-745: adiamento temporário do C02. **Pode ser arquivada**: `decisoes.py arquivar --cumprido`.
- DEC-746: retirada.
- DEC-747: exceção de `web-alimentos-detalhe-base-large`, temporária até o código da r19 no web.
- DEC-748: a meta sugerida fica adiada no Android e no iPhone, no visual, no design, nos critérios e na execução, até chegar aos apps.

`decisoes.py indice` quebra por causa da DEC-651 e da DEC-652, que estão com o número errado de colunas. Isso não é desta thread; o coordenador foi avisado.

## 3. Em andamento (branch e commit)

### 3.1 Ajuste visual do Android para 95% (libera o PR 315)

**Retomada em 2026-12-20 ~20:00 UTC (thread nova no Air, só Android e PR 315; o iPhone foi para outra thread).** Worktree `.claude/worktrees/visual-02-and`; main trazida (756876c2d), capturas regravadas e medidas (897b3548c). Aprovadas: Diário 10/128 (média 75,9%), Adicionar alimento 0/128 (78,3%), Alimentos 0/88 (78,1%). Os estados base estão perto (Diário hoje e lista de Alimentos a 94,6%); o que derruba são os estados com folha ou aviso em que o app faz diferente do protótipo, como "Alterar registro" (tela inteira no protótipo, folha no app) e o registro, que no protótipo fica em Adicionar alimento com "N itens registrados… Ver diário".

**Pausa em 2026-12-20 ~21:00 UTC (uso semanal a 96%, volta depois de 23/12 17:00 UTC).** Branch `claude/visual-02-android-u09xzi` em 2f1d3ae46, testes RF verdes. Feito: "Alterar registro" virou tela (rota `DiaryEntryEdit`), calorias rápidas virou tela, o registro fica em Adicionar alimento com "Ver diário", avisos de restrição com o texto da DEC-740, plural pt-BR (DIV-215), listas com gap 8, número grande no estilo do protótipo, detalhe da refeição como o web. Compact claro: 4 estados aprovados (diario-acima, mais-acoes, marina, menu-add), vários entre 85 e 94%. Falta: os demais estados, medium/expanded/large e escuro; Alimentos detalhe-familia depende do painel "No cardápio" (RF-ALI-ALIMENTO-019, r19, sem código em plataforma nenhuma); botão "Copiar de outro dia" no detalhe da refeição; depois pendências do PR 395, PR do Android e PR 315.

**Retomada em 2026-12-20 ~22:10 UTC (o Guilherme mandou seguir até a cota acabar).** Branch em 54463c1ae, testes RF verdes. Compact claro: 24 de 47 estados aprovados (antes 4), 9 entre 93 e 95%. Feito nesta retomada: detalhe da refeição com o selo e itens sem divisória, nutrientes do dia com notas parciais por contagem (DIV-199, três textos ganharam `android:foods`), busca sem resultado com Cadastrar alimento e Criar receita, folha "Cadastrar o quê?" com o mais, descartar com botão primário, copiar refeição numa lista, snackbar no lugar do FAB, favoritos da lista não somem no recarregar, quantidade e medida nova com 120 dp, sobreposição com o nome do membro no diário de outro. Travados pelo RF-ALI-ALIMENTO-019 ("No cardápio"): Alimentos detalhe-base, detalhe-familia e excluir. Falta: os estados entre 86 e 94%, medium/expanded/large e escuro, depois pendências do PR 395, PR do Android e PR 315.

**Parada em 2026-12-21 ~01:00 UTC a pedido do Guilherme.** Branch `claude/visual-02-android-u09xzi` em 1596cebad, testes RF verdes, Gradle parado. 696 de 1598 capturas do 02 aprovadas no comparador (eram 627 na retomada). Média por tela (Android, claro): Diário 95,5% compact, 94,3% medium, 89,0% expanded, 85,4% large; Adicionar alimento 95,3% compact, 92,3% medium, 92,9% expanded, 91,4% large; Alimentos 92,0% compact, 90,8% medium, 92,1% expanded, 92,0% large. O escuro fica perto do claro. Feito depois da retomada: copiar refeição com Desfazer, sobreposição só com a refeição no leitor, telas largas com o Diário e o detalhe da refeição em duas colunas (NutriSplit), barra alinhada à coluna de 720 dp, formulários na coluna de 720 dp, dock da Alimentação com botão principal de 280 dp. Falta: Diário expanded/large (outros estados ainda em uma coluna), Alimentos detalhe-base, detalhe-familia e excluir (dependem do RF-ALI-ALIMENTO-019), estados entre 90 e 95%; depois pendências do PR 395, PR do Android e PR 315.

Branch `claude/visual-02-android-u09xzi`, head **1cb8ccec4**, sem PR.

O que mudou:
- **Moldura das capturas:** em `feature/{foods,menu,recipes}/src/test/.../capturas/Moldura.kt`, o Diário passou a vir primeiro.
- **Textos acima do título:**
  - "Alimentação" em Diário e Alimentos;
  - "Diário · <refeição>" em Adicionar alimento: `addFood.overline` ganhou o destino `android:foods`.
- **Componentes novos:**
  - `MfpTabs`, as abas sublinhadas, em `core/designsystem/.../MfpNutrition.kt`;
  - `NutriGroup`, os títulos de grupo em caixa alta. A semântica guarda o texto do catálogo.
  - `Modifier.chipRows()`, que tira a folga de 48 dp do alvo de toque entre as linhas de chips e no botão "Ajustar meta".
- **Visual de botões, chips e campos:**
  - o + tonal nas linhas de alimento: o IconToggleButton passou a ter o fundo do estilo Tonal;
  - ícones nos chips;
  - o seletor de refeição como campo editável (`select = true`).
- **Dados e cálculos:**
  - fibras nas linhas;
  - selo Favorito na lista de Alimentos (DEC-740);
  - lápis em "Ajustar meta";
  - arredondamento half-up em `FoodsFormat.num`, como o web;
  - capturas de Adicionar alimento no Lanche da tarde;
  - cabeçalho do dia com 16/20 sp e 13/17 sp.
- **Função nova:** "Ler código de barras" a partir da lista de Alimentos (RF-ALI-ALIMENTO-002 e -008).
  - Rota `MfpRoute.FoodBarcode`, `FoodBarcodeScreen.kt` e a interface `BarcodeScanner`, compartilhada com Adicionar alimento.
  - Também é a segunda ação do estado vazio da família.
  - Testes em `RfAliAlimento002ListaTest`, que passam.

Medido em fdb5fefe3, antes do leitor:

| Tela | Antes | Depois |
|---|---|---|
| Diário hoje (celular) | 77% | 94,8% |
| Busca de Adicionar alimento (celular) | 74% | 89,9% |
| Lista de Alimentos (celular) | 77% | 76% (faltava o leitor) |

Médias com todos os estados: Diário 75%, Adicionar alimento 78%, Alimentos 77%. Nenhuma captura das três telas passa ainda.

Próximos passos:
1. Pedir a vez do build pesado ao coordenador.
2. Rodar `./gradlew :feature:foods:testDebugUnitTest -Proborazzi.test.record=true`.
3. Rodar `auditoria_dev.py importar-capturas 02-alimentacao --pasta codigo/apps/app-android/feature/foods/build/outputs/roborazzi --plataforma and --origem roborazzi`.
4. Rodar `NODE_PATH=$HOME/projects/.mfp-tools/node_modules node 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/comparar-design.cjs 02-alimentacao --plataforma and --so <ids>`.
5. Iterar até 95% em todos os estados e tamanhos. As imagens do protótipo ficam em `~/projects/my-family-pal-screenshots/<worktree>/02-alimentacao/design/proto-*-and.png` e são regeradas pelo comparador.

Diferenças que ainda vi:
- Ícone e recuo do campo de busca, 5 px a mais.
- Cartão do resumo do dia com 9 px a mais. As peças de macro têm 66 dp, e o protótipo tem 64.
- O rótulo "Alimentação" da barra inferior fica cortado.
- Os estados largos (medium, expanded e large) e o escuro ainda não foram olhados.

Depois, abrir o PR com o template `app-android.md` e levar junto as pendências da revisão do PR 395:
- recapturar `adicionar-alimento-codigo-invalido` e `alimentos-criar-erro`;
- fazer o E2E dos casos novos do RF-ALI-ALIMENTO-011 (C02) e do RF-IDF-MEMBRO-012.

### 3.2 Ajuste visual do iPhone para 95%

**[PR 402](https://github.com/titsch-guilherme/my-family-pal/pull/402) aberto em 20/12, com o portão passando** (gate em `b44cc598c`). Branch `claude/project-thread-8wusgm`, worktree `.claude/worktrees/mystifying-ritchie-a473d7` no Air, só simulador e xcodebuild.

Feito, seguindo o Android:
- Design system: `MfpTabs`, letras e barras do resumo compacto, cabeçalho do MealLog com o selo abaixo, itens sem separador, linha do leitor partindo do meio (keyframes, como `mfp-scan`). O placeholder da busca e o rótulo da barra inferior voltaram ao da main para o PR não puxar o 00.
- Alimentos: chip "Ler código de barras" com tela própria (`FoodBarcodeModel`/`FoodBarcodeView`, rota `FoodsScreen.barcode`, protocolo `BarcodeScanning`), selo Favorito, 12 pt entre os itens; 5 testes novos (`RfAliAlimento002ListaTests`).
- Adicionar alimento: sobretítulo da refeição (`addFood.overline` com `ios:foods`, DIV-347), chips com ícone, abas novas, fibras nas linhas; no leitor, a refeição acima do título grande, dock com 280 pt em tela larga; captura nova `adicionar-alimento-codigo-invalido`.
- Diário: lado a lado a partir de 640 pt (`DiarySplit`), chevrons e título do dia, "Ajustar meta" com lápis, ações com ícone, folhas com 8 pt.
- Lanterna só no escuro (DEC-749, Guilherme escolheu A às 22:23 UTC); as 8 capturas `adicionar-alimento-leitor` do iPhone entram por exceção (91,7% a 93,0%).

Medido (média das 4 telas × claro/escuro): Diário 75,5% → 85,6% (24/128 ≥ 95%), Adicionar alimento 75,7% → 82,5% (24/136), Alimentos 74,5% → 77,9% (10/88). Passam em todos os tamanhos: digitar o código, código inválido e não encontrado; `diario-hoje`, `alimentos-lista`, `diario-menu-add` e `diario-ontem` em quase todos.

Segunda passada (20/12 à noite, commits já no PR 402, portão ainda não rodado de novo):
- Alterar registro e Calorias rápidas viraram páginas (rota `FoodsScreen.editEntry`; Calorias primeiro, macros dois a dois em tela larga). Depois de registrar, fica em Adicionar com o snackbar "Ver diário" (como o web).
- Detalhe da refeição com painel "Café da manhã · hoje", faixa, selo e barra; Itens em painel; lado a lado a partir do expanded.
- "Quanto?": título grande, 12 pt entre os blocos, aviso com a restrição do membro ("intolerância à lactose", DEC-740) no banner e no título da confirmação, linha da receita com "rende N porções", favorito em círculo tonal, "Registrar" com 280 pt em tela larga.
- Alimentos: detalhe e medidas com 12 pt, folha de ações em cartões (`ActionCard`), data "3 nov", lista volta após "Adicionar à família"; excluir e descartar sem ícone; avisos com o triângulo.
- Busca agrupada em "Da família" e "Catálogo base"; "Nada encontrado" com "Cadastrar alimento" e "Criar receita"; "Mais ações" do Diário em cartões; dia futuro com o aviso do cardápio abaixo do resumo e "Ver o cardápio".

Médias agora: Adicionar alimento 93,5% (56/136 ≥ 95%), Diário 91,4% (32/128), Alimentos 89,6% (17/88). Receita, aviso, detalhe, calorias rápidas e mais ações passam de 95% na maioria dos tamanhos.

Para a thread do Android seguir: editar e calorias rápidas como página, ficar em Adicionar depois de registrar, cartões na folha de ações, "3 nov", busca agrupada e os dois botões do "Nada encontrado".

**Pausado em 21/12 às 01:00 UTC a pedido do Guilherme**, tudo enviado (último commit da branch: aderência medida). Testes do iPhone verdes nesse ponto (core 114, foods 133, receitas 22, cardápio 33, capturas 83); o portão não foi rodado de novo depois da segunda passada e os números do corpo do PR 402 ainda são os da primeira.

Falta para 95%: copiar refeição, nutrientes (notas parciais por nutriente), alérgenos, cadastrar, detalhe da família (painel "No cardápio", RF-ALI-ALIMENTO-019 ainda não feito em nenhuma plataforma) e a aba "Pelos ingredientes" (RF-ALI-ALIMENTO-018). No fim: testes, recaptura completa, portão com `--publicar` e números do PR.

Para medir: `xcodebuild test` do esquema `MFPFeatureFoods-Package` com `TEST_RUNNER_MFP_SNAPSHOTS_DIR`, depois `auditoria_dev.py importar-capturas 02-alimentacao --plataforma ios --origem swift-snapshot-testing` e `comparar-design.cjs 02-alimentacao --plataforma ios --so <ids>`. A suíte `web-app/teclado` do 00 é cobrada porque `Nutrition.swift` mudou: servidor com `MFP_WEB_PORT_OFFSET=1600` e `MFP_WEB_BASE=http://localhost:4600/app/`.

**Retomada em 23/12** (mesma branch e worktree, com a main até `c6bc0706f`):
- Commit `ce6210a66`, enviado: "Comi o planejado" abre "Registrar <refeição>" item a item, com quantidade e "Trocar" (ALI-07/08, RN-ALI-DIARIO-020); deslizar muda o dia no Diário e a semana no Cardápio (ALI-02); plural de porção fracionada (DIV-215); favoritos primeiro na busca (DIV-321); teste da semana seguinte (DIV-206, o iPhone já oferecia). Foods 136 e Menu 34 testes verdes.
- Escrito, ainda sem compilar (o simulador estava com a thread do PR 384): notas de dado parcial por nutriente e "Saturada" nos Nutrientes, nome do membro no sobretítulo do Diário, "Desfazer" nas capturas de aviso, e a meta sugerida (DEC-748): Meta nutricional refeita como o protótipo (chips de membro, aviso de meta antiga, lista de ações com "Calcular uma meta sugerida" e "Remover a meta" em vermelho) e a tela "Calcular meta" com escrita na área de saúde, como o web. Objetivos e níveis de atividade agora saem do catálogo pelo `generate-nutrition-data.ts`. Testes novos `RfAliMacro010Tests` (C01 a C09) e `RfAliMacro012Tests`.
- A seguir: compilar, recapturar, portão e texto do PR 402; depois ALI-04/06, composto, CAR-04, DIV-336/CFG-01, DAD-01 e a parte do iPhone do PR 315.

**Situação no fim de 23/12** (último commit `7f6faec80`, main trazida com 242 commits):
- Compilado e testado: meta sugerida (DEC-748), notas por nutriente e o resto do que estava escrito. Testes verdes: core 114, foods 155, receitas 22, cardápio 35, capturas 91 (720 imagens).
- Feito também: DIV-336/CFG-01 (oz e fl oz com unidades dos EUA, `RfAliAlimento011UnidadesTests`); DAD-01 (esqueleto do Diário, da lista e do detalhe); aviso "Sem conexão" no Diário (o `FoodsModule` recebe o `ConnectivityMonitor`); "Repetir qual semana?" inclui a semana atual (DIV-206 no iPhone); testes de deslizar ligados a RF-ALI-DIARIO-002 C06 e RF-ALI-CARDAPIO-008 C03.
- Defeito corrigido: os dois avisos do Diário recebiam o botão como `onDismiss` (closure final) e mostravam um X no lugar de "Ver o cardápio".
- Aderência média do iPhone: Adicionar 95,3% (89/136 ≥ 95%), Receitas 96,7%, Diário 92,8%, Alimentos 91,8%, Cardápio 91,2%, Meta 92,0%, Dieta e alergias 87,7%; total 295/688.
- Portão: **BLOQUEADO (195)**, só aderência. Corpo do PR 402 atualizado.
- Pedido ao Guilherme: DEC de adiamento para as capturas que desenham ALI-06 (Meta) e o composto (cadastro e detalhe de Alimentos).
- A seguir: acertar as telas abaixo de 95% (comi o planejado, removido, editar, Dieta e alergias, telas da Meta); depois ALI-04/06, composto e CAR-04 (depois do serviço da outra thread) e a parte do iPhone do PR 315.

### 3.3 Depois dos dois PRs visuais

1. Trazer a main para o PR 315 (branch `claude/alimentos-pt-br-54486`) com `/merge-seguro`.
2. Rodar o portão e pedir o merge.
3. Lembrar das pendências do PR 315:
   - amostra das traduções (peixes e cortes errados);
   - revisão da DEC-347.

## 4. O que existia só no Mac e como fica

- **Capturas e imagens da auditoria** em `~/projects/my-family-pal-screenshots/<worktree>/02-alimentacao/`, fora do git pela DEC-602. Não são insumo: saem de novo dos testes (Roborazzi, swift-snapshot e `capturar-web.cjs`). O que conta, `capturas.json` e `aderencia-design.json`, está commitado em cada branch.
- **Resultados das suítes** em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/_local/testes/`, fora do git. Regenerar com `auditoria_dev.py testes 02-alimentacao --executar` antes do portão.
- **Planilha da CAR-04** (`Catalogo-e-Planejamento-Mensal-PF-Panelinha.xlsx`, 10 abas). O Guilherme mandou em 2026-12-18, e ela **não está no Mac Air**: a pasta `~/projects/my-family-pal-arquivo/insumos-02` não existe aqui. Ela fica fora do git porque tem receitas de terceiros (Panelinha, Natasha's Kitchen). Ao retomar a CAR-04, pedir a planilha de novo ao Guilherme. Ela se lê com `zipfile`, sem openpyxl.
- **Páginas standalone** das rodadas r18 e r19 do 02 e r17 do 00: as rodadas já foram aprovadas e registradas nos PRs 369, 373 e 374, então nada se perde.
- **`local.properties`** do Android: é cópia de máquina, nunca vai para o git.

Worktrees desta thread no Air, todas limpas e com o head no GitHub:
- `feedbacks-02-rodada`: `claude/apps-02-u09xzi`, PR 394, mergeado;
- `unidades-02`: `claude/unidades-02-web-u09xzi`, PR 395, mergeado;
- `peso-lb-02`: `claude/peso-lb-02-u09xzi`, PR 398, mergeado;
- `visual-02-and`: `claude/visual-02-android-u09xzi`, 1cb8ccec4, em andamento.

Podem ser removidas, exceto a branch do visual, que fica no GitHub.

## 5. E2E pendente (DEC-673: a feature só conta como implementada com a jornada)

- Jornada web `08-meta-sugerida` contra dev, depois do deploy dos PRs 345, 367 e 398. Cobre RF-ALI-MACRO-010 C01 a C03 e RF-ALI-MACRO-012 C01.
- RF-ALI-CARDAPIO-013 (guia), nas 3 plataformas.
- RF-ALI-DIARIO-006.
- RF-ALI-CARDAPIO-004 C02, que fecha a DIV-207.
- RF-ALI-CARDAPIO-012 C01.
- RF-ALI-ALIMENTO-001, RESTRICAO-005, DIARIO-007 e 011, e APP-TELA-002 C01 no web (pendências do PR 320).
- RF-ALI-ALIMENTO-011 C02 e RF-IDF-MEMBRO-012 (revisão do PR 395).

## 6. Ordem sugerida para fechar a rodada do 02

1. Visual do Android a 95% (seção 3.1) e PR.
2. Visual do iPhone a 95% (seção 3.2) e PR.
3. Merge do PR 315.
4. Código da r19 no web: ALI-04, ALI-06, composto e CAR-04. Ao final, a DEC-747 vence e pode ser arquivada.
5. ALI-07 e ALI-08 nos apps, e o código da r19 nos apps.
6. ALI-02 (deslizar) nos apps.
7. DIV-206, 215, 321 e 336 nos apps.
8. Meta sugerida nos apps. Ao final, a DEC-748 vence.
9. E2E da seção 5.
10. CAR-02 parte 2 (Open Food Facts).
11. Arquivar a DEC-745.

## 7. Andamento de 23/12

- Android visual (`claude/visual-02-android-u09xzi`, 80e957103): ícones e linhas da lista de refeições como no protótipo, ação da refeição na altura do protótipo, 12 dp entre refeições, captura do Diário largo rolada ao topo sem fechar folhas. 713 de 1.598 capturas aprovadas.
- PR 315: catálogo de textos recarimbado (DIV-337), roteiro classificado (DIV-338), rodada r21 do CAP-ALI-ALIMENTO aberta (espera o Guilherme).
- PR 421 (DIV-186 no web): ver `retomada-2026-12-23.md`. DIV-384 (C04 do RF-ALI-ALIMENTO-001 no roteiro) e DEC-750 (exceção do E2E) usadas; próxima DEC livre da faixa: 751.
- Jornadas web 06 e 07 atualizadas para o guia do cardápio, o Diário primeiro e a folha do "Comi o planejado"; passam contra dev.

