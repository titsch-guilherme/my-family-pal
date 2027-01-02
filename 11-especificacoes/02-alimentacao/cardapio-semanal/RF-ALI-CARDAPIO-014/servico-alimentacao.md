---
id: ESP-RF-ALI-CARDAPIO-014-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Implementar o ingrediente flexível na receita
rf: RF-ALI-CARDAPIO-014
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: ae1e6709ae832487
atualizado: 2027-01-02
---

# RF-ALI-CARDAPIO-014 · servico-alimentacao — Ajustar os ingredientes flexíveis à meta de cada membro

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-CARDAPIO-014](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-014--ajustar-os-ingredientes-flexíveis-à-meta-de-cada-membro) · capacidade `cardapio-semanal` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto, quero que o cardápio aumente ou diminua os ingredientes flexíveis de cada pessoa, para a mesma refeição atender a família inteira sem sobrecarregar uma refeição só.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-27-r34 (2026-12-27) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-38, ALI-P-39, ALI-P-40, ALI-P-41, ALI-P-59 |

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
| `CMD-UpdateMenuMeal` | trata no `command-side` (handler + agregado + outbox) | [UpdateMenuMeal.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetWeeklyMenu` | responde no `query-side` (projeção) | [GetWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-LogPlannedMeal` | trata no `command-side` (handler + agregado + outbox) | [LogPlannedMeal.v1.json](../../../../codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-CARDAPIO-017` | **Ingredientes flexíveis no cardápio:** ao gerar, ajustar ou replicar, depois de calcular as porções das refeições sem ingrediente flexível (`RN-ALI-CARDAPIO-004`, `-019`), o app ajusta a quantidade dos ingredientes flexíveis (`RN-ALI-RECEITA-014`) de cada membro **com meta**, um dia de cada vez. (1) **Só quando precisa:** com as calorias e os macros do dia já na faixa atendida (`RN-ALI-CARDAPIO-005`), nada muda. (2) **O mínimo:** muda só os ingredientes que aproximam o que está fora da faixa, para mais ou para menos, e para assim que o dia entra na faixa; não tira da faixa um macro, nem as calorias, que já estavam nela. (3) **Distribuído no dia:** a mudança é repartida na mesma proporção entre os ingredientes flexíveis que servem, em todas as refeições do dia (o pão do café, o arroz do almoço, o macarrão do jantar); uma refeição só recebe mais que as outras quando as outras chegaram ao limite. (4) **Limites:** entre metade e o **triplo** da quantidade da receita para a porção do membro; antes era o dobro (`ALI-P-38`), e o triplo acompanha a porção, que também ia até 3. (5) **Passo:** 5 g ou 5 mL, ou 0,25 unidade, como em `RN-ALI-DIARIO-020`. Os ingredientes não flexíveis ficam na proporção da receita. Se no limite a meta ainda não é atendida, vale o melhor esforço, com o aviso (`RN-ALI-CARDAPIO-007`). Membro sem meta come a quantidade da receita. A cobertura, o instantâneo do aprovado (`RN-ALI-CARDAPIO-010`) e o registro "Comi o planejado" (`RN-ALI-DIARIO-007`) usam as quantidades ajustadas do membro. |
| `RN-ALI-CARDAPIO-018` | **Ver e mudar as quantidades ajustadas:** o cartão da refeição mostra a quem está vendo as quantidades **dele** que ficaram diferentes da receita; sem ajuste, o cartão não muda. Ajustar refeição mostra, para cada ingrediente flexível, a quantidade da receita por porção, a de cada membro e o **total a preparar**, a soma de todos [sugestão ALI-P-40]. O membro adulto pode mudar a quantidade de qualquer membro, sem o limite do ajuste automático; a quantidade mudada à mão fica marcada como manual, não é recalculada ao ajustar a refeição e é descartada ao gerar de novo ou trocar a receita, como a porção manual (`RN-ALI-CARDAPIO-004`) [sugestão ALI-P-39]. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-DESEMP-008](../../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md), [RNF-CQRS-CONS-002](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0050](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0050-geracao-do-cardapio-por-otimizacao-no-servico.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Ajuste distribuído no dia | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` |
| C02 Dia que já atende a meta | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` |
| C03 Só o que precisa muda | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` |
| C04 Diminuir quando passa da meta | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` |
| C05 Limite do ajuste | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` |
| C06 Membro sem meta | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` |
| C07 Ver as próprias quantidades | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` |
| C08 Ver as quantidades de todos e o total a preparar | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` |
| C09 Mudar uma quantidade à mão | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` |
| C10 Registrar o que estava no cardápio | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` |
| C11 Receita sem ingrediente flexível | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-014.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-CARDAPIO-014] <título do cenário>`, para `grep -r RF-ALI-CARDAPIO-014 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-CARDAPIO-014.md](../../../../06-qualidade/validacoes/02-alimentacao/cardapio-semanal/RF-ALI-CARDAPIO-014.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-CARDAPIO-014 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-CARDAPIO-014` | `7d31615169a6e1f7` |
| Cenário | `Ajuste distribuído no dia` | `2e5079303dabbcf8` |
| Cenário | `Dia que já atende a meta` | `3c389724fb74a8f8` |
| Cenário | `Diminuir quando passa da meta` | `cb29c016e6613709` |
| Cenário | `Limite do ajuste` | `69f6e193c4f801d1` |
| Cenário | `Membro sem meta` | `b2b7f9573bad480a` |
| Cenário | `Mudar uma quantidade à mão` | `e3dc3635a74d4b67` |
| Cenário | `Receita sem ingrediente flexível` | `d77a63a4052d3528` |
| Cenário | `Registrar o que estava no cardápio` | `63aab19ec7ec7157` |
| Cenário | `Só o que precisa muda` | `91245b77673cc1bb` |
| Cenário | `Ver as próprias quantidades` | `e90ed37e87b858f8` |
| Cenário | `Ver as quantidades de todos e o total a preparar` | `dd6c63ca2495c03d` |
| RN | `RN-ALI-CARDAPIO-017` | `af3c88d65526a713` |
| RN | `RN-ALI-CARDAPIO-018` | `721f23686c2651bc` |
| Contrato | `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` | `9fdac01a11e78534` |
| Contrato | `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` | `415ce96b3b801c8b` |
| Contrato | `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` | `3e17a70aa48942f0` |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `e57a82df85c85cdf` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-22 | criada | gerada a partir do RF aprovado |
| 2026-12-23 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (f039e7e4→5f0b5fcb) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` (3b1200bd→ef9f23e8); Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` (2f932aa7→ea8f8908); Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (f039e7e4→8648b815) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (8648b815→02a8cf1e) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` (9112ddfd→48ccb430) |
| 2026-12-25 | base alterada | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` (ef9f23e8→3a8813e2) |
| 2026-12-25 | base alterada | Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` (ea8f8908→ed6de08a); Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (02a8cf1e→cf00d232) |
| 2026-12-25 | status a fazer → em implementação | Implementar o ingrediente flexível na receita |
| 2026-12-25 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` (ed6de08a→1bfd1439) |
| 2026-12-25 | status a atualizar → em implementação | Implementar o ingrediente flexível na receita |
| 2026-12-25 | status em implementação → implementada |  |
| 2026-12-26 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (cf00d232→d973f4ea) |
| 2026-12-26 | status a atualizar → implementada |  |
| 2026-12-27 | base alterada; status implementada → a atualizar | Cenário `Ajuste distribuído no dia` (54d676b5→2e507930); Cenário `Limite do ajuste` (b4406d2f→69f6e193); Cenário `Mudar uma quantidade à mão` (63e16b61→e3dc3635); Cenário `Registrar o que estava no cardápio` (31f3ff8a→63aab19e); Cenário `Ver as próprias quantidades` (139143ee→e90ed37e); Cenário `Ver as quantidades de todos e o total a preparar` (8d04b016→dd6c63ca); RF `RF-ALI-CARDAPIO-014` (2bbd50fa→7d316151); RN `RN-ALI-CARDAPIO-017` (3ef32615→af3c88d6) |
| 2026-12-28 | base alterada | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` (3a8813e2→9fdac01a); Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` (48ccb430→415ce96b); Contrato `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` (1bfd1439→3e17a70a); Contrato `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` (d973f4ea→e57a82df) |
| 2027-01-02 | status a atualizar → implementada |  |
