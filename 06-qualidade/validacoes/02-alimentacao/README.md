---
id: VAL-MOD-ALI
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao, 06-qualidade/validacoes/README.md]
afeta: [06-qualidade/rastreabilidade/README.md]
atualizado: 2026-12-24
---

# Validações — 02-alimentacao

Índice **gerado** por `validacao.py indice` (não edite à mão). Um registro por RF, na pasta da capacidade. Formato e processo: [`06-qualidade/validacoes`](../README.md).

Registros: 80 de 86 RFs; a revalidar: 0.

### `cardapio-semanal`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-ALI-CARDAPIO-001 | Ver o cardápio da semana | em andamento | 8/8 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-CARDAPIO-001.md](cardapio-semanal/RF-ALI-CARDAPIO-001.md) |
| RF-ALI-CARDAPIO-002 | Gerar o cardápio da semana | em andamento | 12/12 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-CARDAPIO-002.md](cardapio-semanal/RF-ALI-CARDAPIO-002.md) |
| RF-ALI-CARDAPIO-003 | Ver a cobertura das metas por membro e por dia | em andamento | 12/12 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-CARDAPIO-003.md](cardapio-semanal/RF-ALI-CARDAPIO-003.md) |
| RF-ALI-CARDAPIO-004 | Ajustar uma refeição | em andamento | 12/12 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-CARDAPIO-004.md](cardapio-semanal/RF-ALI-CARDAPIO-004.md) |
| RF-ALI-CARDAPIO-005 | Aprovar o cardápio | em andamento | 8/8 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-CARDAPIO-005.md](cardapio-semanal/RF-ALI-CARDAPIO-005.md) |
| RF-ALI-CARDAPIO-006 | Gerar de novo, substituindo o cardápio existente | em andamento | 8/8 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-CARDAPIO-006.md](cardapio-semanal/RF-ALI-CARDAPIO-006.md) |
| RF-ALI-CARDAPIO-008 | Navegar entre semanas e consultar semanas passadas | em andamento | 8/9 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-CARDAPIO-008.md](cardapio-semanal/RF-ALI-CARDAPIO-008.md) |
| RF-ALI-CARDAPIO-009 | Avisos quando não é possível atender as metas | em andamento | 24/24 | E3 2026-12-24 `6eb0345` Local (Vitest): passou | [RF-ALI-CARDAPIO-009.md](cardapio-semanal/RF-ALI-CARDAPIO-009.md) |
| RF-ALI-CARDAPIO-010 | Replicar (duplicar) uma refeição de outro dia ou refeição | em andamento | 8/8 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-CARDAPIO-010.md](cardapio-semanal/RF-ALI-CARDAPIO-010.md) |
| RF-ALI-CARDAPIO-012 | Replicar (duplicar) um cardápio semanal anterior | em andamento | 4/4 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-CARDAPIO-012.md](cardapio-semanal/RF-ALI-CARDAPIO-012.md) |
| RF-ALI-CARDAPIO-011 | Consultar o cardápio de hoje | em andamento | 8/8 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-CARDAPIO-011.md](cardapio-semanal/RF-ALI-CARDAPIO-011.md) |
| RF-ALI-CARDAPIO-013 | Guia de primeiro uso do cardápio | em andamento | 21/21 | E2 2026-12-19 `9ca7b94` Local (Chromium): passou | [RF-ALI-CARDAPIO-013.md](cardapio-semanal/RF-ALI-CARDAPIO-013.md) |
| RF-ALI-CARDAPIO-014 | Ajustar os ingredientes flexíveis à meta de cada membro | não iniciado | — | — | — |

### `catalogo-de-alimentos`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-ALI-ALIMENTO-001 | Buscar alimento por nome | em andamento | 13/14 | E3 2026-12-23 `76c443b` Local (Vitest): passou | [RF-ALI-ALIMENTO-001.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-001.md) |
| RF-ALI-ALIMENTO-002 | Buscar alimento por código de barras | em andamento | 16/16 | E3 2026-12-18 `7f3eb48` Local (Vitest): passou | [RF-ALI-ALIMENTO-002.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-002.md) |
| RF-ALI-ALIMENTO-003 | Ver detalhes do alimento | em andamento | 8/8 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-ALIMENTO-003.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-003.md) |
| RF-ALI-ALIMENTO-004 | Adicionar alimento do catálogo base ao catálogo da família | em andamento | 12/12 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-ALIMENTO-004.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-004.md) |
| RF-ALI-ALIMENTO-005 | Cadastrar alimento próprio | em andamento | 12/12 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-ALIMENTO-005.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-005.md) |
| RF-ALI-ALIMENTO-006 | Editar alimento próprio | em andamento | 8/8 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-ALIMENTO-006.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-006.md) |
| RF-ALI-ALIMENTO-007 | Excluir alimento próprio | em andamento | 8/8 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-ALIMENTO-007.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-007.md) |
| RF-ALI-ALIMENTO-008 | Código de barras não encontrado | em andamento | 4/4 | E3 2026-12-18 `7f3eb48` Local (Vitest): passou | [RF-ALI-ALIMENTO-008.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-008.md) |
| RF-ALI-ALIMENTO-009 | Catálogo base somente leitura para a família | em andamento | 2/2 | E1 2026-12-13 `5ce50c1` Local (Vitest): passou | [RF-ALI-ALIMENTO-009.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-009.md) |
| RF-ALI-ALIMENTO-010 | Medidas do alimento ("Quanto?") | em andamento | 12/12 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-ALIMENTO-010.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-010.md) |
| RF-ALI-ALIMENTO-011 | Alimento líquido em mililitros | em andamento | 9/9 | E3 2026-12-20 `ccbd480` Local (Vitest e Chromium): passou | [RF-ALI-ALIMENTO-011.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-011.md) |
| RF-ALI-ALIMENTO-012 | Categoria do alimento | em andamento | 8/8 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-ALIMENTO-012.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-012.md) |
| RF-ALI-ALIMENTO-013 | Informação nutricional completa | em andamento | 12/12 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-ALIMENTO-013.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-013.md) |
| RF-ALI-ALIMENTO-014 | Distribuição das calorias por macro | em andamento | 8/8 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-ALIMENTO-014.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-014.md) |
| RF-ALI-ALIMENTO-015 | Selo de alimento verificado | em andamento | 8/8 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-ALIMENTO-015.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-015.md) |
| RF-ALI-ALIMENTO-016 | Cadastrar alimento com os valores de uma porção do rótulo | em andamento | 12/12 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-ALIMENTO-016.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-016.md) |
| RF-ALI-ALIMENTO-017 | Gerar o catálogo inicial de alimentos e aplicá-lo no deploy | em andamento | 7/7 | E5 2026-12-15 `7264bfb` prod: passou | [RF-ALI-ALIMENTO-017.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-017.md) |
| RF-ALI-ALIMENTO-018 | Cadastrar alimento composto | não iniciado | — | — | — |
| RF-ALI-ALIMENTO-019 | Refeições em que o alimento entra no cardápio | em andamento | 14/14 | E4 2026-12-24 `82f57fe` Local (Vitest): passou | [RF-ALI-ALIMENTO-019.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-019.md) |

### `catalogo-de-receitas`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-ALI-RECEITA-001 | Listar e buscar receitas da família | em andamento | 12/12 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-RECEITA-001.md](catalogo-de-receitas/RF-ALI-RECEITA-001.md) |
| RF-ALI-RECEITA-002 | Ver receita | em andamento | 8/8 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-RECEITA-002.md](catalogo-de-receitas/RF-ALI-RECEITA-002.md) |
| RF-ALI-RECEITA-003 | Criar receita | em andamento | 24/24 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-RECEITA-003.md](catalogo-de-receitas/RF-ALI-RECEITA-003.md) |
| RF-ALI-RECEITA-004 | Editar receita | em andamento | 8/8 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-RECEITA-004.md](catalogo-de-receitas/RF-ALI-RECEITA-004.md) |
| RF-ALI-RECEITA-005 | Excluir receita | em andamento | 8/8 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-RECEITA-005.md](catalogo-de-receitas/RF-ALI-RECEITA-005.md) |
| RF-ALI-RECEITA-006 | Macros calculados da receita | em andamento | 2/2 | E1 2026-12-13 `5ce50c1` Local (Vitest): passou | [RF-ALI-RECEITA-006.md](catalogo-de-receitas/RF-ALI-RECEITA-006.md) |
| RF-ALI-RECEITA-008 | Ingrediente numa medida do alimento | em andamento | 8/8 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-RECEITA-008.md](catalogo-de-receitas/RF-ALI-RECEITA-008.md) |
| RF-ALI-RECEITA-009 | Valores por ingrediente e nutrientes por porção | em andamento | 8/8 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-RECEITA-009.md](catalogo-de-receitas/RF-ALI-RECEITA-009.md) |
| RF-ALI-RECEITA-010 | Ver as receitas do app e adicionar à família | não iniciado | — | — | — |
| RF-ALI-RECEITA-011 | Gerar o catálogo base de receitas e aplicá-lo no deploy | não iniciado | — | — | — |
| RF-ALI-RECEITA-012 | Marcar um ingrediente como flexível | não iniciado | — | — | — |

### `diario-alimentar`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-ALI-DIARIO-001 | Ver o diário do dia | em andamento | 16/16 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-DIARIO-001.md](diario-alimentar/RF-ALI-DIARIO-001.md) |
| RF-ALI-DIARIO-002 | Navegar entre dias (passado e planejado no futuro) | em andamento | 20/21 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-DIARIO-002.md](diario-alimentar/RF-ALI-DIARIO-002.md) |
| RF-ALI-DIARIO-003 | Registrar um alimento numa refeição | em andamento | 24/24 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-DIARIO-003.md](diario-alimentar/RF-ALI-DIARIO-003.md) |
| RF-ALI-DIARIO-004 | Registrar pelo leitor de código de barras | em andamento | 20/20 | E3 2026-12-18 `7f3eb48` Local (Vitest): passou | [RF-ALI-DIARIO-004.md](diario-alimentar/RF-ALI-DIARIO-004.md) |
| RF-ALI-DIARIO-005 | Registrar uma receita da família | em andamento | 12/12 | E2 2026-12-13 `d1d4c9c` Local (Vitest): passou | [RF-ALI-DIARIO-005.md](diario-alimentar/RF-ALI-DIARIO-005.md) |
| RF-ALI-DIARIO-006 | Registrar a refeição planejada no cardápio ("Comi o planejado") | em andamento | 18/19 | E4 2026-12-20 `3e81083` Local (Vitest): passou | [RF-ALI-DIARIO-006.md](diario-alimentar/RF-ALI-DIARIO-006.md) |
| RF-ALI-DIARIO-007 | Registrar calorias rápidas | em andamento | 12/12 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-DIARIO-007.md](diario-alimentar/RF-ALI-DIARIO-007.md) |
| RF-ALI-DIARIO-008 | Editar e remover um registro | em andamento | 12/12 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-DIARIO-008.md](diario-alimentar/RF-ALI-DIARIO-008.md) |
| RF-ALI-DIARIO-009 | Favoritos e recentes | em andamento | 12/12 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-DIARIO-009.md](diario-alimentar/RF-ALI-DIARIO-009.md) |
| RF-ALI-DIARIO-010 | Copiar uma refeição de outro dia | em andamento | 8/8 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-DIARIO-010.md](diario-alimentar/RF-ALI-DIARIO-010.md) |
| RF-ALI-DIARIO-011 | Diário de outro membro (adulto e dependente) | em andamento | 16/16 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-DIARIO-011.md](diario-alimentar/RF-ALI-DIARIO-011.md) |
| RF-ALI-DIARIO-012 | Nutrientes do dia | em andamento | 8/8 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-DIARIO-012.md](diario-alimentar/RF-ALI-DIARIO-012.md) |
| RF-ALI-DIARIO-013 | Faixa recomendada de calorias por refeição | em andamento | 12/12 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-DIARIO-013.md](diario-alimentar/RF-ALI-DIARIO-013.md) |
| RF-ALI-DIARIO-014 | Resumo do dia: consumido, restante e por macro | em andamento | 20/20 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-DIARIO-014.md](diario-alimentar/RF-ALI-DIARIO-014.md) |
| RF-ALI-DIARIO-015 | Adicionar pelo botão principal, escolhendo a refeição | em andamento | 12/12 | E1 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-DIARIO-015.md](diario-alimentar/RF-ALI-DIARIO-015.md) |
| RF-ALI-DIARIO-016 | Detalhe da refeição registrada | em andamento | 12/12 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-DIARIO-016.md](diario-alimentar/RF-ALI-DIARIO-016.md) |
| RF-ALI-DIARIO-017 | Adicionar vários alimentos de uma vez | em andamento | 8/8 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-DIARIO-017.md](diario-alimentar/RF-ALI-DIARIO-017.md) |

### `lista-de-compras`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-ALI-COMPRAS-001 | Ver a lista de compras da família | em andamento | 24/24 | E2 2026-12-24 `0793f8e` Local (Vitest): passou | [RF-ALI-COMPRAS-001.md](lista-de-compras/RF-ALI-COMPRAS-001.md) |
| RF-ALI-COMPRAS-002 | Receber na lista os ingredientes do cardápio aprovado | em andamento | 24/24 | E2 2026-12-24 `0793f8e` Local (Vitest): passou | [RF-ALI-COMPRAS-002.md](lista-de-compras/RF-ALI-COMPRAS-002.md) |
| RF-ALI-COMPRAS-003 | Manter a lista em dia quando o cardápio muda | em andamento | 24/24 | E1 2026-12-24 `0289b96` Local (Vitest): passou | [RF-ALI-COMPRAS-003.md](lista-de-compras/RF-ALI-COMPRAS-003.md) |
| RF-ALI-COMPRAS-004 | Adicionar, editar e remover um item | em andamento | 24/24 | E2 2026-12-24 `0793f8e` Local (Vitest): passou | [RF-ALI-COMPRAS-004.md](lista-de-compras/RF-ALI-COMPRAS-004.md) |
| RF-ALI-COMPRAS-005 | Marcar como comprado e desmarcar | em andamento | 16/16 | E2 2026-12-24 `0793f8e` Local (Vitest): passou | [RF-ALI-COMPRAS-005.md](lista-de-compras/RF-ALI-COMPRAS-005.md) |
| RF-ALI-COMPRAS-006 | Mudar a ordem dos itens | em andamento | 8/8 | E2 2026-12-24 `0793f8e` Local (Vitest): passou | [RF-ALI-COMPRAS-006.md](lista-de-compras/RF-ALI-COMPRAS-006.md) |
| RF-ALI-COMPRAS-007 | Limpar os comprados | em andamento | 12/12 | E2 2026-12-24 `0793f8e` Local (Vitest): passou | [RF-ALI-COMPRAS-007.md](lista-de-compras/RF-ALI-COMPRAS-007.md) |

### `macros-por-membro`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-ALI-MACRO-001 | Definir a própria meta de macros | em andamento | 12/12 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-MACRO-001.md](macros-por-membro/RF-ALI-MACRO-001.md) |
| RF-ALI-MACRO-002 | Definir a meta de macros de um dependente | em andamento | 12/12 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-MACRO-002.md](macros-por-membro/RF-ALI-MACRO-002.md) |
| RF-ALI-MACRO-003 | Ver meta de macros | em andamento | 8/8 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-MACRO-003.md](macros-por-membro/RF-ALI-MACRO-003.md) |
| RF-ALI-MACRO-004 | Alterar meta de macros | em andamento | 4/4 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-MACRO-004.md](macros-por-membro/RF-ALI-MACRO-004.md) |
| RF-ALI-MACRO-005 | Remover meta de macros | em andamento | 4/4 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-MACRO-005.md](macros-por-membro/RF-ALI-MACRO-005.md) |
| RF-ALI-MACRO-006 | Adulto vê e edita a meta de outro adulto (sem delegação) | em andamento | 1/1 | E1 2026-12-13 `5ce50c1` Local (Vitest): passou | [RF-ALI-MACRO-006.md](macros-por-membro/RF-ALI-MACRO-006.md) |
| RF-ALI-MACRO-007 | Visibilidade da meta entre membros | em andamento | 2/2 | E1 2026-12-13 `5ce50c1` Local (Vitest): passou | [RF-ALI-MACRO-007.md](macros-por-membro/RF-ALI-MACRO-007.md) |
| RF-ALI-MACRO-008 | Histórico de alterações da meta | em andamento | 4/4 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-MACRO-008.md](macros-por-membro/RF-ALI-MACRO-008.md) |
| RF-ALI-MACRO-009 | Definir a meta por calorias e distribuição em % | em andamento | 16/16 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-MACRO-009.md](macros-por-membro/RF-ALI-MACRO-009.md) |
| RF-ALI-MACRO-010 | Calcular uma meta sugerida a partir do objetivo de peso | em andamento | 18/27 | E2 2026-12-18 `45f721c` Local (Vitest e capturas do web): passou | [RF-ALI-MACRO-010.md](macros-por-membro/RF-ALI-MACRO-010.md) |
| RF-ALI-MACRO-011 | Restaurar a distribuição padrão | em andamento | 8/8 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-MACRO-011.md](macros-por-membro/RF-ALI-MACRO-011.md) |
| RF-ALI-MACRO-012 | Avisar quando a meta sugerida ficou antiga | em andamento | 4/6 | E2 2026-12-18 `45f721c` Local (Vitest e capturas do web): passou | [RF-ALI-MACRO-012.md](macros-por-membro/RF-ALI-MACRO-012.md) |
| RF-ALI-MACRO-013 | Alimentos do dia a dia, descontados da meta no cardápio | não iniciado | — | — | — |

### `preferencias-e-restricoes`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-ALI-RESTRICAO-001 | Definir a dieta do membro | em andamento | 12/12 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-RESTRICAO-001.md](preferencias-e-restricoes/RF-ALI-RESTRICAO-001.md) |
| RF-ALI-RESTRICAO-002 | Definir alergias e intolerâncias do membro | em andamento | 12/12 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-RESTRICAO-002.md](preferencias-e-restricoes/RF-ALI-RESTRICAO-002.md) |
| RF-ALI-RESTRICAO-003 | Restrições de um dependente | em andamento | 8/8 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-RESTRICAO-003.md](preferencias-e-restricoes/RF-ALI-RESTRICAO-003.md) |
| RF-ALI-RESTRICAO-004 | Cardápio respeita as restrições de quem come | em andamento | 16/16 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-RESTRICAO-004.md](preferencias-e-restricoes/RF-ALI-RESTRICAO-004.md) |
| RF-ALI-RESTRICAO-005 | Avisos de restrição no alimento, na receita e no diário | em andamento | 12/12 | E3 2026-12-13 `d1d4c9c` Local (JVM, Gradle): passou | [RF-ALI-RESTRICAO-005.md](preferencias-e-restricoes/RF-ALI-RESTRICAO-005.md) |
| RF-ALI-RESTRICAO-006 | Marcar alérgenos e dietas de um alimento da família | em andamento | 8/8 | E2 2026-12-13 `f9f47d5` Local (JVM, Gradle): passou | [RF-ALI-RESTRICAO-006.md](preferencias-e-restricoes/RF-ALI-RESTRICAO-006.md) |
