---
id: REV-ALI-2026-12-12-r02
status: registrado
deriva_de: [10-revisoes-de-requisitos/02-alimentacao/revisoes/2026-12-12-r02/decisoes.json]
afeta: [01-requisitos-funcionais/02-alimentacao]
atualizado: 2026-12-12
---

# Rodada 2026-12-12-r02 — 02-alimentacao

Revisor: **Guilherme** · exportado em 2026-12-12T20:29:43.683Z · registrado em 2026-12-12T20:43:41

Resultado: **99 aprovados**, **7 rejeitados (retrabalho)**, 2 sem decisão, de 108 itens.

## Retrabalho (rejeitados)

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Requisito | RF-ALI-CARDAPIO-002 | Gerar o cardápio da semana | Adicionar caso de uso, se o u |
| ADR | ADR-0024 | Provedor de LLM: Amazon Bedrock (proposto) | adiar, remover usecases e requisitos que precisem de LLM |
| ADR | ADR-0047 | Valores nutricionais por 100 g ou 100 mL, medidas convertidas no serviço e valores congelados no registro | adiar impl do requisito de foto da receita, nao temos LLM por enquanto |
| Tela | alimentacao/AdicionarAlimento | Adicionar alimento | Criar componente energy-summary-compact para exibir  qual a tela alvo de cadastrar ? receita ou alimento? receitas tambem podem aparecer na lista e serem adicionadas de forma rapida |
| Tela | alimentacao/Cardapio | Cardápio | no ajuste de refeiçao o label porçao está sobrepondo o valor no campo  remover usecase de "Pedidos para esta semana (opcional)" as ADRs de LLM nao foram aprovadas e estão adiadas |
| Tela | alimentacao/Diario | Diário | acima da meta esta muito grande, trocar apenas 1 palavra e mostrar o nro como um + ao lado |
| Tela | alimentacao/Receitas | Receitas | Na tela de Criar adicionar campo para definir quais refeicoes aquela receita se aplica, café da manha, almoco/janta, lanches O input com o label porçoes está sobrepondo o valor do campo |

## Aprovados

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Módulo | MOD-ALI | 02-alimentacao | — |
| Capacidade | CAP-ALI-CARDAPIO | cardapio-semanal | — |
| Requisito | RF-ALI-CARDAPIO-001 | Ver o cardápio da semana | — |
| Requisito | RF-ALI-CARDAPIO-003 | Ver a cobertura das metas por membro e por dia | — |
| Requisito | RF-ALI-CARDAPIO-004 | Ajustar uma refeição | — |
| Requisito | RF-ALI-CARDAPIO-005 | Aprovar o cardápio | — |
| Requisito | RF-ALI-CARDAPIO-006 | Gerar de novo, substituindo o cardápio existente | — |
| Requisito | RF-ALI-CARDAPIO-008 | Navegar entre semanas e consultar semanas passadas | — |
| Requisito | RF-ALI-CARDAPIO-009 | Avisos quando não é possível atender as metas | — |
| Requisito | RF-ALI-CARDAPIO-010 | Replicar (duplicar) uma refeição de outro dia ou refeição | — |
| Requisito | RF-ALI-CARDAPIO-012 | Replicar (duplicar) um cardápio semanal anterior | — |
| Requisito | RF-ALI-CARDAPIO-011 | Consultar o cardápio de hoje | — |
| Capacidade | CAP-ALI-ALIMENTO | catalogo-de-alimentos | — |
| Requisito | RF-ALI-ALIMENTO-001 | Buscar alimento por nome | — |
| Requisito | RF-ALI-ALIMENTO-002 | Buscar alimento por código de barras | — |
| Requisito | RF-ALI-ALIMENTO-003 | Ver detalhes do alimento | — |
| Requisito | RF-ALI-ALIMENTO-004 | Adicionar alimento do catálogo base ao catálogo da família | — |
| Requisito | RF-ALI-ALIMENTO-005 | Cadastrar alimento próprio | — |
| Requisito | RF-ALI-ALIMENTO-006 | Editar alimento próprio | — |
| Requisito | RF-ALI-ALIMENTO-007 | Excluir alimento próprio | — |
| Requisito | RF-ALI-ALIMENTO-008 | Código de barras não encontrado | — |
| Requisito | RF-ALI-ALIMENTO-009 | Catálogo base somente leitura para a família | — |
| Requisito | RF-ALI-ALIMENTO-010 | Medidas do alimento ("Quanto?") | — |
| Requisito | RF-ALI-ALIMENTO-011 | Alimento líquido em mililitros | — |
| Requisito | RF-ALI-ALIMENTO-012 | Categoria do alimento | — |
| Requisito | RF-ALI-ALIMENTO-013 | Informação nutricional completa | — |
| Requisito | RF-ALI-ALIMENTO-014 | Distribuição das calorias por macro | — |
| Requisito | RF-ALI-ALIMENTO-015 | Selo de alimento verificado | — |
| Requisito | RF-ALI-ALIMENTO-016 | Cadastrar alimento com os valores de uma porção do rótulo | — |
| Capacidade | CAP-ALI-RECEITA | catalogo-de-receitas | — |
| Requisito | RF-ALI-RECEITA-001 | Listar e buscar receitas da família | — |
| Requisito | RF-ALI-RECEITA-002 | Ver receita | — |
| Requisito | RF-ALI-RECEITA-003 | Criar receita | — |
| Requisito | RF-ALI-RECEITA-004 | Editar receita | — |
| Requisito | RF-ALI-RECEITA-005 | Excluir receita | — |
| Requisito | RF-ALI-RECEITA-006 | Macros calculados da receita | — |
| Requisito | RF-ALI-RECEITA-008 | Ingrediente numa medida do alimento | — |
| Requisito | RF-ALI-RECEITA-009 | Valores por ingrediente e nutrientes por porção | — |
| Capacidade | CAP-ALI-DIARIO | diario-alimentar | — |
| Requisito | RF-ALI-DIARIO-001 | Ver o diário do dia | — |
| Requisito | RF-ALI-DIARIO-002 | Navegar entre dias (passado e planejado no futuro) | — |
| Requisito | RF-ALI-DIARIO-003 | Registrar um alimento numa refeição | — |
| Requisito | RF-ALI-DIARIO-004 | Registrar pelo leitor de código de barras | — |
| Requisito | RF-ALI-DIARIO-005 | Registrar uma receita da família | — |
| Requisito | RF-ALI-DIARIO-006 | Registrar a refeição planejada no cardápio ("Comi o planejado") | — |
| Requisito | RF-ALI-DIARIO-007 | Registrar calorias rápidas | — |
| Requisito | RF-ALI-DIARIO-008 | Editar e remover um registro | — |
| Requisito | RF-ALI-DIARIO-009 | Favoritos e recentes | — |
| Requisito | RF-ALI-DIARIO-010 | Copiar uma refeição de outro dia | — |
| Requisito | RF-ALI-DIARIO-011 | Diário de outro membro (adulto e dependente) | — |
| Requisito | RF-ALI-DIARIO-012 | Nutrientes do dia | — |
| Requisito | RF-ALI-DIARIO-013 | Faixa recomendada de calorias por refeição | — |
| Requisito | RF-ALI-DIARIO-014 | Resumo do dia: consumido, restante e por macro | — |
| Requisito | RF-ALI-DIARIO-015 | Adicionar pelo botão principal, escolhendo a refeição | — |
| Requisito | RF-ALI-DIARIO-016 | Detalhe da refeição registrada | — |
| Requisito | RF-ALI-DIARIO-017 | Adicionar vários alimentos de uma vez | — |
| Capacidade | CAP-ALI-MACRO | macros-por-membro | — |
| Requisito | RF-ALI-MACRO-001 | Definir a própria meta de macros | — |
| Requisito | RF-ALI-MACRO-002 | Definir a meta de macros de um dependente | — |
| Requisito | RF-ALI-MACRO-003 | Ver meta de macros | — |
| Requisito | RF-ALI-MACRO-004 | Alterar meta de macros | — |
| Requisito | RF-ALI-MACRO-005 | Remover meta de macros | — |
| Requisito | RF-ALI-MACRO-006 | Adulto vê e edita a meta de outro adulto (sem delegação) | — |
| Requisito | RF-ALI-MACRO-007 | Visibilidade da meta entre membros | — |
| Requisito | RF-ALI-MACRO-008 | Histórico de alterações da meta | — |
| Requisito | RF-ALI-MACRO-009 | Definir a meta por calorias e distribuição em % | — |
| Requisito | RF-ALI-MACRO-010 | Calcular uma meta sugerida a partir do objetivo de peso | — |
| Requisito | RF-ALI-MACRO-011 | Restaurar a distribuição padrão | — |
| Requisito | RF-ALI-MACRO-012 | Avisar quando a meta sugerida ficou antiga | — |
| Capacidade | CAP-ALI-RESTRICAO | preferencias-e-restricoes | — |
| Requisito | RF-ALI-RESTRICAO-001 | Definir a dieta do membro | — |
| Requisito | RF-ALI-RESTRICAO-002 | Definir alergias e intolerâncias do membro | — |
| Requisito | RF-ALI-RESTRICAO-003 | Restrições de um dependente | — |
| Requisito | RF-ALI-RESTRICAO-004 | Cardápio respeita as restrições de quem come | — |
| Requisito | RF-ALI-RESTRICAO-005 | Avisos de restrição no alimento, na receita e no diário | — |
| Requisito | RF-ALI-RESTRICAO-006 | Marcar alérgenos e dietas de um alimento da família | — |
| Artefato | ART-CATEGORIAS-ALIMENTOS | Catálogo de categorias de alimentos | — |
| Artefato | ART-MEDIDAS-PORCAO | Catálogo de medidas de porção | — |
| Artefato | ART-NUTRIENTES | Catálogo de nutrientes | — |
| Artefato | ART-OBJETIVOS-NUTRICIONAIS | Catálogo de objetivos nutricionais | — |
| Artefato | ART-RESTRICOES | Catálogo de restrições alimentares | — |
| Pergunta em aberto | ALI-P-33 | O assistente registra refeições a partir de uma **descrição livre** ("comi dois ovos e um pão")? | manter decisão de mover para o RF do assistente |
| ADR | ADR-0046 | Catálogo base de alimentos: cópia própria e versionada, USDA FoodData Central e Open Food Facts (banco separado sob ODbL) | Fazer um requisito 1-off para gerar um artefato com o catalogo inicial de alimentos na primeira implementação, a gestão posterior será no backoffice |
| ADR | ADR-0048 | Leitor de código de barras: no aparelho, sem enviar imagem, e digitação na web | — |
| ADR | ADR-0049 | Registro no próprio diário sem conexão (exceção ao ADR-0042) | — |
| ADR | ADR-0050 | Geração do cardápio por otimização determinística no serviço; o assistente só pede e explica | — |
| Componente | EnergySummary | EnergySummary | — |
| Componente | Fab | Fab | — |
| Componente | FoodItem | FoodItem | — |
| Componente | MacroSplit | MacroSplit | — |
| Componente | MealLog | MealLog | — |
| Componente | NutritionFacts | NutritionFacts | — |
| Componente | ScannerFrame | ScannerFrame | — |
| Tela | alimentacao/Alimentos | Alimentos | — |
| Tela | alimentacao/MetaNutricional | Meta nutricional | — |
| Tela | alimentacao/Restricoes | Dieta e alergias | — |
| Fluxo | alimentacao/01-registrar-no-diario | Fluxo 01. Registrar o que comeu | — |
| Fluxo | alimentacao/02-planejar-a-semana | Fluxo 02. Planejar a semana da família | — |
| Fluxo | alimentacao/03-meta-restricoes-e-catalogo | Fluxo 03. Definir metas e restrições e cuidar dos alimentos da família | — |

## Atenção

Estes itens mudaram entre a geração da página e o registro; a decisão vale para a versão revisada e a próxima auditoria os marca como alterados:

- MOD:02-alimentacao
- CAP:cardapio-semanal
- RF:RF-ALI-CARDAPIO-002
- RF:RF-ALI-CARDAPIO-011
- CAP:catalogo-de-alimentos
- RF:RF-ALI-ALIMENTO-012
- CAP:catalogo-de-receitas
- RF:RF-ALI-RECEITA-001
- RF:RF-ALI-RECEITA-002
- RF:RF-ALI-RECEITA-003
- CAP:diario-alimentar
- RF:RF-ALI-DIARIO-001
- RF:RF-ALI-DIARIO-003
- RF:RF-ALI-DIARIO-005
- RF:RF-ALI-DIARIO-014
- CAP:macros-por-membro
- RF:RF-ALI-MACRO-006
- CAP:preferencias-e-restricoes
- RF:RF-ALI-RESTRICAO-004
- ADR:ADR-0046
- COMP:EnergySummary
- COMP:FoodItem
- TELA:alimentacao/AdicionarAlimento
- TELA:alimentacao/Alimentos
- TELA:alimentacao/Cardapio
- TELA:alimentacao/Diario
- TELA:alimentacao/MetaNutricional
- TELA:alimentacao/Receitas
- TELA:alimentacao/Restricoes
- FLUXO:alimentacao/02-planejar-a-semana

