---
id: ESP-RF-TAR-ESTRELA-005-servico-tarefas-e-calendario
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Escrever o módulo de tarefas e calendário da família
rf: RF-TAR-ESTRELA-005
componente: servico-tarefas-e-calendario
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas/historias-de-usuario, 10-revisoes-de-requisitos/08-tarefas-e-calendario]
afeta: [servico-tarefas-e-calendario]
base: c3c4b5f3d2c302f4
atualizado: 2026-12-24
---

# RF-TAR-ESTRELA-005 · servico-tarefas-e-calendario — Resgatar uma recompensa

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-TAR-ESTRELA-005](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas/historias-de-usuario/README.md#rf-tar-estrela-005--resgatar-uma-recompensa-decidido-em-2026-12-24-tar-p-22) · capacidade `estrelas-e-recompensas` · visão do RF: [README](README.md) · fila: [_por-componente/servico-tarefas-e-calendario.md](../../_por-componente/servico-tarefas-e-calendario.md)

> Como membro da família, quero trocar minhas estrelas por uma recompensa, para aproveitar o que conquistei.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r03 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 7 publicados |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/` (gerado); rota base `/api/planner`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-tarefas-e-calendario](../../../../04-componentes/servicos-cqrs/servico-tarefas-e-calendario/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-RedeemReward` | trata no `command-side` (handler + agregado + outbox) | [RedeemReward.v1.json](../../../../codigo/contratos/planner/commands/RedeemReward.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `CMD-DecideRewardRequest` | trata no `command-side` (handler + agregado + outbox) | [DecideRewardRequest.v1.json](../../../../codigo/contratos/planner/commands/DecideRewardRequest.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-RewardRequested` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [RewardRequested.v1.json](../../../../codigo/contratos/planner/events/RewardRequested.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-RewardRedeemed` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [RewardRedeemed.v1.json](../../../../codigo/contratos/planner/events/RewardRedeemed.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-RewardRequestDeclined` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [RewardRequestDeclined.v1.json](../../../../codigo/contratos/planner/events/RewardRequestDeclined.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `EVT-StarsChanged` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [StarsChanged.v1.json](../../../../codigo/contratos/planner/events/StarsChanged.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |
| `QRY-ListRewards` | responde no `query-side` (projeção) | [ListRewards.v1.json](../../../../codigo/contratos/planner/queries/ListRewards.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-tarefas-e-calendario.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-TAR-ESTRELA-010` | O adulto resgata direto, para si ou para outro membro. O **dependente com conta pede**, e um adulto aceita ou recusa. As estrelas do pedido ficam reservadas até a resposta. |
| `RN-TAR-ESTRELA-011` | O resgate exige saldo suficiente e é conferido no serviço, numa gravação única. Sem saldo, o app diz quantas estrelas faltam. |
| `RN-TAR-ESTRELA-012` | O pedido aparece para os adultos na tela de recompensas e como um aviso discreto em Tarefas. Não há notificação no aparelho nesta fase. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/estrelas-e-recompensas/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-DISP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md), [RNF-CQRS-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0090](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0090-estrelas-como-extrato-e-habitos-na-leitura.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Adulto resgata | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela-005.test.ts` |
| C02 Dependente pede | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela-005.test.ts` |
| C03 Adulto aceita ou recusa | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela-005.test.ts` |
| C04 Saldo insuficiente | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela-005.test.ts` |
| C05 Dois resgates ao mesmo tempo | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-tarefas-e-calendario/command-side/tests/rf-tar-estrela-005.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-TAR-ESTRELA-005] <título do cenário>`, para `grep -r RF-TAR-ESTRELA-005 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-TAR-ESTRELA-005.md](../../../../06-qualidade/validacoes/08-tarefas-e-calendario/estrelas-e-recompensas/RF-TAR-ESTRELA-005.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-TAR-ESTRELA-005 --componentes tar,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `tar`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-TAR-ESTRELA-005` | `bf2307427872a21c` |
| Cenário | `Adulto aceita ou recusa` | `c5b17eaff15627d6` |
| Cenário | `Adulto resgata` | `22bcbdc0066aaf11` |
| Cenário | `Dependente pede` | `512a577b828874a2` |
| Cenário | `Dois resgates ao mesmo tempo` | `68b2a57ce4cb1226` |
| Cenário | `Saldo insuficiente` | `45a4bda4e584b6fc` |
| RN | `RN-TAR-ESTRELA-010` | `9537987e2ed6e543` |
| RN | `RN-TAR-ESTRELA-011` | `88c5cef7de83075f` |
| RN | `RN-TAR-ESTRELA-012` | `ee9f59b2484b48c1` |
| Contrato | `codigo/contratos/planner/commands/DecideRewardRequest.v1.json` | `7b762872bcfe4ba8` |
| Contrato | `codigo/contratos/planner/commands/RedeemReward.v1.json` | `69efeff1efa2dd84` |
| Contrato | `codigo/contratos/planner/events/RewardRedeemed.v1.json` | `c86d1df8d7abd5d0` |
| Contrato | `codigo/contratos/planner/events/RewardRequestDeclined.v1.json` | `0644567c2201bf88` |
| Contrato | `codigo/contratos/planner/events/RewardRequested.v1.json` | `a452bb180ce8d5f9` |
| Contrato | `codigo/contratos/planner/events/StarsChanged.v1.json` | `fc2accd63338b6b7` |
| Contrato | `codigo/contratos/planner/queries/ListRewards.v1.json` | `046d9f474f04f8d3` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | status a fazer → em implementação | Escrever o módulo de tarefas e calendário da família |
