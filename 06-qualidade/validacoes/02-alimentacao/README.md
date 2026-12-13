---
id: VAL-MOD-ALI
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao, 06-qualidade/validacoes/README.md]
afeta: [06-qualidade/rastreabilidade/README.md]
atualizado: 2026-12-13
---

# Validações — 02-alimentacao

Índice **gerado** por `validacao.py indice` (não edite à mão). Um registro por RF, na pasta da capacidade. Formato e processo: [`06-qualidade/validacoes`](../README.md).

Registros: 14 de 71 RFs; a revalidar: 0.

### `cardapio-semanal`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-ALI-CARDAPIO-001 | Ver o cardápio da semana | não iniciado | — | — | — |
| RF-ALI-CARDAPIO-002 | Gerar o cardápio da semana | não iniciado | — | — | — |
| RF-ALI-CARDAPIO-003 | Ver a cobertura das metas por membro e por dia | não iniciado | — | — | — |
| RF-ALI-CARDAPIO-004 | Ajustar uma refeição | não iniciado | — | — | — |
| RF-ALI-CARDAPIO-005 | Aprovar o cardápio | não iniciado | — | — | — |
| RF-ALI-CARDAPIO-006 | Gerar de novo, substituindo o cardápio existente | não iniciado | — | — | — |
| RF-ALI-CARDAPIO-008 | Navegar entre semanas e consultar semanas passadas | não iniciado | — | — | — |
| RF-ALI-CARDAPIO-009 | Avisos quando não é possível atender as metas | não iniciado | — | — | — |
| RF-ALI-CARDAPIO-010 | Replicar (duplicar) uma refeição de outro dia ou refeição | não iniciado | — | — | — |
| RF-ALI-CARDAPIO-012 | Replicar (duplicar) um cardápio semanal anterior | não iniciado | — | — | — |
| RF-ALI-CARDAPIO-011 | Consultar o cardápio de hoje | não iniciado | — | — | — |

### `catalogo-de-alimentos`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-ALI-ALIMENTO-001 | Buscar alimento por nome | em andamento | 6/6 | E1 2026-12-13 `eba8eb4` Local (Vitest): passou | [RF-ALI-ALIMENTO-001.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-001.md) |
| RF-ALI-ALIMENTO-002 | Buscar alimento por código de barras | não iniciado | — | — | — |
| RF-ALI-ALIMENTO-003 | Ver detalhes do alimento | em andamento | 4/4 | E1 2026-12-13 `eba8eb4` Local (Vitest): passou | [RF-ALI-ALIMENTO-003.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-003.md) |
| RF-ALI-ALIMENTO-004 | Adicionar alimento do catálogo base ao catálogo da família | em andamento | 6/6 | E1 2026-12-13 `eba8eb4` Local (Vitest): passou | [RF-ALI-ALIMENTO-004.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-004.md) |
| RF-ALI-ALIMENTO-005 | Cadastrar alimento próprio | em andamento | 6/6 | E1 2026-12-13 `eba8eb4` Local (Vitest): passou | [RF-ALI-ALIMENTO-005.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-005.md) |
| RF-ALI-ALIMENTO-006 | Editar alimento próprio | em andamento | 4/4 | E1 2026-12-13 `eba8eb4` Local (Vitest): passou | [RF-ALI-ALIMENTO-006.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-006.md) |
| RF-ALI-ALIMENTO-007 | Excluir alimento próprio | em andamento | 3/3 | E1 2026-12-13 `eba8eb4` Local (Vitest): passou | [RF-ALI-ALIMENTO-007.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-007.md) |
| RF-ALI-ALIMENTO-008 | Código de barras não encontrado | não iniciado | — | — | — |
| RF-ALI-ALIMENTO-009 | Catálogo base somente leitura para a família | não iniciado | — | — | — |
| RF-ALI-ALIMENTO-010 | Medidas do alimento ("Quanto?") | em andamento | 5/5 | E1 2026-12-13 `eba8eb4` Local (Vitest): passou | [RF-ALI-ALIMENTO-010.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-010.md) |
| RF-ALI-ALIMENTO-011 | Alimento líquido em mililitros | em andamento | 3/3 | E1 2026-12-13 `eba8eb4` Local (Vitest): passou | [RF-ALI-ALIMENTO-011.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-011.md) |
| RF-ALI-ALIMENTO-012 | Categoria do alimento | em andamento | 4/4 | E1 2026-12-13 `eba8eb4` Local (Vitest): passou | [RF-ALI-ALIMENTO-012.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-012.md) |
| RF-ALI-ALIMENTO-013 | Informação nutricional completa | em andamento | 6/6 | E1 2026-12-13 `eba8eb4` Local (Vitest): passou | [RF-ALI-ALIMENTO-013.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-013.md) |
| RF-ALI-ALIMENTO-014 | Distribuição das calorias por macro | em andamento | 4/4 | E1 2026-12-13 `eba8eb4` Local (Vitest): passou | [RF-ALI-ALIMENTO-014.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-014.md) |
| RF-ALI-ALIMENTO-015 | Selo de alimento verificado | em andamento | 4/4 | E1 2026-12-13 `eba8eb4` Local (Vitest): passou | [RF-ALI-ALIMENTO-015.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-015.md) |
| RF-ALI-ALIMENTO-016 | Cadastrar alimento com os valores de uma porção do rótulo | em andamento | 4/4 | E1 2026-12-13 `eba8eb4` Local (Vitest): passou | [RF-ALI-ALIMENTO-016.md](catalogo-de-alimentos/RF-ALI-ALIMENTO-016.md) |
| RF-ALI-ALIMENTO-017 | Gerar o catálogo inicial de alimentos (carga única) | não iniciado | — | — | — |

### `catalogo-de-receitas`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-ALI-RECEITA-001 | Listar e buscar receitas da família | não iniciado | — | — | — |
| RF-ALI-RECEITA-002 | Ver receita | não iniciado | — | — | — |
| RF-ALI-RECEITA-003 | Criar receita | não iniciado | — | — | — |
| RF-ALI-RECEITA-004 | Editar receita | não iniciado | — | — | — |
| RF-ALI-RECEITA-005 | Excluir receita | não iniciado | — | — | — |
| RF-ALI-RECEITA-006 | Macros calculados da receita | não iniciado | — | — | — |
| RF-ALI-RECEITA-008 | Ingrediente numa medida do alimento | não iniciado | — | — | — |
| RF-ALI-RECEITA-009 | Valores por ingrediente e nutrientes por porção | não iniciado | — | — | — |

### `diario-alimentar`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-ALI-DIARIO-001 | Ver o diário do dia | não iniciado | — | — | — |
| RF-ALI-DIARIO-002 | Navegar entre dias (passado e planejado no futuro) | não iniciado | — | — | — |
| RF-ALI-DIARIO-003 | Registrar um alimento numa refeição | não iniciado | — | — | — |
| RF-ALI-DIARIO-004 | Registrar pelo leitor de código de barras | não iniciado | — | — | — |
| RF-ALI-DIARIO-005 | Registrar uma receita da família | não iniciado | — | — | — |
| RF-ALI-DIARIO-006 | Registrar a refeição planejada no cardápio ("Comi o planejado") | não iniciado | — | — | — |
| RF-ALI-DIARIO-007 | Registrar calorias rápidas | não iniciado | — | — | — |
| RF-ALI-DIARIO-008 | Editar e remover um registro | não iniciado | — | — | — |
| RF-ALI-DIARIO-009 | Favoritos e recentes | não iniciado | — | — | — |
| RF-ALI-DIARIO-010 | Copiar uma refeição de outro dia | não iniciado | — | — | — |
| RF-ALI-DIARIO-011 | Diário de outro membro (adulto e dependente) | não iniciado | — | — | — |
| RF-ALI-DIARIO-012 | Nutrientes do dia | não iniciado | — | — | — |
| RF-ALI-DIARIO-013 | Faixa recomendada de calorias por refeição | não iniciado | — | — | — |
| RF-ALI-DIARIO-014 | Resumo do dia: consumido, restante e por macro | não iniciado | — | — | — |
| RF-ALI-DIARIO-015 | Adicionar pelo botão principal, escolhendo a refeição | não iniciado | — | — | — |
| RF-ALI-DIARIO-016 | Detalhe da refeição registrada | não iniciado | — | — | — |
| RF-ALI-DIARIO-017 | Adicionar vários alimentos de uma vez | não iniciado | — | — | — |

### `macros-por-membro`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-ALI-MACRO-001 | Definir a própria meta de macros | não iniciado | — | — | — |
| RF-ALI-MACRO-002 | Definir a meta de macros de um dependente | não iniciado | — | — | — |
| RF-ALI-MACRO-003 | Ver meta de macros | não iniciado | — | — | — |
| RF-ALI-MACRO-004 | Alterar meta de macros | não iniciado | — | — | — |
| RF-ALI-MACRO-005 | Remover meta de macros | não iniciado | — | — | — |
| RF-ALI-MACRO-006 | Adulto vê e edita a meta de outro adulto (sem delegação) | não iniciado | — | — | — |
| RF-ALI-MACRO-007 | Visibilidade da meta entre membros | não iniciado | — | — | — |
| RF-ALI-MACRO-008 | Histórico de alterações da meta | não iniciado | — | — | — |
| RF-ALI-MACRO-009 | Definir a meta por calorias e distribuição em % | não iniciado | — | — | — |
| RF-ALI-MACRO-010 | Calcular uma meta sugerida a partir do objetivo de peso | não iniciado | — | — | — |
| RF-ALI-MACRO-011 | Restaurar a distribuição padrão | não iniciado | — | — | — |
| RF-ALI-MACRO-012 | Avisar quando a meta sugerida ficou antiga | não iniciado | — | — | — |

### `preferencias-e-restricoes`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-ALI-RESTRICAO-001 | Definir a dieta do membro | não iniciado | — | — | — |
| RF-ALI-RESTRICAO-002 | Definir alergias e intolerâncias do membro | não iniciado | — | — | — |
| RF-ALI-RESTRICAO-003 | Restrições de um dependente | não iniciado | — | — | — |
| RF-ALI-RESTRICAO-004 | Cardápio respeita as restrições de quem come | não iniciado | — | — | — |
| RF-ALI-RESTRICAO-005 | Avisos de restrição no alimento, na receita e no diário | não iniciado | — | — | — |
| RF-ALI-RESTRICAO-006 | Marcar alérgenos e dietas de um alimento da família | em andamento | 4/4 | E1 2026-12-13 `eba8eb4` Local (Vitest): passou | [RF-ALI-RESTRICAO-006.md](preferencias-e-restricoes/RF-ALI-RESTRICAO-006.md) |
