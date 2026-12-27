---
id: ESP-RF-ALI-ALIMENTO-019-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-ALI-ALIMENTO-019
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: f4ca08afe6a190a2
atualizado: 2026-12-26
---

# RF-ALI-ALIMENTO-019 · servico-alimentacao — Refeições em que o alimento entra no cardápio

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-ALIMENTO-019](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-019--refeições-em-que-o-alimento-entra-no-cardápio) · capacidade `catalogo-de-alimentos` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto, quero dizer em quais refeições um alimento pode entrar quando o cardápio é gerado, para o cardápio sugerir o café com leite no café da manhã e nos lanches, e não só receitas.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-19-r19 (2026-12-19) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 6 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-SetFoodMenuMeals` | trata no `command-side` (handler + agregado + outbox) | [SetFoodMenuMeals.v1.json](../../../../codigo/contratos/nutrition/commands/SetFoodMenuMeals.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetFood` | responde no `query-side` (projeção) | [GetFood.v1.json](../../../../codigo/contratos/nutrition/queries/GetFood.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-GenerateWeeklyMenu` | trata no `command-side` (handler + agregado + outbox) | [GenerateWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetWeeklyMenu` | responde no `query-side` (projeção) | [GetWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetFoodDiary` | responde no `query-side` (projeção) | [GetFoodDiary.v1.json](../../../../codigo/contratos/nutrition/queries/GetFoodDiary.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `EVT-FoodMenuMealsSet` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [FoodMenuMealsSet.v1.json](../../../../codigo/contratos/nutrition/events/FoodMenuMealsSet.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-ALIMENTO-021` | **Refeições do alimento no cardápio:** a família marca em quais refeições um alimento pode entrar quando o cardápio é gerado, com os mesmos grupos das receitas (`RN-ALI-RECEITA-002`, `RN-ALI-CARDAPIO-003`): **Café da manhã**, **Almoço e jantar** e **Lanches**. Vale para os alimentos do catálogo base, os da família e os compostos (`RN-ALI-ALIMENTO-020`). A marcação é da família: no catálogo base ela não altera o alimento nem o copia para a família. Sem nenhuma marcada (o padrão), o alimento não entra no cardápio gerado, só no diário. No cardápio, o alimento marcado entra como uma receita de 1 porção, a medida padrão do alimento (`RN-ALI-ALIMENTO-013`), com as porções de cada membro calculadas pela `RN-ALI-CARDAPIO-004` e o mesmo limite de 2 vezes por semana (`RN-ALI-CARDAPIO-006`). Alérgenos e dietas do alimento valem como os de uma receita (`RN-ALI-RESTRICAO-003`). Quem marca é qualquer membro adulto; dependente com conta só vê. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-DESEMP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0046](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0046-catalogo-base-de-alimentos-fontes-e-licencas.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado), [ADR-0078](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0078-ler-a-propria-escrita-pela-versao-do-agregado.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Marcar as refeições de um alimento da família | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-019.test.ts` |
| C02 Marcar um alimento do catálogo base | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-019.test.ts` |
| C03 O cardápio usa o alimento nas refeições marcadas | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-019.test.ts` |
| C04 Alimento sem refeição marcada | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-019.test.ts` |
| C05 Alimento com restrição de um membro | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-019.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-ALIMENTO-019] <título do cenário>`, para `grep -r RF-ALI-ALIMENTO-019 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-ALIMENTO-019.md](../../../../06-qualidade/validacoes/02-alimentacao/catalogo-de-alimentos/RF-ALI-ALIMENTO-019.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-ALIMENTO-019 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-ALIMENTO-019` | `7a39304f3999c02c` |
| Cenário | `Alimento com restrição de um membro` | `cc4871622a09ce8a` |
| Cenário | `Alimento sem refeição marcada` | `146cd15397e2252b` |
| Cenário | `Marcar as refeições de um alimento da família` | `775885051b3d0ba2` |
| Cenário | `Marcar um alimento do catálogo base` | `d5f1fddf65fbbe87` |
| Cenário | `O cardápio usa o alimento nas refeições marcadas` | `77713d42fcb41164` |
| RN | `RN-ALI-ALIMENTO-021` | `150df074b350ce06` |
| Contrato | `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` | `3a8813e230071cd8` |
| Contrato | `codigo/contratos/nutrition/commands/SetFoodMenuMeals.v1.json` | `12a70637b792fabd` |
| Contrato | `codigo/contratos/nutrition/events/FoodMenuMealsSet.v1.json` | `4cf71f34ab8b6466` |
| Contrato | `codigo/contratos/nutrition/queries/GetFood.v1.json` | `26b293bf63b451fd` |
| Contrato | `codigo/contratos/nutrition/queries/GetFoodDiary.v1.json` | `f958d6b7b83b8491` |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `d973f4eabe4f64a3` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-23 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (8648b815→02a8cf1e) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (17c9e4ec→2c750c90) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (2c750c90→73d0541b) |
| 2026-12-25 | base alterada | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` (ef9f23e8→3a8813e2); RN `RN-ALI-ALIMENTO-021` (novo) |
| 2026-12-25 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (73d0541b→486cb941) |
| 2026-12-25 | status a fazer → implementada |  |
| 2026-12-25 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (02a8cf1e→cf00d232) |
| 2026-12-25 | status a atualizar → implementada |  |
| 2026-12-25 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (486cb941→c549be9b) |
| 2026-12-25 | status a atualizar → implementada |  |
| 2026-12-26 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (c549be9b→26b293bf); Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (cf00d232→d973f4ea) |
| 2026-12-26 | status a atualizar → implementada |  |
