---
id: MEM-LOG-2026-12-12-34
iteracao: 34
status: ativo
data: 2026-12-12
executado_por: agente (Claude Code, Mac do responsável, worktree hopeful-turing-1d0ac4)
pedido: thread "Projeto para criar app de gestão familiar" ([prompt](../../98-prompt/2026-12-12-001-alimentacao-lifesum.md))
atualizado: 2026-12-12
resumo: "Módulo 02 (alimentação) com base no Lifesum: 71 RFs, 5 artefatos, contratos `nutrition`, ADR-0046 a 0050, 7 componentes, 7 telas e 3 fluxos; rodadas r01 a r05, módulo aprovado em 2026-12-13 (71 RFs prontos)"
---

# Iteração 34 — Módulo 02 (alimentação): requisitos, contratos, ADRs, design system e protótipos com base no Lifesum

## Pedido

Requisitos funcionais do módulo de alimentação com o Lifesum como referência de funcionalidade (24 capturas, fora do repositório por terem dados pessoais), depois design, protótipos, ADRs e decisões de design system, iterando até a auditoria passar no que não depende da aprovação do responsável.

## O que foi feito

| Área | Entrega |
|---|---|
| Requisitos | 72 RFs em 6 capacidades (novas: `diario-alimentar`, `preferencias-e-restricoes`); RF-ALI-DIARIO-001 a -017; perguntas `ALI-P-21` a `ALI-P-36` (PQ-270 a PQ-285); divergências DIV-011 a DIV-014 |
| Artefatos | Catálogos de restrições, nutrientes, medidas de porção, categorias e objetivos nutricionais (`.json` + schema + README) |
| Assistente | Capacidade `registro-alimentar` em 04-assistente-ia; ferramentas `get_food_diary`, `log_food` e outras no catálogo |
| Contratos | 50 schemas em `codigo/contratos/nutrition` (23 commands, 11 queries, 16 events); `catalogo-alimentacao.md` |
| ADRs | 0046 (fontes e licenças do catálogo base), 0047 (valores por 100 g e congelados), 0048 (leitor de código de barras), 0049 (diário sem conexão), 0050 (geração do cardápio no serviço), todos `proposto` |
| Design system | 6 componentes em `1-rascunho`: EnergySummary, MealLog, FoodItem, NutritionFacts, MacroSplit, ScannerFrame; seção "Alimentação" em `mfp-components.css`; nenhum token novo |
| Telas | 7 protótipos em `05-design/telas/1-rascunho/alimentacao` (Diario 17 estados, AdicionarAlimento 15, Alimentos 11, Receitas 9, Cardapio 13, MetaNutricional 10, Restricoes 5), quatro tamanhos e dois temas; índice `telas/alimentacao.md` |
| Fluxos | 01 registrar no diário, 02 planejar a semana, 03 metas, restrições e catálogo |
| Rastreabilidade | Matriz 1.3 com os 72 RFs, contratos e ADRs |
| Revisão | Rodada `2026-12-12-r01` (138 itens), standalone publicado como artefato privado |

## Auditoria

`revisao_requisitos.py auditar 02-alimentacao`: história, regras, assistente, matriz, contratos, schemas, RNF, tela desenhada e tamanhos de tela passam em todos os RFs. O que falta é só aprovação: RFs, artefatos, ADRs, componentes, telas, fluxos e sugestões `ALI-P`. O componente Fab aparece como alterado depois da aprovação (hash de 2026-12-07-r01 do módulo 01, mudança anterior a esta iteração); entrou nesta rodada para nova aprovação.

`auditoria_dev.py pre-voo 02-alimentacao`: itens de roteiro de captura (fase de implementação) e 63 textos de exemplo dos Gherkin ainda não mostrados nos protótipos (mensagens e valores, não nomes).

## Merge da main e dados de exemplo

A branch recebeu a main com o PR 44: `divergencias.md` resolvido mantendo as duas partes (DIV-001 a 010 da main, DIV-011 a 014 deste módulo); arquivos de revisão do módulo 03 ficaram com a versão da main. Os nomes dos exemplos seguem `ART-DADOS-EXEMPLO`: Guilherme ("Você"), Marina e a dependente Lia (tom 4). "Carlos", "Theo" e "Pedro" saíram dos Gherkin do 02 e do registro alimentar do 04; nos protótipos, Lia substitui Theo, Guilherme tem intolerância à lactose, Marina é vegetariana e Lia tem alergia a amendoim, como nos RFs. `dados_de_exemplo.py verificar --modulo alimentacao`: 0 diferenças. Rodada r01 gerada de novo e artefato republicado.

## Decisões da rodada r01 e rodada r02

O responsável decidiu 34 itens da r01 (25 aprovados, 9 rejeitados com resposta), registrados sem `--propagar`; ata em `08-governanca/atas-e-decisoes/2026-12-12-revisao-r01-alimentacao.md`. Retrabalho: qualquer adulto gerencia os dependentes (módulos 01 e 03 em `DIV-015`); meta sugerida com ritmo de 0,5% a 1% do peso por semana e gasto em repouso informado ou calculado; meta única na semana e gasto extra por atividade no backlog (`BL-ALI-MACRO-01`); diário mostra o planejado e o consumo estimado nos dias futuros; offline só leitura (ADR-0049 rejeitado); Open Food Facts como banco separado sob ODbL (ADR-0046) e área de licenças no backlog (`BL-IDF-LIC-01`); registro por descrição livre adiado (`ADI-013`). Auditoria: só faltam aprovações. Rodada r02 gerada (110 itens) e artefato republicado.

## Decisões da rodada r02 e rodada r03

O responsável decidiu os 108 itens da r02 (101 aprovados, 7 rejeitados), registrados sem `--propagar`; ata em `08-governanca/atas-e-decisoes/2026-12-12-revisao-r02-alimentacao.md`. Retrabalho: o que depende de LLM saiu do módulo (uso via assistente das seis capacidades, `FL-ALI-CARDAPIO-03`, pedidos pontuais `BL-ALI-CARDAPIO-01`, foto da receita `BL-ALI-RECEITA-01`); receita com as refeições em que se aplica no lugar da categoria; receitas na busca do diário e "Cadastrar" perguntando alimento ou receita; novo componente EnergySummaryCompact; "Acima" e "+n kcal" no resumo; campos de porção sem unidade dentro; `RF-ALI-ALIMENTO-017` (carga única do catálogo inicial, ADR-0046); suplementação no backlog (`BL-ALI-DIARIO-01`). O feedback de `RF-ALI-CARDAPIO-002` veio cortado. Rodada r03 gerada (33 itens) e artefato republicado.

## Pendências

- Revisão r01 do módulo 02 pelo responsável; registrar `decisoes.json` e propagar.
- Decidir `ALI-P-21` a `ALI-P-36`, DIV-012, DIV-014 (Diário como 4ª seção, revê RN-APP-NAV-008).
- Conflito esperado em `08-governanca/backlog/divergencias.md` com o PR 44 (mesmo arquivo criado nos dois).
