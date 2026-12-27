---
id: RN-ALI-COMPRAS
status: proposto
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras]
afeta: [app-android, app-ios, web-app, api-agente, servico-alimentacao]
atualizado: 2026-12-26
---

# regras-de-negocio — lista-de-compras

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-ALI-COMPRAS-001 | **Uma lista por família**, permanente: não é por semana nem por pessoa, e ninguém precisa criá-la. Tem duas partes: **a comprar** e **comprados**. | pedido (2026-12-24) | RF-ALI-COMPRAS-001 |
| RN-ALI-COMPRAS-002 | **Dois tipos de item, com a mesma aparência.** O **item do cardápio** é um alimento com a quantidade ao lado, calculada pelo app. O **item escrito** é um texto livre de 1 a 120 caracteres; se a pessoa quer uma quantidade, escreve no texto ("Leite 2 L"). Confirmar no teclado ou sair do campo salva. O app não tenta ligar um item escrito a um alimento, então "Frango" escrito e "Peito de frango" do cardápio são duas linhas. | pedido (2026-12-24) | RF-ALI-COMPRAS-002, -004 |
| RN-ALI-COMPRAS-003 | **Quando os ingredientes entram:** ao **aprovar** o cardápio de uma semana, sem outro toque (decidido em 2026-12-23, ALI-P-42). Rascunho não mexe na lista. Contam os dias **a partir do dia da primeira aprovação** daquela semana: aprovar na quarta não traz a segunda e a terça. No primeiro uso, a lista já abre com o que falta dos cardápios aprovados da semana atual e das próximas. | pedido (2026-12-24) | RF-ALI-COMPRAS-002 |
| RN-ALI-COMPRAS-004 | **Quanto entra:** para cada ingrediente de cada refeição, a quantidade por porção da receita × as porções de cada membro (`RN-ALI-CARDAPIO-004`), com os ingredientes flexíveis na quantidade ajustada (`RN-ALI-CARDAPIO-017`, `-018`). O alimento que está direto no cardápio (`RN-ALI-ALIMENTO-021`) e o alimento composto (`RN-ALI-ALIMENTO-020`) entram também; o composto entra pelos ingredientes dele. Os alimentos do dia a dia (`RN-ALI-MACRO-017`) não entram (decidido em 2026-12-23, ALI-P-45). | derivado | RF-ALI-COMPRAS-002 |
| RN-ALI-COMPRAS-005 | **Um alimento, uma linha:** o mesmo alimento em várias refeições, ou em duas semanas aprovadas, vira uma linha com a soma. | derivado | RF-ALI-COMPRAS-002, -003 |
| RN-ALI-COMPRAS-006 | **Quantidade fácil de comprar:** em g ou mL, na unidade configurada no app (`RN-ALI-ALIMENTO-011`), arredondada **para cima** ao múltiplo de 5; a partir de 1.000, em kg ou L com até duas casas, também para cima. Se todas as receitas usam o alimento na **mesma medida própria** dele (unidade, grande, caixinha, fatia), mostra essa medida, arredondada para cima ao inteiro. Xícara e colher são medidas de cozinha: aparecem em g ou mL. O arredondamento é só na exibição. | derivado | RF-ALI-COMPRAS-002 |
| RN-ALI-COMPRAS-007 | **O que falta comprar:** para cada alimento e semana, a linha mostra o que o cardápio aprovado pede **menos** o que já foi marcado como comprado para aquela semana. Quando o cardápio aprovado muda (ajustar, replicar, ou gerar e aprovar de novo), a linha é recalculada: aumenta, diminui ou some. O que já está em comprados nunca muda; se faltar mais, entra uma linha só com a diferença. Enquanto a semana volta a rascunho, a lista fica como estava até a nova aprovação. | derivado | RF-ALI-COMPRAS-003 |
| RN-ALI-COMPRAS-008 | **O que a pessoa mexeu é dela:** o item do cardápio **removido** ("já tenho em casa") não volta naquela semana, mesmo que o cardápio mude. O item do cardápio **editado** vira item escrito, com o texto que a pessoa deixou, e o app não o altera nem traz o alimento de novo naquela semana. Na semana seguinte, o alimento volta a entrar normalmente. | derivado | RF-ALI-COMPRAS-003, -004 |
| RN-ALI-COMPRAS-009 | **Fim da semana:** quando a semana termina, o que ela pediu e não foi comprado sai da lista. Item escrito nunca sai sozinho de "a comprar". | derivado | RF-ALI-COMPRAS-003 |
| RN-ALI-COMPRAS-010 | **Marcar** leva o item para o topo de comprados, riscado. **Desmarcar** o devolve ao fim de "a comprar"; se já houver uma linha do mesmo alimento, as duas viram uma. Comprados fica recolhido, com a contagem ("4 comprados"), e abre ao tocar. A tela abre sempre com ele recolhido. | pedido (2026-12-24) | RF-ALI-COMPRAS-005 |
| RN-ALI-COMPRAS-011 | **Ordem:** a ordem de "a comprar" é da família, igual para todos. Item escrito entra no fim. Os itens do cardápio entram depois do que já está na lista, na ordem das categorias do `_artefatos/catalogo-de-categorias-de-alimentos` (frutas perto de frutas), sem título de categoria. Recalcular uma quantidade não muda o lugar da linha. Arrastar tem alternativa sem arrastar: tocar na alça abre "Mover para cima" e "Mover para baixo" (`RNF-USAB`). | pedido (2026-12-24) | RF-ALI-COMPRAS-006 |
| RN-ALI-COMPRAS-012 | **Limpar comprados** apaga todos os comprados de uma vez, com "Desfazer". Limpar não faz o app pedir de novo o que já foi comprado para a semana. Sem limpar, cada comprado some sozinho **30 dias** depois de marcado (decidido em 2026-12-23, ALI-P-46). | derivado | RF-ALI-COMPRAS-007 |
| RN-ALI-COMPRAS-013 | **Permissões:** todo membro da família com conta vê, adiciona, edita, marca, reordena e limpa, inclusive o dependente com conta vinculada (decidido em 2026-12-23, ALI-P-43). Quem não é da família não vê. O assistente tem as mesmas permissões de quem está no chat. | derivado | todos |
| RN-ALI-COMPRAS-014 | **Várias pessoas ao mesmo tempo:** cada mudança vale por item, então duas pessoas marcando itens diferentes não se atrapalham. No mesmo item, vale a última mudança. A tela atualiza ao abrir, ao voltar para o app e ao puxar (`RN-APP-DADOS-001`, `-003`); não há aviso em tempo real. | derivado | RF-ALI-COMPRAS-001, -005 |
| RN-ALI-COMPRAS-015 | **Sem conexão:** a lista guardada continua visível, com o aviso padrão, e não dá para mudar nada, como no resto do app (`RN-APP-DADOS-004`, `-005`) (decidido em 2026-12-23, ALI-P-44). | `RN-APP-DADOS-005` | RF-ALI-COMPRAS-001 |
| RN-ALI-COMPRAS-016 | **Limite:** até 300 itens a comprar. No limite, "Adicionar item" explica que é preciso comprar ou remover algo; os itens do cardápio entram mesmo assim. | derivado | RF-ALI-COMPRAS-004 |
| RN-ALI-COMPRAS-017 | **Por onde se abre a lista:** o ícone "Lista de compras" fica no topo das quatro seções da Alimentação (Diário, Cardápio, Receitas e Alimentos), à direita do título e antes de "Mais ações", em todos os tamanhos de tela e para todo membro com conta. No Diário de outro membro, o ícone abre a mesma lista, que é da família. Continua visível com a seção vazia, carregando ou sem conexão. As telas internas (as que têm "Voltar") não mostram o ícone. "Voltar" na lista leva à seção de onde a pessoa veio; aberta por um link direto, leva ao Cardápio. "Ver lista", ao aprovar o cardápio, continua igual. | pedido (2026-12-26) | RF-ALI-COMPRAS-008 |

## Estados do item

| Estado | Vai para | Quando |
|---|---|---|
| A comprar | Comprado | Marcar |
| A comprar | (removido) | Remover; ou, no item do cardápio, o cardápio deixar de pedir ou a semana terminar |
| Comprado | A comprar | Desmarcar |
| Comprado | (apagado) | Limpar comprados, ou 30 dias depois |

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Lista vazia | "Nada para comprar. Aprove o cardápio da semana e os ingredientes aparecem aqui, ou escreva um item." |
| Item removido | "{item} removido." · Desfazer |
| Comprados limpos | "{n} comprados apagados." · Desfazer |
| Cardápio aprovado (tela Cardápio) | "Cardápio de {semana} aprovado." · Ver lista |
| Limite de itens | "A lista chegou a 300 itens. Marque ou remova algum para adicionar outro." |
