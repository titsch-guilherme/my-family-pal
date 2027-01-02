---
id: ESP-RF-ALI-DIARIO-006-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Thread Implementar módulo de alimentação
rf: RF-ALI-DIARIO-006
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: aadd1fb7d7414e0c
atualizado: 2027-01-02
---

# RF-ALI-DIARIO-006 · servico-alimentacao — Registrar a refeição planejada no cardápio ("Comi o planejado")

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-DIARIO-006](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-006--registrar-a-refeição-planejada-no-cardápio-comi-o-planejado) · capacidade `diario-alimentar` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro, quero registrar o que estava no cardápio conferindo item por item, para registrar a refeição da família sem procurar cada receita e sem levar o que não comi.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-27-r35 (2026-12-27) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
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
| `CMD-LogPlannedMeal` | trata no `command-side` (handler + agregado + outbox) | [LogPlannedMeal.v1.json](../../../../codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `EVT-DiaryEntriesLogged` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [DiaryEntriesLogged.v1.json](../../../../codigo/contratos/nutrition/events/DiaryEntriesLogged.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-DIARIO-007` | **"Comi o planejado":** disponível em uma refeição do diário quando o cardápio da semana (rascunho ou aprovado) tem aquela refeição no dia **e a refeição ainda não tem nenhum registro** (decidido em 2026-12-27, DEC-2363). Com qualquer registro na refeição, do cardápio ou não, a linha "No cardápio" e o botão somem; ao remover o último, voltam. Abre a folha "Registrar <refeição>" com **cada item** da refeição planejada, marcado, com a **porção do membro** e as quantidades dos flexíveis dele calculadas no cardápio (`RN-ALI-CARDAPIO-004`, `-018`), ou 1 porção para quem não tem meta. O membro desmarca o que não comeu, muda a quantidade ou troca um item (`RN-ALI-DIARIO-020`) e toca em **"Registrar tudo"**: o diário ganha **um registro por item** marcado, cada um com a ligação com a refeição do cardápio ("do cardápio"), editável e removível como qualquer registro. Aprovar ou mudar o cardápio depois não altera o diário. (folha e um registro por item decididos em 2026-12-16, DEC-526) |
| `RN-ALI-DIARIO-020` | **Trocar um item:** ao trocar um item da refeição planejada por outro alimento ou receita, o app **sugere a quantidade que mantém as calorias** do item trocado (calorias do item ÷ calorias por unidade da medida padrão do novo item), arredondada ao passo da medida (0,25 porção numa receita; 5 g ou 5 ml, ou 0,25 unidade, num alimento). O membro pode mudar a quantidade antes de registrar. Sem calorias no item trocado, o novo item vem com a medida padrão. (decidido em 2026-12-16, DEC-526) |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-002](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Comi o planejado | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-006.test.ts` |
| C02 Comi diferente | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-006.test.ts` |
| C03 Sem cardápio para a refeição | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-006.test.ts` |
| C04 Membro sem meta | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-006.test.ts` |
| C05 Trocar um item (decidido em 2026-12-16, DEC-526) | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-006.test.ts` |
| C06 Refeição que já tem registro (decidido em 2026-12-27, DEC-2363) | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-006.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-DIARIO-006] <título do cenário>`, para `grep -r RF-ALI-DIARIO-006 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-DIARIO-006.md](../../../../06-qualidade/validacoes/02-alimentacao/diario-alimentar/RF-ALI-DIARIO-006.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-DIARIO-006 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-DIARIO-006` | `dcb40a31af65e6aa` |
| Cenário | `Comi diferente` | `839cd5463b7b5ff3` |
| Cenário | `Comi o planejado` | `95cebf0ef33ce05c` |
| Cenário | `Membro sem meta` | `3716532504d8e7ef` |
| Cenário | `Refeição que já tem registro (decidido em 2026-12-27, DEC-2363)` | `1bea44393f68e357` |
| Cenário | `Sem cardápio para a refeição` | `22323fb03c688db0` |
| Cenário | `Trocar um item (decidido em 2026-12-16, DEC-526)` | `662e0289d7234d69` |
| RN | `RN-ALI-DIARIO-007` | `12460e70a1a1e91f` |
| RN | `RN-ALI-DIARIO-020` | `51fafcee1133268c` |
| Contrato | `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` | `48ccb430b8c257b7` |
| Contrato | `codigo/contratos/nutrition/events/DiaryEntriesLogged.v1.json` | `8438bf70eb8ab719` |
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
| 2026-12-22 | base alterada; status em implementação → a atualizar | Cenário `Comi diferente` (c6a0cf0c→839cd546); Cenário `Comi o planejado` (1a2bb64b→95cebf0e); Cenário `Membro sem meta` (24a70cd9→37165325); Cenário `Trocar um item (decidido em 2026-12-16, DEC-526)` (novo); Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` (1e5d8a30→9112ddfd); RF `RF-ALI-DIARIO-006` (5b5e6914→dcb40a31); RN `RN-ALI-DIARIO-007` (222a23a6→1ca0c1e9); RN `RN-ALI-DIARIO-020` (novo) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` (9112ddfd→48ccb430) |
| 2026-12-25 | status a atualizar → implementada |  |
| 2026-12-27 | base alterada; status implementada → a atualizar | Cenário `Refeição que já tem registro (decidido em 2026-12-27, DEC-2363)` (novo); RN `RN-ALI-DIARIO-007` (1ca0c1e9→12460e70) |
| 2027-01-02 | status a atualizar → implementada |  |
