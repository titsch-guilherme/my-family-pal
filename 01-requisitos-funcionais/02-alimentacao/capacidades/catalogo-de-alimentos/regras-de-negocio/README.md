---
id: RN-ALI-ALIMENTO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos]
afeta: [app-android, app-ios, web-app, api-agente, servico-alimentacao, web-admin-app]
atualizado: 2026-12-07
---

# regras-de-negocio — catalogo-de-alimentos

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-ALI-ALIMENTO-001 | O **catálogo base** é mantido só por operadores. Para as famílias é somente leitura. Um item desativado deixa de aparecer nas buscas, mas continua válido em alimentos da família e receitas que já o usam. | pedido (iteração 1); derivado | RF-ALI-ALIMENTO-001, -009 |
| RN-ALI-ALIMENTO-002 | Um **alimento da família** pertence a uma família, é visível a todos os membros e só é criado, editado ou excluído por membros adultos. Dependente com conta vinculada não altera o catálogo. | pedido (iteração 1); (decidido em 2026-12-07, PQ-026) | RF-ALI-ALIMENTO-005, -006, -007 |
| RN-ALI-ALIMENTO-003 | "Adicionar ao catálogo da família" cria um alimento da família com os valores copiados do item base, porção padrão editável e referência ao item de origem. Mudanças posteriores no base **não** alteram o alimento da família. Um item base só pode ser adicionado uma vez por família. | protótipo; [sugestão ALI-P-13] | RF-ALI-ALIMENTO-004 |
| RN-ALI-ALIMENTO-004 | Todo alimento tem **valores por 100 g**: proteína, carboidrato e gordura em gramas (0 a 100, uma casa decimal) e calorias (kcal). Não há outros nutrientes nesta fase. Esses valores são a representação interna, em unidades internacionais (g, kcal, mL); a exibição converte para a unidade escolhida nas configurações do app (`RN-ALI-ALIMENTO-011`). | protótipo; [sugestão ALI-P-14]; (decidido em 2026-12-07, PQ-147) | RF-ALI-ALIMENTO-003, -005 |
| RN-ALI-ALIMENTO-005 | Em alimento próprio, nome é obrigatório (1 a 80 caracteres); marca é opcional (até 60); os três macros são obrigatórios e sua soma não passa de 100 g por 100 g; calorias são opcionais: se omitidas, são calculadas por 4 kcal/g de proteína e carboidrato e 9 kcal/g de gordura; se informadas, valem como informadas (rótulo da embalagem). Porção padrão em gramas (valor interno), maior que 0 (padrão 100 g); exibida na unidade configurada. | protótipo; [sugestão ALI-P-09] | RF-ALI-ALIMENTO-005, -006 |
| RN-ALI-ALIMENTO-006 | **Código de barras:** de 8 a 14 dígitos (formatos EAN-8, UPC-A, EAN-13 e GTIN-14). Único no catálogo base e único no catálogo de cada família. A busca por código procura primeiro no catálogo da família e depois no base. | pedido (iteração 1); derivado | RF-ALI-ALIMENTO-002, -008 |
| RN-ALI-ALIMENTO-007 | A busca por nome ignora maiúsculas e acentos, exige ao menos 2 caracteres, procura em nome e marca, mostra a origem de cada item e lista primeiro os da família. | derivado | RF-ALI-ALIMENTO-001 |
| RN-ALI-ALIMENTO-008 | A leitura do código pela câmera depende de permissão do sistema; sem ela, o código pode ser digitado. O produto não encontrado leva ao cadastro com o código preenchido. [sugestão ALI-P-12]: o produto cadastrado pode ser sugerido ao catálogo base (fila de revisão do operador). | protótipo; [sugestão ALI-P-12] | RF-ALI-ALIMENTO-002, -008 |
| RN-ALI-ALIMENTO-009 | Editar um alimento da família recalcula as receitas que o usam (`RN-ALI-RECEITA-005`); cardápios já gerados guardam uma cópia e não mudam (`RN-ALI-RECEITA-006`). O mesmo vale para receitas que usam diretamente um item do catálogo base quando o operador o corrige [sugestão BKO-P-03]. | derivado | RF-ALI-ALIMENTO-006 |
| RN-ALI-ALIMENTO-011 | **Unidades de medida:** a unidade de medida é uma configuração do app (ex.: g/mL ou oz/fl oz). Internamente tudo é armazenado em unidades internacionais (SI) e convertido só na camada de apresentação; entradas do usuário em outra unidade são convertidas ao salvar. | (decidido em 2026-12-07, PQ-147) | RF-ALI-ALIMENTO-003, -005 |
| RN-ALI-ALIMENTO-012 | **Catálogo base inicial dos EUA:** o catálogo base começa com alimentos do mercado americano (fonte candidata: USDA FoodData Central para alimentos genéricos e Open Food Facts para produtos com código de barras; a escolha final e a licença seguem em `ALI-P-12` e na arquitetura). Nomes e textos do catálogo ficam em en-US inicialmente; a internacionalização da interface é tratada em `02-requisitos-nao-funcionais/01-sistema/internacionalizacao`. | (decidido em 2026-12-07, PQ-147) | RF-ALI-ALIMENTO-001, -002 |
| RN-ALI-ALIMENTO-010 | Um alimento da família que é ingrediente de alguma receita não pode ser excluído; o app lista as receitas. | derivado | RF-ALI-ALIMENTO-007 |

## Estados (se aplicável)

| Estado | Significado | Vai para | Quando |
|---|---|---|---|
| Ativo (base) | Aparece nas buscas | Inativo | Operador desativa |
| Inativo (base) | Fora das buscas; continua válido onde já usado | Ativo | Operador reativa |
| Ativo (família) | Alimento da família | Excluído | Exclusão permitida por `RN-ALI-ALIMENTO-010` |

O estado Ativo/Inativo é gerido no backoffice: ver `01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base`.

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Produto não encontrado | "Não encontramos este produto. Quer cadastrá-lo?" |
| Código inválido | "O código deve ter de 8 a 14 números." |
| Soma de macros maior que 100 g | "Proteína, carboidrato e gordura somam mais de 100 g em 100 g. Confira os valores." |
| Exclusão bloqueada | "Este alimento é usado em: {receitas}. Remova-o dessas receitas antes de excluir." |
| Câmera negada | "Sem acesso à câmera. Você pode digitar o código ou buscar pelo nome." |
