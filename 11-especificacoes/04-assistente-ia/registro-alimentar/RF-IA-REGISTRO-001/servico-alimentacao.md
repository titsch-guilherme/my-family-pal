---
id: ESP-RF-IA-REGISTRO-001-servico-alimentacao
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IA-REGISTRO-001
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/registro-alimentar/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [servico-alimentacao]
base: d66805d695b265be
atualizado: 2026-12-24
---

# RF-IA-REGISTRO-001 · servico-alimentacao — Registrar uma refeição a partir de uma descrição livre

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-REGISTRO-001](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/registro-alimentar/historias-de-usuario/README.md#rf-ia-registro-001--registrar-uma-refeição-a-partir-de-uma-descrição-livre) · capacidade `registro-alimentar` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro, quero contar ao assistente o que comi, para registrar a refeição sem procurar cada alimento.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r02 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IA-P-14, IA-P-19 |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetConversation` | responde no `query-side` (projeção) | [GetConversation.v1.json](../../../../codigo/contratos/agent/queries/GetConversation.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `CMD-ResolvePendingAction` | trata no `command-side` (handler + agregado + outbox) | [ResolvePendingAction.v1.json](../../../../codigo/contratos/agent/commands/ResolvePendingAction.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `CMD-LogFood` | trata no `command-side` (handler + agregado + outbox) | [LogFood.v1.json](../../../../codigo/contratos/nutrition/commands/LogFood.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-LogPlannedMeal` | trata no `command-side` (handler + agregado + outbox) | [LogPlannedMeal.v1.json](../../../../codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-REGISTRO-001` | **Só itens do catálogo:** cada item da descrição vira um registro de um alimento ou receita encontrado com `search_foods` ou `search_recipes` (família primeiro). Item sem correspondência nunca recebe valores estimados pelo modelo: fica de fora ou vira calorias rápidas com o número dito pela pessoa. Os valores nutricionais do cartão são calculados pelo serviço a partir do catálogo. |
| `RN-IA-REGISTRO-002` | **Quantidade:** usa a medida e a quantidade ditas; sem quantidade, usa a medida padrão do alimento (1 unidade, 1 porção) e marca o item no cartão. Conversões seguem as medidas do alimento (`RN-ALI-ALIMENTO-013`). |
| `RN-IA-REGISTRO-003` | **Refeição e dia:** os ditos pela pessoa; sem menção, a janela do horário atual (`RN-INI-RESUMO-003`) e hoje. Dia futuro não é aceito (`RN-ALI-DIARIO-005`). |
| `RN-IA-REGISTRO-004` | **Proposta por cartão:** nada é registrado antes do toque em "Registrar". "Ajustar" leva o foco ao campo de mensagem para a pessoa dizer o que muda (item, quantidade, refeição); cada ajuste gera uma proposta nova. A proposta vale 30 minutos e segue `RN-IA-PLANOS-006`. |
| `RN-IA-REGISTRO-005` | **Para quem:** o membro-alvo é o usuário do chat, ou o membro citado se o usuário pode editar o diário dele (`RN-ALI-DIARIO-008`). Avisos de restrição do membro-alvo aparecem no cartão. |
| `RN-IA-REGISTRO-006` | **Tudo ou nada:** os itens da proposta são registrados de uma vez (ADR-0054). Até 20 itens por proposta. "Comi o planejado" não usa proposta: é um registro direto (`log_planned_meal`), com "Desfazer". |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/registro-alimentar/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-AGENTE-SEG-014](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-AGENTE-QUAL-001](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-AGENTE-QUAL-007](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-AGENTE-QUAL-008](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0053](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0053-qualidade-do-assistente-por-telemetria-e-observabilidade.md) (aprovado), [ADR-0054](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0054-propostas-do-assistente-com-salvamento-atomico.md) (aprovado), [ADR-0056](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema.md) (aprovado), [ADR-0085](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0085-e2e-do-mcp-e-do-assistente-sem-o-app.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Descrição com medidas | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ia-registro-001.test.ts` |
| C02 Nada registrado sem o toque | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ia-registro-001.test.ts` |
| C03 Registrar | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ia-registro-001.test.ts` |
| C04 Valores vêm do catálogo | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ia-registro-001.test.ts` |
| C05 Quantidade não dita | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ia-registro-001.test.ts` |
| C06 Alimento não encontrado | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ia-registro-001.test.ts` |
| C07 Ambiguidade | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ia-registro-001.test.ts` |
| C08 Comi o planejado | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ia-registro-001.test.ts` |
| C09 Para o dependente | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ia-registro-001.test.ts` |
| C10 Aviso de restrição | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ia-registro-001.test.ts` |
| C11 Dia futuro | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ia-registro-001.test.ts` |
| C12 Dependente com conta | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ia-registro-001.test.ts` |
| C13 Tudo ou nada | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ia-registro-001.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-REGISTRO-001] <título do cenário>`, para `grep -r RF-IA-REGISTRO-001 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IA-REGISTRO-001.md](../../../../06-qualidade/validacoes/04-assistente-ia/registro-alimentar/RF-IA-REGISTRO-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-REGISTRO-001 --componentes ali,agente,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-REGISTRO-001` | `d0171365386b7a96` |
| Cenário | `Alimento não encontrado` | `c1037e37c28ff421` |
| Cenário | `Ambiguidade` | `396b3ffd39c98a6f` |
| Cenário | `Aviso de restrição` | `369d099818de8d53` |
| Cenário | `Comi o planejado` | `1866a78c677c42dd` |
| Cenário | `Dependente com conta` | `3a19d3f238eda268` |
| Cenário | `Descrição com medidas` | `74ece525371e5336` |
| Cenário | `Dia futuro` | `6d3ef82582088dab` |
| Cenário | `Nada registrado sem o toque` | `546940c872ccc731` |
| Cenário | `Para o dependente` | `3218e606c8159261` |
| Cenário | `Quantidade não dita` | `c50fd7a0fb37cfd6` |
| Cenário | `Registrar` | `5243c85a6c690661` |
| Cenário | `Tudo ou nada` | `e42b3dbeeea2becd` |
| Cenário | `Valores vêm do catálogo` | `c97f126f74ad6076` |
| RN | `RN-IA-REGISTRO-001` | `b43b3a10051ff3ec` |
| RN | `RN-IA-REGISTRO-002` | `477ff4937a136f96` |
| RN | `RN-IA-REGISTRO-003` | `090728108623ef27` |
| RN | `RN-IA-REGISTRO-004` | `b0e7bdd0fccc64ba` |
| RN | `RN-IA-REGISTRO-005` | `2c3a5c7454577f38` |
| RN | `RN-IA-REGISTRO-006` | `79768ffc9d309976` |
| Contrato | `codigo/contratos/agent/commands/ResolvePendingAction.v1.json` | `774efa688466f33a` |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `7a7d205e10a6f4ef` |
| Contrato | `codigo/contratos/nutrition/commands/LogFood.v1.json` | `3cbc3a0d4493ae13` |
| Contrato | `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` | `48ccb430b8c257b7` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | base alterada | Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (3fa8c3a3→6b54d36f) |
| 2026-12-13 | base alterada | Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (6b54d36f→70963a04); RF `RF-IA-REGISTRO-001` (eba3a041→2383b24c) |
| 2026-12-13 | base alterada | RF `RF-IA-REGISTRO-001` (2383b24c→d0171365) |
| 2026-12-14 | base alterada | Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (70963a04→6081e6d6) |
| 2026-12-22 | base alterada | Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` (1e5d8a30→9112ddfd) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/commands/LogFood.v1.json` (f8bab0cf→3cbc3a0d); Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` (9112ddfd→48ccb430) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (6081e6d6→7a7d205e) |
