---
id: ESP-RF-ALI-DIARIO-018-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-ALI-DIARIO-018
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: c6b47c4aa3e22c4e
atualizado: 2027-01-02
---

# RF-ALI-DIARIO-018 · servico-alimentacao — Ver no diário os ingredientes de cada prato

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-DIARIO-018](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-018--ver-no-diário-os-ingredientes-de-cada-prato) · capacidade `diario-alimentar` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro, quero ver no diário os ingredientes da receita ou do alimento composto que registrei, com a quantidade de cada um, para saber o que comi de verdade, e não só "1 porção".

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-27-r34 (2026-12-27) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-60, ALI-P-65 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-LogFood` | trata no `command-side` (handler + agregado + outbox) | [LogFood.v1.json](../../../../codigo/contratos/nutrition/commands/LogFood.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-LogPlannedMeal` | trata no `command-side` (handler + agregado + outbox) | [LogPlannedMeal.v1.json](../../../../codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetFoodDiary` | responde no `query-side` (projeção) | [GetFoodDiary.v1.json](../../../../codigo/contratos/nutrition/queries/GetFoodDiary.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-DIARIO-021` | **Ingredientes no registro:** registrar uma **receita**, uma **refeição do cardápio** ou um **alimento composto** (`RN-ALI-ALIMENTO-020`) guarda no registro a lista dos ingredientes, cada um com nome, quantidade, medida, calorias, macros e nutrientes, já na quantidade que a pessoa comeu. É **um registro por prato, com os ingredientes dentro**: o prato mostra o total e, abaixo, cada ingrediente com a quantidade e as calorias. Com mais de **4 ingredientes**, mostra os 4 de mais calorias, com os flexíveis sempre entre eles, e "Mais N ingredientes", que abre a lista inteira. As calorias, os macros e os nutrientes do prato são a **soma** dos ingredientes; a diferença de arredondamento fica no total, nunca no ingrediente. Um ingrediente que também é alimento composto aparece como uma linha só. Os valores são copiados na hora (`RN-ALI-DIARIO-001`): mudar a receita depois não muda o registro. Editar, remover, copiar para outro dia e desfazer valem para o prato inteiro. **Registros feitos antes desta mudança** não têm a lista e continuam aparecendo só com a porção. Quem vê o diário vê os ingredientes (`RN-ALI-DIARIO-008`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-002](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado), [ADR-0092](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0092-montagem-do-cardapio-previa-do-dia-e-ingredientes-no-diario.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Receita registrada mostra os ingredientes | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-018.test.ts` |
| C02 Abrir a lista inteira | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-018.test.ts` |
| C03 Alimento composto | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-018.test.ts` |
| C04 Alimento simples | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-018.test.ts` |
| C05 A receita muda depois | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-018.test.ts` |
| C06 Registro de antes da mudança | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-018.test.ts` |
| C07 Copiar e remover o prato | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-018.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-DIARIO-018] <título do cenário>`, para `grep -r RF-ALI-DIARIO-018 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-DIARIO-018.md](../../../../06-qualidade/validacoes/02-alimentacao/diario-alimentar/RF-ALI-DIARIO-018.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-DIARIO-018 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-DIARIO-018` | `4118ee323b931e73` |
| Cenário | `A receita muda depois` | `c9c1662ddfc2b692` |
| Cenário | `Abrir a lista inteira` | `1cc9b21bc4bfb09a` |
| Cenário | `Alimento composto` | `d860305d205e3db4` |
| Cenário | `Alimento simples` | `406ac31e34785ec2` |
| Cenário | `Copiar e remover o prato` | `d615ca573dc14795` |
| Cenário | `Receita registrada mostra os ingredientes` | `ed7d684bddb1b5c1` |
| Cenário | `Registro de antes da mudança` | `61c8d0a8e64737f7` |
| RN | `RN-ALI-DIARIO-021` | `5422c7bf00b52ec8` |
| Contrato | `codigo/contratos/nutrition/commands/LogFood.v1.json` | `ddd1516de917d442` |
| Contrato | `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` | `415ce96b3b801c8b` |
| Contrato | `codigo/contratos/nutrition/queries/GetFoodDiary.v1.json` | `ab3bb882599266f3` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-27 | criada | gerada a partir do RF aprovado |
| 2026-12-28 | base alterada | Contrato `codigo/contratos/nutrition/commands/LogFood.v1.json` (3cbc3a0d→ddd1516d); Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` (48ccb430→415ce96b); Contrato `codigo/contratos/nutrition/queries/GetFoodDiary.v1.json` (f958d6b7→ab3bb882) |
| 2027-01-02 | status a fazer → implementada |  |
