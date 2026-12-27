---
status: ativo
resumo: "Lista de compras automática (módulo 02): capacidade `lista-de-compras`, 7 RFs e protótipo aprovados na r22 (DEC-1220); auditoria dos 7 RFs passou; serviço e web implementados no PR 475 (DEC-1221); Android no PR que substitui o 601; iOS depois"
---
# 2026-12-24: Lista de compras automática (módulo 02)

- Pedido: Guilherme, 2026-12-24 00:51 UTC ("simples e direta como a nota do tipo lista do google keep"). Retoma a ALI-P-18 (PQ-121), que tinha deixado a lista para a fase seguinte.
- Capacidade nova `lista-de-compras`: `RF-ALI-COMPRAS-001` a `-007`, `RN-ALI-COMPRAS-001` a `-016`. Nenhum RF ou regra aprovado foi editado: o efeito da aprovação do cardápio está descrito só na capacidade nova.
- Protótipos: tela nova `ListaDeCompras` (em revisão) e, no `Cardapio` aprovado, o ícone no topo e "Ver lista" depois de aprovar.
- Perguntas com sugestão: ALI-P-42 a ALI-P-47 (PQ-1220 a PQ-1225). Faixa desta frente: 1220 a 1239 para DEC, DIV e PQ.
- Rodada r22 do 02 aberta e aprovada pelo Guilherme (seção abaixo).
- Fica para depois da aprovação: contratos (consulta, comandos e evento da lista), ferramentas no catálogo do 04, textos no catálogo (7 textos novos), dados de exemplo, estados novos no fluxo 02 e specs. O PR fica em rascunho até a aprovação: sem as specs e com a tela `Cardapio` reaberta, a checagem de specs do ci-docs falha.
- Pode pedir ADR: marcar sem conexão (`BL-ALI-COMPRAS-01`), se o Guilherme quiser já na primeira versão.

## Aprovação e auditoria (2026-12-24)

- Guilherme, 01:19 UTC (23/12, 20:19 em Nova York): "aprovado, gere um audit dos requisitos e se passar pode implementar". Lido como a aprovação dos 25 itens da r22, com as seis sugestões aceitas (DEC-1220).
- Entraram com a auditoria: 7 comandos, 1 consulta e 1 evento em `codigo/contratos/nutrition/`, o grupo `shopping` do catálogo (25 textos), a resposta de exemplo de `GetShoppingList`, os itens do roteiro e 28 specs (DIV-1221).
- Resultado de `auditar 02`: 81 de 86 RFs prontos, **os 7 da lista de compras entre eles**. Os 5 que faltam (`RF-ALI-ALIMENTO-018`, `RF-ALI-RECEITA-010` e `-011`, `RF-ALI-MACRO-013`, `RF-ALI-CARDAPIO-013`) já faltavam: linha na matriz.
- Resultado de `pronto 02-alimentacao`: não pronto, com 51 bloqueios, **nenhum da lista de compras**. São de outras capacidades (DIVs abertas, ingrediente flexível, `RF-ALI-ALIMENTO-019`). Como o portão cobra os RFs tocados (ADR-0077, ADR-0081), a implementação da lista segue.
- Serviço implementado no mesmo PR 475 (DEC-1221): o contrato de `GetShoppingList` nos escopos de leitura só compila com a rota do serviço. Testes: `command-side` 214 de 214, `query-side` 190 de 190.
- Tela do web no mesmo PR 475 (`/menu/shopping`, módulo `menu`): o catálogo exige destino para os textos, e gerar os de Android e iOS sem tela fazia o portão cobrar os dois apps. Os textos saem só para o web; os dos apps entram com cada tela. 36 de 36 capturas da lista acima de 95% do protótipo; módulo `menu` 84 de 84 testes.
- Portão (`gate --base origin/main --capacidades 02/lista-de-compras`): passou sem bloqueio. Aviso de tamanho: 2.190 linhas, das quais cerca de 740 são os JSON dos contratos; a justificativa está no PR 475.
- Pergunta do Guilherme (02:32 UTC, 23/12 21:32 em Nova York): os itens sem linha na matriz foram corrigidos? Não estavam. As 5 linhas entraram e `auditar 02` passou de 81 para 83 de 86 RFs prontos. Faltam só os contratos no catálogo de `RF-ALI-ALIMENTO-018`, `RF-ALI-RECEITA-010` e `RF-ALI-MACRO-013`, a escrever quando cada um for implementado. Specs de `RF-ALI-CARDAPIO-013`: serviço e web `implementada`; Android e iOS `em implementação`, porque o código já está na main, mas o registro de validação ainda não traz as provas.
- Próximo: Android e iOS no Mac, depois do web (DEC-055, DEC-792). Também faltam os comandos da lista no assistente (`api-agente`) e a jornada E2E do web depois do merge em dev (DEC-673).

## Depois do merge do PR 475 (2026-12-24)

- Arrastar perto da borda rola a página, em `use-list-drag.ts` (achado da revisão do 475). Conferido no Chromium com 34 itens: do primeiro ao último lugar e de volta. 44 capturas do web refeitas, todas acima de 95%.
- Tamanho do registro do cardápio, medido com 35 refeições por semana: 15 ingredientes por receita dão até 133 KB; 30, até 267 KB; 60 (o máximo do contrato), de 429 a 533 KB, acima dos 400 KB do DynamoDB. Só falha se todas as refeições da semana tiverem perto de 50 ingredientes ou mais; fica anotado, sem mudança no serviço.
- As 72 linhas dos `RF-ALI-COMPRAS-*` entraram na matriz de cobertura E2E do 02.
- Android e iPhone da lista, os quatro itens da alimentação e os comandos no assistente ficam em threads próprias.
- Ensaio dos passos de adicionar, editar, arrastar e limpar da jornada 14 no navegador, com dados em memória (a jornada inteira ainda não rodou em dev). Achou um defeito da tela: tocar num item recém-adicionado, antes de o serviço responder, não abria a edição e não dizia nada. Corrigido em `ShoppingPage.tsx`: a edição abre logo, e o campo continua aberto, com o que foi escrito, quando o id do serviço chega. Teste novo em RF-ALI-COMPRAS-004 C03.
- A entrega de 50278a82 publicou a API em dev e falhou no painel de monitoramento, antes do site (conserto no PR 594). A jornada 14 passou inteira (1,6 min) com o web desta branch montado na nuvem contra a API real de dev, com duas adaptações só do ensaio: os nomes de alimentos em inglês e o campo `locale` retirado das chamadas da alimentação, porque dev ainda não tinha o PR 315. Isso não vale como execução em dev: falta rodar a versão da branch no site de dev.
- Ajustes da jornada nesse ensaio: esperar o título da receita salva, abrir a linha "Unidades" das preferências e fechar o painel dela.
- Depois da entrega de a7b552f0 em dev: a jornada 14 da branch passou no site publicado, e as 24 linhas do web em `cobertura-e2e.json` ficaram cobertas. Suíte web do 02 no mesmo site: 14 de 15; a jornada 12 falha porque o cardápio gerado grava "Bananas, raw" em inglês (correção no PR 610). Capturas do cardápio e da lista refeitas (44, todas a 95% ou mais).
- Suíte web do 02 no site de dev com o PR 610: a jornada 12 passou do ponto dos nomes em inglês e parou no menu "Família", coberto pelo aviso de cookies desde que o Assistente aparece em dev. A jornada agora responde ao aviso antes.
- Defeito achado pela jornada 12 em dev, intermitente: em "Ajustar refeição", o membro que chega numa leitura tardia da família ficava com a porção vazia. Corrigido em `MealPage.tsx`, com teste em RF-ALI-CARDAPIO-004 C02 que falha sem o conserto.
- Suíte web do 02 no site de dev (entrega `d619c775`, com o PR 610): 15 de 15.

## Android (2026-12-24)

- App Android no MacBook Air: ícone do carrinho no topo do Cardápio, "Ver lista" depois de aprovar e a tela da lista, em `:feature:menu` (a lista usa a mesma porta `MenuGateway`; um módulo de feature não pode depender de outro).
- Cada mudança aparece na hora e vai ao serviço em fila, uma por vez. A lista guardada no aparelho abre sem conexão, só para leitura.
- Design system: `MfpAccordion` controlado, caixa de marcar avulsa, `MfpIconButton(quiet)`, item de lista desabilitado e esqueleto em caixa.
- Testes: 2.364 passaram (variantes debug e mock, `:core`), `verifyArchitecture` passou. As 54 capturas da lista ficaram entre 95,9% e 99,7% do protótipo.
- As capturas do Cardápio foram refeitas por causa do ícone novo. As que já estavam abaixo de 95% antes deste PR continuam abaixo, na mesma nota.
- Nas capturas de adicionar e editar a moldura mantém o foco (`comFoco`): sair do campo salva e o fecha.
- Falta: jornada E2E do Android depois do merge em dev (DEC-673) e o iPhone, em PR próprio.
- Exceção para as 6 capturas `and-cardapio-aprovado-*` (72% a 78%): Guilherme, 21:13 UTC, "sim pode seguir assim" (DEC-1222, DIV-1222). Esta thread leva o `BannerStack` ao Android num PR próprio, logo depois do PR 601.

## Android em cima da leitura da própria escrita (2026-12-25)

- A main trouxe a versão gravada das leituras (ADR-0078, PR 672). A lista passou a usar `NutritionApi`, e o PR do Android saiu da branch do 601 para `claude/project-thread-qha5fg`, num PR novo que o substitui. O código da lista é o mesmo.
- Suíte `unit-jvm` completa do `app-android` na nuvem, no commit 2ca8c40b6: 2.496 testes, nenhuma falha e nenhum pulado.
- Capturas refeitas só da lista e do Cardápio (138). As da lista ficaram de 96% a 99%. As do Cardápio não mudaram além do ruído do desenho (até 0,3 ponto); as seis `and-cardapio-aprovado-*` seguem na exceção da DEC-1222, e o resto do Cardápio abaixo de 95% já estava assim e é da frente do visual do Android.
- As jornadas Maestro 01 e 02 do módulo rodam no MacBook Air, pela thread do E2E.
