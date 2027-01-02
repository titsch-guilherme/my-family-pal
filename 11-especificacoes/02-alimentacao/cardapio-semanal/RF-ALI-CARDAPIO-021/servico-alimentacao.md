---
id: ESP-RF-ALI-CARDAPIO-021-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Montar refeição com vários alimentos no cardápio
rf: RF-ALI-CARDAPIO-021
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 4c08d50016532be1
atualizado: 2027-01-02
---

# RF-ALI-CARDAPIO-021 · servico-alimentacao — Montar uma refeição com vários alimentos

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-CARDAPIO-021](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-021--montar-uma-refeição-com-vários-alimentos) · capacidade `cardapio-semanal` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto, quero compor a refeição de um dia com uma combinação de alimentos e receitas, para planejar o que a família come de verdade sem precisar cadastrar uma receita para cada prato.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-31-r38 (2026-12-31) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 5 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-80 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-UpdateMenuMeal` | trata no `command-side` (handler + agregado + outbox) | [UpdateMenuMeal.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-GenerateWeeklyMenu` | trata no `command-side` (handler + agregado + outbox) | [GenerateWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-LogPlannedMeal` | trata no `command-side` (handler + agregado + outbox) | [LogPlannedMeal.v1.json](../../../../codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetWeeklyMenu` | responde no `query-side` (projeção) | [GetWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-PreviewMenuDay` | responde no `query-side` (projeção) | [PreviewMenuDay.v1.json](../../../../codigo/contratos/nutrition/queries/PreviewMenuDay.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-CARDAPIO-026` | **Refeição com vários itens:** uma refeição do cardápio pode juntar **de 1 a 10 itens**, alimentos ou receitas, com ou sem receita entre eles, e a semana inteira até **150 itens**. (a) **Porção de partida:** cada item entra com a quantidade e a medida escolhidas na busca (`RN-ALI-DIARIO-006`); a soma delas é **1 porção do prato**. A receita entra em porções. O mesmo alimento escolhido duas vezes soma a quantidade. (b) **Quantidade de cada um:** para o membro com meta, o app calcula **uma porção do prato**, de 0,5 a 3 em passos de 0,25 (`RN-ALI-CARDAPIO-004`), e todos os itens sobem ou descem **juntos**, mantendo a proporção que a pessoa montou. A conta usa a parte da meta que cabe à refeição, e não uma parte para cada item. A receita com ingrediente flexível fica em 1 porção e muda só os flexíveis (`RN-ALI-CARDAPIO-019`). Quem não tem meta come 1 porção do prato. (c) **Arredondamento:** 5 g ou 5 mL, ou 0,25 nas outras medidas. (d) **Nome:** até três itens, os nomes juntos ("Arroz integral, feijão preto e ovo cozido"); com quatro ou mais, os dois primeiros e quantos faltam ("Arroz integral, feijão preto e mais 2"). O cartão mostra a porção do prato de cada membro e, para quem está vendo, a quantidade de cada item. (e) **Ajustar:** uma barra por item, na medida dele, e a barra do prato, que muda todos juntos. A quantidade de um item mudada à mão vale só para a pessoa escolhida, fica marcada como manual e não se mexe mais com o cálculo. "Tirar" remove o item para toda a família; o último item não se tira, a refeição é que fica vazia. (f) **Um conjunto só:** cobertura, avisos de restrição, repetir, copiar, limpar e a lista de compras consideram todos os itens. "Comi o planejado" mostra cada item e registra um por um (`RN-ALI-DIARIO-007`). (g) Os cardápios criados antes desta regra continuam valendo, como refeições de um item. |
| `RN-ALI-CARDAPIO-027` | **Buscar para o cardápio:** toda escolha à mão no cardápio usa **a mesma busca do Diário** (`RF-ALI-ALIMENTO-001`, `RF-ALI-DIARIO-009`, `RF-ALI-DIARIO-017`), com alimentos e receitas na mesma lista, Recentes, Favoritos, Escolhidos, "Código de barras" e "Cadastrar". Vale no passo a passo ("Buscar alimento ou receita" e "Adicionar item"), no "Escolher" da refeição vazia e em "Trocar" e "Adicionar item" de Ajustar refeição. **Diferenças do Diário:** (a) o dia e a refeição já vêm escolhidos e aparecem no título, sem o campo "Refeição"; (b) sem o resumo do dia de quem usa, porque a refeição é de todos; (c) sem "Calorias rápidas", que não é um alimento; (d) "Quanto?" é a porção de partida, não a de cada pessoa (`RN-ALI-CARDAPIO-026`); (e) o aviso de restrição considera **todos** os que comem (`RN-ALI-RESTRICAO-006`), aparece uma vez para o conjunto, dizendo o item, o motivo e de quem, e não impede. **Qualquer alimento da busca serve**, mesmo sem refeição marcada (`RN-ALI-ALIMENTO-021`): a marca só diz o que o app pode escolher sozinho. A receita de outra refeição entra com o aviso de `RN-ALI-CARDAPIO-009`. Em "Trocar", a busca escolhe um item só. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-DESEMP-001](../../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md), [RNF-DESEMP-008](../../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md), [RNF-CQRS-CONS-002](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0017](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0017-assistente-com-capacidades-do-usuario.md) (aprovado), [ADR-0050](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0050-geracao-do-cardapio-por-otimizacao-no-servico.md) (aprovado), [ADR-0092](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0092-montagem-do-cardapio-previa-do-dia-e-ingredientes-no-diario.md) (aprovado), [ADR-0096](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0096-refeicao-do-cardapio-com-varios-itens.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Compor o almoço com alimentos da busca | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` |
| C02 Porção de partida | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` |
| C03 Quantidades de cada pessoa | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` |
| C04 Mudar um item só para uma pessoa | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` |
| C05 Ver a refeição na semana | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` |
| C06 Adicionar e tirar um item | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` |
| C07 Aviso de restrição para quem come | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` |
| C08 Cobertura do dia com vários itens | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` |
| C09 Registrar o planejado com vários itens | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` |
| C10 Lista de compras com alimentos avulsos | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` |
| C11 Limite de itens | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` |
| C12 Alimento sem refeição marcada | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` |
| C13 Cardápio criado antes | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-021.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-CARDAPIO-021] <título do cenário>`, para `grep -r RF-ALI-CARDAPIO-021 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-CARDAPIO-021.md](../../../../06-qualidade/validacoes/02-alimentacao/cardapio-semanal/RF-ALI-CARDAPIO-021.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-CARDAPIO-021 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-CARDAPIO-021` | `93be24d0de6f6b95` |
| Cenário | `Adicionar e tirar um item` | `44c47ddbacea3ee3` |
| Cenário | `Alimento sem refeição marcada` | `21d72cdb90ee70fa` |
| Cenário | `Aviso de restrição para quem come` | `19a3ce092ffcf108` |
| Cenário | `Cardápio criado antes` | `cc036d374ab9e70f` |
| Cenário | `Cobertura do dia com vários itens` | `3f4edf0deee02b6c` |
| Cenário | `Compor o almoço com alimentos da busca` | `dec1e4d8123643d3` |
| Cenário | `Limite de itens` | `8fd03a821a5a8adb` |
| Cenário | `Lista de compras com alimentos avulsos` | `1705fa49536965df` |
| Cenário | `Mudar um item só para uma pessoa` | `0504e395bb8155e8` |
| Cenário | `Porção de partida` | `914c8b4e3ae34fbc` |
| Cenário | `Quantidades de cada pessoa` | `3afdb016671235bd` |
| Cenário | `Registrar o planejado com vários itens` | `149939705f0a0c40` |
| Cenário | `Ver a refeição na semana` | `aa687180ce800c48` |
| RN | `RN-ALI-CARDAPIO-026` | `37bb0734620bb88c` |
| RN | `RN-ALI-CARDAPIO-027` | `1a061057385c7e5b` |
| Contrato | `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` | `de0288b96110a449` |
| Contrato | `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` | `98b39ccb41f85706` |
| Contrato | `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` | `1b02b9ed82c13ac2` |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `a891ebebae4b38fd` |
| Contrato | `codigo/contratos/nutrition/queries/PreviewMenuDay.v1.json` | `0ab27ad19fd07b60` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-31 | criada | gerada a partir do RF aprovado |
| 2026-12-31 | status a fazer → em implementação | Montar refeição com vários alimentos no cardápio |
| 2027-01-01 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` (dcec9ebe→de0288b9); Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` (415ce96b→98b39ccb); Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` (3e17a70a→1b02b9ed); Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (92f8b102→a891ebeb); Contrato `codigo/contratos/nutrition/queries/PreviewMenuDay.v1.json` (7dc0bbcf→0ab27ad1) |
| 2027-01-02 | status a atualizar → implementada |  |
