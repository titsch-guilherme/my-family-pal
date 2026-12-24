---
status: ativo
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

## Android (2026-12-24)

- App Android no MacBook Air: ícone do carrinho no topo do Cardápio, "Ver lista" depois de aprovar e a tela da lista, em `:feature:menu` (a lista usa a mesma porta `MenuGateway`; um módulo de feature não pode depender de outro).
- Cada mudança aparece na hora e vai ao serviço em fila, uma por vez. A lista guardada no aparelho abre sem conexão, só para leitura.
- Design system: `MfpAccordion` controlado, caixa de marcar avulsa, `MfpIconButton(quiet)`, item de lista desabilitado e esqueleto em caixa.
- Testes: 2.364 passaram (variantes debug e mock, `:core`), `verifyArchitecture` passou. As 54 capturas da lista ficaram entre 95,9% e 99,7% do protótipo.
- As capturas do Cardápio foram refeitas por causa do ícone novo. As que já estavam abaixo de 95% antes deste PR continuam abaixo, na mesma nota.
- Nas capturas de adicionar e editar a moldura mantém o foco (`comFoco`): sair do campo salva e o fecha.
- Falta: jornada E2E do Android depois do merge em dev (DEC-673) e o iPhone, em PR próprio.
- Exceção para as 6 capturas `and-cardapio-aprovado-*` (72% a 78%): Guilherme, 21:13 UTC, "sim pode seguir assim" (DEC-1222, DIV-1222). Esta thread leva o `BannerStack` ao Android num PR próprio, logo depois do PR 601.
