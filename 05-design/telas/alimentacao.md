---
id: TELAS-ALI
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao, 05-design/design-system, 05-design/design-system/componentes, 05-design/telas/saude-e-exercicios.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-31
---

# Telas de alimentação: cardápio, diário, receitas e alimentos

Protótipo navegável do módulo [`02-alimentacao`](../../01-requisitos-funcionais/02-alimentacao/README.md), feito a pedido do responsável em 2026-12-12 junto com os requisitos do diário alimentar. Um app de nutrição de mercado (Lifesum) serviu só de **referência de funcionalidades**: resumo do dia com restante e macros, refeições com faixa recomendada, botão de adicionar escolhendo a refeição, busca com recentes, favoritos e vários itens escolhidos, detalhe do alimento com medidas, distribuição de macros e nutrientes, leitor de código de barras e selo de verificado. Marca, ícones, cores, layout e textos são **próprios** do My Family Pal; nenhuma captura de tela foi copiada para o repositório, e os dados mostrados são os [dados de exemplo canônicos](../../01-requisitos-funcionais/_artefatos/dados-de-exemplo/README.md) (`ART-DADOS-EXEMPLO`): Guilherme ("Você"), Marina e a dependente Lia.

Design é nível 4: o protótipo **não cria requisitos**. As perguntas `ALI-P-21` a `ALI-P-36` foram decididas na revisão r01 de 2026-12-12 (`ALI-P-33` adiada); o selo "A decidir" só aparece onde algo segue aberto (`ALI-P-12`).

## Como abrir

```sh
cd 05-design                      # a partir da raiz do repositório
python3 -I -m http.server 8000
```

Abra `http://localhost:8000/telas/1-rascunho/alimentacao/Diario/Diario.dc.html`. Parâmetros: `?state=<id>&theme=system|light|dark&size=compact|medium|expanded|large`. A aba **Alimentação** abre o Cardápio; o seletor de seção leva a Diário, Receitas e Alimentos.

## Telas

| # | Tela | O que mostra | Estados | Requisitos |
|---|---|---|---|---|
| 1 | [Diario](3-aprovado/alimentacao/Diario/README.md) | Resumo do dia, refeições com faixa e situação, Comi o planejado, detalhe da refeição, editar, remover, copiar, outros dias, nutrientes, outro adulto, dependente, sem conexão | 17 | RF-ALI-DIARIO-001, -002, -006, -008, -010 a -016; RF-ALI-RESTRICAO-005 |
| 2 | [AdicionarAlimento](3-aprovado/alimentacao/AdicionarAlimento/README.md) | Busca com consumo do dia, recentes, favoritos, escolhidos, detalhe com Quanto?, líquido, receita, aviso de restrição, leitor e código não encontrado, calorias rápidas | 15 | RF-ALI-DIARIO-003, -004, -005, -007, -009, -017; RF-ALI-ALIMENTO-001, -002, -003, -008, -010, -011, -013 a -015; RF-ALI-RESTRICAO-005 |
| 3 | [Alimentos](3-aprovado/alimentacao/Alimentos/README.md) | Catálogo da família e base, categorias, detalhe base (só leitura) e da família, cadastrar por 100 g ou porção do rótulo, medidas, alérgenos, excluir | 11 | RF-ALI-ALIMENTO-001, -003 a -007, -009 a -016; RF-ALI-RESTRICAO-006 |
| 4 | [Receitas](3-aprovado/alimentacao/Receitas/README.md) | Lista com aviso de restrição, detalhe com valores por ingrediente e nutrientes por porção, criar com as refeições em que se aplica, ingrediente na medida, editar, excluir | 9 | RF-ALI-RECEITA-001 a -005, -007 a -009; RF-ALI-RESTRICAO-005 |
| 5 | [Cardapio](3-aprovado/alimentacao/Cardapio/README.md) | Semana com cobertura das metas, gerar, rascunho, avisos, aprovar, ajustar refeição, repetir refeição e semana, semana passada, hoje | 13 | RF-ALI-CARDAPIO-001 a -006, -008 a -012; RF-ALI-RESTRICAO-004; RF-ALI-MACRO-007 |
| 6 | [MetaNutricional](3-aprovado/alimentacao/MetaNutricional/README.md) | Meta em gramas ou calorias e %, restaurar padrão, sugerida pelo objetivo de peso, meta antiga, dependente, outro adulto, histórico, remover | 10 | RF-ALI-MACRO-001 a -012 |
| 7 | [Restricoes](3-aprovado/alimentacao/Restricoes/README.md) | Dieta, alergias e intolerâncias do catálogo, dependente | 5 | RF-ALI-RESTRICAO-001 a -003 |
| 8 | [ListaDeCompras](3-aprovado/alimentacao/ListaDeCompras/README.md) | Lista única da família: o que falta comprar, escrever, editar, remover, marcar, comprados, limpar, mudar a ordem, sem conexão | 11 | RF-ALI-COMPRAS-001 a -008 |

`RF-ALI-ALIMENTO-009` (catálogo base só leitura) aparece em Alimentos `detalheBase`; `RF-ALI-RECEITA-006` (macros calculados) em Receitas `detalhe` e `criar`. Fluxos: [01. Registrar o que comeu](../fluxos/3-aprovado/alimentacao/01-registrar-no-diario/README.md), [02. Planejar a semana](../fluxos/3-aprovado/alimentacao/02-planejar-a-semana/README.md) e [03. Metas, restrições e alimentos](../fluxos/3-aprovado/alimentacao/03-meta-restricoes-e-catalogo/README.md).

## Decisões de design system

Componentes novos, em [`componentes/1-rascunho/`](../design-system/componentes/1-rascunho/README.md), com classes na seção "Alimentação" de `mfp-components.css`:

| Componente | Para quê | Por que não um existente |
|---|---|---|
| [EnergySummary](../design-system/componentes/3-aprovado/EnergySummary/README.md) | Resumo do dia: anel com o restante, consumido e meta, barra por macro | StatGroup não tem anel nem "feito / meta"; ProgressBar é uma parte dele |
| [MealLog](../design-system/componentes/3-aprovado/MealLog/README.md) | Refeição do diário: faixa, situação, itens, Comi o planejado | MealCard é do cardápio (receita e porções por membro), não de registros |
| [FoodItem](../design-system/componentes/3-aprovado/FoodItem/README.md) | Alimento ou receita em lista: macros, selos e escolher | ListItem não tem macros nem estado "escolhido" |
| [NutritionFacts](../design-system/componentes/3-aprovado/NutritionFacts/README.md) | Tabela de nutrientes do catálogo, com pai e filhos e parcial | Não havia tabela de nutrientes |
| [MacroSplit](../design-system/componentes/3-aprovado/MacroSplit/README.md) | Distribuição das calorias em % e gramas | A MacroBar do MealCard não traz % nem gramas e continua no cardápio |
| [ScannerFrame](../design-system/componentes/3-aprovado/ScannerFrame/README.md) | Moldura do leitor de código de barras | Não havia (ADR-0048) |

Regras aplicadas: as cores dos macros são só os tokens `--mfp-macro-proteina` (sálvia), `--mfp-macro-carboidrato` (nogueira) e `--mfp-macro-gordura` (porcelana), sempre com o texto ao lado; o fundo do resumo é `module-alimentacao-bg`; acima da meta ou fora da faixa **não** usa vermelho; alérgenos e avisos de restrição são `warning` (latão). Nenhum token novo foi criado.

## Direção visual

- **Calma, não cobrança.** "Restam 953 kcal" em destaque; acima da meta, o anel fica completo e o texto diz quanto passou, sem vermelho; a situação da refeição é informativa.
- **Família em primeiro plano.** Chips de membro no diário, na meta e nas restrições; o cardápio é um só, com as porções de cada um e a cobertura por pessoa; avisos de restrição dizem de quem é a restrição.
- **Registrar rápido.** Fab "Adicionar" com a refeição da hora marcada, recentes primeiro, vários itens de uma vez, "Comi o planejado" e calorias rápidas.
- **Números legíveis.** Fraunces nos números grandes; `tabular-nums` em kcal e gramas; unidade sempre escrita; medidas caseiras ("1 colher de sopa · 15 g").
- **Sem imagens de comida.** Receitas não têm foto na primeira implementação (`BL-ALI-RECEITA-01`); listas não têm ilustrações de alimentos.

## Diferenças de propósito em relação à referência

| Na referência | Aqui | Por quê |
|---|---|---|
| "Burned" soma exercício ao restante | Não há | `ALI-P-34`: o app não estima gasto calórico nesta fase |
| Barra de abas com o diário como tela inicial | Seção "Diário" dentro de Alimentação | `RN-APP-NAV-008`; mudança proposta em `ALI-P-35` (DIV-014) |
| "Track with AI", foto do prato, comparar produtos, programas | Fora | `ALI-P-30`, `ALI-P-33`; o registro pelo assistente é do módulo 04 |
| Ilustrações por refeição, verde-limão e vermelho | Design system próprio | Marca do My Family Pal |
| Dados de perfil (peso, altura, nascimento) | Não copiados | Dados pessoais; a meta sugerida usa o objetivo de peso do módulo 03 e espera `ALI-P-25` |

## Rastreabilidade

| Requisito | Tela e estado |
|---|---|
| RF-ALI-DIARIO-001, -013, -014 Diário do dia, faixa, resumo | Diario `hoje`, `acima`, `lia` (sem meta) |
| RF-ALI-DIARIO-002 Navegar entre dias | Diario `ontem`, `futuro` |
| RF-ALI-DIARIO-003 Registrar alimento | AdicionarAlimento `busca`, `resultados`, `detalhe`, `registrado` |
| RF-ALI-DIARIO-004 Código de barras | AdicionarAlimento `leitor`, `digitarCodigo` |
| RF-ALI-DIARIO-005 Receita | AdicionarAlimento `receita` |
| RF-ALI-DIARIO-006 Comi o planejado | Diario `hoje`, `comiPlanejado`, `avisoPlanejado` |
| RF-ALI-DIARIO-007 Calorias rápidas | AdicionarAlimento `caloriasRapidas` |
| RF-ALI-DIARIO-008 Editar e remover | Diario `itemAcoes`, `editar`, `removido` |
| RF-ALI-DIARIO-009 Favoritos e recentes | AdicionarAlimento `busca`, `favoritos` |
| RF-ALI-DIARIO-010 Copiar refeição | Diario `copiarRefeicao`, `copiado` |
| RF-ALI-DIARIO-011 Outro membro | Diario `marina`, `lia` |
| RF-ALI-DIARIO-012 Nutrientes do dia | Diario `nutrientes` |
| RF-ALI-DIARIO-015 Botão Adicionar | Diario `menuAdd` |
| RF-ALI-DIARIO-016 Detalhe da refeição | Diario `refeicao` |
| RF-ALI-DIARIO-017 Vários itens | AdicionarAlimento `escolhidos`, `avisoVarios`, `descartar` |
| RF-ALI-DIARIO-018 Ingredientes no diário | Diario `hoje`, `ingredientes`, `ingredientesAbertos` |
| RF-ALI-DIARIO-019 Ajustar os ingredientes ao registrar | Diario `registrarFlexivel`, `registrarOutros`, `registrarSemIngrediente`, `ingredientesSemUm`, `editarFlexivel`; AdicionarAlimento `receita`, `receitaFlexivel` |
| RF-ALI-DIARIO-020 Alterar calorias rápidas | Diario `editarRapidas`, `editarRapidasAviso`; AdicionarAlimento `caloriasRapidasAviso` |
| RF-ALI-ALIMENTO-001 a -016 | Alimentos (todos os estados); AdicionarAlimento `resultados`, `detalhe`, `liquido`, `naoEncontrado` |
| RF-ALI-RECEITA-001 a -009 | Receitas (todos os estados) |
| RF-ALI-RECEITA-012 Ingrediente flexível | Receitas `ingrediente`, `ingredienteFlexivel`, `detalheFlexivel` |
| RF-ALI-RECEITA-013 e RF-ALI-ALIMENTO-022 Ingrediente pelo código de barras | Receitas e Alimentos `escolherIngrediente`, `leitorIngrediente`, `digitarCodigoIngrediente`, `naoEncontradoIngrediente`, `ingrediente` |
| RF-ALI-CARDAPIO-001 a -012 | Cardapio (todos os estados) |
| RF-ALI-CARDAPIO-014 Ajuste dos ingredientes flexíveis | Cardapio `semanaFlexivel`, `refeicaoFlexivel`, `hojeFlexivel` |
| RF-ALI-CARDAPIO-015 Ajustar pela barra, com o impacto no dia | Cardapio `refeicao`, `refeicaoFlexivel`, `refeicaoFlexivelAjustada`, `refeicaoFlexivelMarina`, `refeicaoFlexivelLia`, `trocarReceita` |
| RF-ALI-CARDAPIO-016 Montar passo a passo | Cardapio `vazio`, `guia`, `montarInicio`, `montarDia`, `montarDiaPronto`, `montarCopiar`, `montarCopiarPrimeiro`, `montarCopiado`, `montarRepetir`, `montarResumo`, `montarSubstituir`, `montarContinuar` |
| RF-ALI-CARDAPIO-017 Flexíveis no lugar da porção | Cardapio `semanaFlexivel`, `hojeFlexivel` |
| RF-ALI-CARDAPIO-018 Acompanhar a geração | Cardapio `gerando`, `gerandoDemorado`, `gerandoMovimentoReduzido`, `montarCompletando` |
| RF-ALI-CARDAPIO-019 Limpar o dia | Cardapio `maisAcoes`, `limparDia`, `diaLimpo` |
| RF-ALI-CARDAPIO-020 Descartar o cardápio | Cardapio `maisAcoes`, `descartar`, `descartado` |
| RF-ALI-CARDAPIO-021 Refeição com vários alimentos | AdicionarAlimento `cardapioBusca`, `cardapioResultados`, `cardapioDetalhe`, `cardapioEscolhidos`, `cardapioAviso`; Cardapio `montarDia`, `montarVarios`, `montarVariosPronto`, `semanaVarios`, `refeicaoVarios` |
| RF-ALI-COMPRAS-001 a -007 | ListaDeCompras (todos os estados); Cardapio `semana`, `aprovado` (`-001`, `-002`) |
| RF-ALI-COMPRAS-008 | Diario, Cardapio, Receitas e Alimentos (estados com o seletor de seção); ListaDeCompras `lista` |
| RF-ALI-MACRO-001 a -012 | MetaNutricional (todos os estados); Cardapio `semana` (`-007`) |
| RF-ALI-RESTRICAO-001 a -003 | Restricoes |
| RF-ALI-RESTRICAO-004 | Cardapio `gerar`, `refeicao`, `refeicaoNaoLida`; AdicionarAlimento `cardapioAviso`, `cardapioNaoLida`, `cardapioSemLista` |
| RF-ALI-RESTRICAO-005 | AdicionarAlimento `aviso`, `avisoVarios`; Diario `avisoPlanejado`; Diario `lia`; Receitas `lista`, `detalhe` |
| RF-ALI-RESTRICAO-006 | Alimentos `alergenos`, `detalheFamilia` |

## Critério para aprovar

Todas as telas e os componentes novos em `3-aprovado`.
