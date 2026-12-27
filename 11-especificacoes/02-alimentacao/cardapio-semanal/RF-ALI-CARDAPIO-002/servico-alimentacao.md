---
id: ESP-RF-ALI-CARDAPIO-002-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Thread Implementar módulo de alimentação
rf: RF-ALI-CARDAPIO-002
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 218b19af79908ebe
atualizado: 2026-12-25
---

# RF-ALI-CARDAPIO-002 · servico-alimentacao — Gerar o cardápio da semana

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-CARDAPIO-002](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-002--gerar-o-cardápio-da-semana) · capacidade `cardapio-semanal` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto, quero que o app monte o cardápio da semana, para não planejar refeição por refeição.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-12-r03 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-04 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-GenerateWeeklyMenu` | trata no `command-side` (handler + agregado + outbox) | [GenerateWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `EVT-WeeklyMenuGenerated` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [WeeklyMenuGenerated.v1.json](../../../../codigo/contratos/nutrition/events/WeeklyMenuGenerated.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-CARDAPIO-001` | Existe **no máximo um cardápio por família e por semana**, único para toda a família (não há cardápio por pessoa). A semana vai de segunda a domingo. |
| `RN-ALI-CARDAPIO-002` | Estados: **Rascunho** e **Aprovado** (diagrama abaixo). Gerar cria Rascunho. Aprovar muda para Aprovado. Gerar de novo substitui o cardápio e volta a Rascunho. Editar um aprovado o mantém aprovado, com registro da alteração. |
| `RN-ALI-CARDAPIO-003` | O cardápio tem, por dia, as refeições **café da manhã, almoço, lanche da tarde e jantar** (nomes de `RN-INI-RESUMO-003`; corrigido em 2026-12-12, `DIV-011`) e, opcional, o **lanche da noite** (en-US "Late-night snack"); uma refeição tem uma ou mais receitas. As refeições em que a receita se aplica (uma ou mais, `RN-ALI-RECEITA-002`) definem onde ela entra: Café da manhã → café da manhã; Almoço e jantar → almoço e jantar; Lanches → lanche da tarde e lanche da noite. Ao gerar, o usuário pode escolher quais refeições planejar (padrão: as quatro primeiras; o lanche da noite só quando escolhido). |
| `RN-ALI-CARDAPIO-006` | O cardápio usa **apenas receitas elegíveis do catálogo da família** (`RN-ALI-RECEITA-007`) e os **alimentos com refeições marcadas pela família** (`RN-ALI-ALIMENTO-021`), cada um só nas refeições marcadas. Uma receita ou um alimento aparece no máximo 2 vezes por semana, salvo falta de opções. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-DESEMP-008](../../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md), [RNF-CQRS-CONS-002](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0006](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0006-compute-servicos-cqrs-lambda.md) (aprovado), [ADR-0019](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0019-eventos-com-eventbridge-sqs-e-outbox.md) (aprovado), [ADR-0050](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0050-geracao-do-cardapio-por-otimizacao-no-servico.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Geração | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-002.test.ts` |
| C02 Sem permissão | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-002.test.ts` |
| C03 Sem receitas | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-002.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-CARDAPIO-002] <título do cenário>`, para `grep -r RF-ALI-CARDAPIO-002 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-CARDAPIO-002.md](../../../../06-qualidade/validacoes/02-alimentacao/cardapio-semanal/RF-ALI-CARDAPIO-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-CARDAPIO-002 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-CARDAPIO-002` | `5fce15fd2dc48fd1` |
| Cenário | `Geração` | `664840af5dd445ee` |
| Cenário | `Sem permissão` | `d54afa4a8721702f` |
| Cenário | `Sem receitas` | `9e377c566b44f4c1` |
| RN | `RN-ALI-CARDAPIO-001` | `bf09c5d544d2c0e2` |
| RN | `RN-ALI-CARDAPIO-002` | `03d18dc88488356a` |
| RN | `RN-ALI-CARDAPIO-003` | `5c931e970310a599` |
| RN | `RN-ALI-CARDAPIO-006` | `fc5c4e68ab7c5f37` |
| Contrato | `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` | `3a8813e230071cd8` |
| Contrato | `codigo/contratos/nutrition/events/WeeklyMenuGenerated.v1.json` | `069109e50815d003` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | status a fazer → em implementação | Thread Implementar módulo de alimentação |
| 2026-12-14 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` (ba89d172→3b1200bd) |
| 2026-12-22 | base alterada | RN `RN-ALI-CARDAPIO-006` (d6389a60→fc5c4e68) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` (3b1200bd→ef9f23e8) |
| 2026-12-25 | base alterada | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` (ef9f23e8→3a8813e2) |
| 2026-12-25 | status a atualizar → implementada |  |
