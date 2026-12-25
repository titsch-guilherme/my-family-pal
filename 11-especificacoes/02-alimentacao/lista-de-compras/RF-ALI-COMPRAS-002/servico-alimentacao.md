---
id: ESP-RF-ALI-COMPRAS-002-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-ALI-COMPRAS-002
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: c5cc8c2dd5f9bfdc
atualizado: 2026-12-25
---

# RF-ALI-COMPRAS-002 · servico-alimentacao — Receber na lista os ingredientes do cardápio aprovado

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-COMPRAS-002](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario/README.md#rf-ali-compras-002--receber-na-lista-os-ingredientes-do-cardápio-aprovado) · capacidade `lista-de-compras` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto, quero que os ingredientes do cardápio entrem na lista quando eu o aprovo, para não montar a lista de cabeça nem somar receita por receita.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r22 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-42, ALI-P-45 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-ApproveWeeklyMenu` | trata no `command-side` (handler + agregado + outbox) | [ApproveWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/commands/ApproveWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-PrepareShoppingList` | trata no `command-side` (handler + agregado + outbox) | [PrepareShoppingList.v1.json](../../../../codigo/contratos/nutrition/commands/PrepareShoppingList.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetShoppingList` | responde no `query-side` (projeção) | [GetShoppingList.v1.json](../../../../codigo/contratos/nutrition/queries/GetShoppingList.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `EVT-WeeklyMenuApproved` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [WeeklyMenuApproved.v1.json](../../../../codigo/contratos/nutrition/events/WeeklyMenuApproved.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-COMPRAS-002` | **Dois tipos de item, com a mesma aparência.** O **item do cardápio** é um alimento com a quantidade ao lado, calculada pelo app. O **item escrito** é um texto livre de 1 a 120 caracteres; se a pessoa quer uma quantidade, escreve no texto ("Leite 2 L"). Confirmar no teclado ou sair do campo salva. O app não tenta ligar um item escrito a um alimento, então "Frango" escrito e "Peito de frango" do cardápio são duas linhas. |
| `RN-ALI-COMPRAS-003` | **Quando os ingredientes entram:** ao **aprovar** o cardápio de uma semana, sem outro toque (decidido em 2026-12-23, ALI-P-42). Rascunho não mexe na lista. Contam os dias **a partir do dia da primeira aprovação** daquela semana: aprovar na quarta não traz a segunda e a terça. No primeiro uso, a lista já abre com o que falta dos cardápios aprovados da semana atual e das próximas. |
| `RN-ALI-COMPRAS-004` | **Quanto entra:** para cada ingrediente de cada refeição, a quantidade por porção da receita × as porções de cada membro (`RN-ALI-CARDAPIO-004`), com os ingredientes flexíveis na quantidade ajustada (`RN-ALI-CARDAPIO-017`, `-018`). O alimento que está direto no cardápio (`RN-ALI-ALIMENTO-021`) e o alimento composto (`RN-ALI-ALIMENTO-020`) entram também; o composto entra pelos ingredientes dele. Os alimentos do dia a dia (`RN-ALI-MACRO-017`) não entram (decidido em 2026-12-23, ALI-P-45). |
| `RN-ALI-COMPRAS-005` | **Um alimento, uma linha:** o mesmo alimento em várias refeições, ou em duas semanas aprovadas, vira uma linha com a soma. |
| `RN-ALI-COMPRAS-006` | **Quantidade fácil de comprar:** em g ou mL, na unidade configurada no app (`RN-ALI-ALIMENTO-011`), arredondada **para cima** ao múltiplo de 5; a partir de 1.000, em kg ou L com até duas casas, também para cima. Se todas as receitas usam o alimento na **mesma medida própria** dele (unidade, grande, caixinha, fatia), mostra essa medida, arredondada para cima ao inteiro. Xícara e colher são medidas de cozinha: aparecem em g ou mL. O arredondamento é só na exibição. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-CONS-002](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0050](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0050-geracao-do-cardapio-por-otimizacao-no-servico.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Aprovar o cardápio preenche a lista | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-002.test.ts` |
| C02 Rascunho não mexe na lista | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-002.test.ts` |
| C03 O mesmo alimento em duas receitas | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-002.test.ts` |
| C04 Aprovar no meio da semana | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-002.test.ts` |
| C05 Ingrediente flexível ajustado | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-002.test.ts` |
| C06 Unidade configurada no app | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-002.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-COMPRAS-002] <título do cenário>`, para `grep -r RF-ALI-COMPRAS-002 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-COMPRAS-002.md](../../../../06-qualidade/validacoes/02-alimentacao/lista-de-compras/RF-ALI-COMPRAS-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-COMPRAS-002 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-COMPRAS-002` | `cbf719a50987af13` |
| Cenário | `Aprovar no meio da semana` | `ac79a8f51e27151a` |
| Cenário | `Aprovar o cardápio preenche a lista` | `2c773ba1f2f2139d` |
| Cenário | `Ingrediente flexível ajustado` | `2253919a6ad33536` |
| Cenário | `O mesmo alimento em duas receitas` | `5335286ae7897f5f` |
| Cenário | `Rascunho não mexe na lista` | `6c3cb85e0847f74f` |
| Cenário | `Unidade configurada no app` | `cb97859f9d23405e` |
| RN | `RN-ALI-COMPRAS-002` | `a6960a7de0e4ac08` |
| RN | `RN-ALI-COMPRAS-003` | `af042c941d552439` |
| RN | `RN-ALI-COMPRAS-004` | `c06aa2b396c0fac1` |
| RN | `RN-ALI-COMPRAS-005` | `d25ede89926fad18` |
| RN | `RN-ALI-COMPRAS-006` | `656b26995f3adb53` |
| Contrato | `codigo/contratos/nutrition/commands/ApproveWeeklyMenu.v1.json` | `5dd29ca38f080cbc` |
| Contrato | `codigo/contratos/nutrition/commands/PrepareShoppingList.v1.json` | `736ee1280774420a` |
| Contrato | `codigo/contratos/nutrition/events/WeeklyMenuApproved.v1.json` | `7d87be2ae0a1240e` |
| Contrato | `codigo/contratos/nutrition/queries/GetShoppingList.v1.json` | `319a093f23fa5c47` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | status a fazer → implementada |  |
| 2026-12-24 | status implementada → em implementação |  |
| 2026-12-25 | status em implementação → implementada |  |
