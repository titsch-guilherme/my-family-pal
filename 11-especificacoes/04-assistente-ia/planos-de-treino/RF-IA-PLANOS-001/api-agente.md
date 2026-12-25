---
id: ESP-RF-IA-PLANOS-001-api-agente
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IA-PLANOS-001
componente: api-agente
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/planos-de-treino/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [api-agente]
base: 38fe5b6388325dba
atualizado: 2026-12-24
---

# RF-IA-PLANOS-001 · api-agente — Sugerir e montar um plano de treino

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-PLANOS-001](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/planos-de-treino/historias-de-usuario/README.md#rf-ia-planos-001--sugerir-e-montar-um-plano-de-treino) · capacidade `planos-de-treino` · visão do RF: [README](README.md) · fila: [_por-componente/api-agente.md](../../_por-componente/api-agente.md)

> Como membro adulto, quero pedir ao assistente um plano de treino a partir dos dias que tenho e do que quero treinar, para começar sem montar tudo exercício por exercício.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r02 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IA-P-13, IA-P-19 |

**Pronta.**

## 2. Onde implementar

- **Componente:** `codigo/servicos/api-agente/` (código existente); rota `/agent`.
- **Ferramentas:** uma por linha da tabela abaixo, registradas no [catálogo de ferramentas](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md). A ferramenta só chama contratos CQRS publicados, com o token do usuário do chat (invariante 4, ADR-0017).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/api-agente](../../../../03-arquitetura/02-por-componente/api-agente/README.md) · [04-componentes/api-agente](../../../../04-componentes/api-agente/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetConversation` | ferramenta consulta | [GetConversation.v1.json](../../../../codigo/contratos/agent/queries/GetConversation.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `CMD-ResolvePendingAction` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [ResolvePendingAction.v1.json](../../../../codigo/contratos/agent/commands/ResolvePendingAction.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| `CMD-CreateWorkout` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [CreateWorkout.v1.json](../../../../codigo/contratos/health/commands/CreateWorkout.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `CMD-SetWorkoutPlan` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [SetWorkoutPlan.v1.json](../../../../codigo/contratos/health/commands/SetWorkoutPlan.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Ferramentas do assistente

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação |
|---|---|---|---|---|
| `get_workout_plan`, `list_workouts` | query |  |  | nenhuma |
| `search_exercises`, `get_exercise_history` | query |  |  | nenhuma |
| `propose_workout_plan` | proposta |  |  | proposta ("Salvar plano") |
| `create_workout`, `set_workout_plan` | command |  |  | proposta |

Fonte: [uso via assistente da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/planos-de-treino/uso-via-assistente/README.md) (exemplos de pedido e limites). Avaliação: [avaliação do assistente](../../../../06-qualidade/avaliacao-do-assistente/README.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-PLANOS-001` | A proposta é montada **só a pedido** da pessoa; o assistente não oferece planos sem ser perguntado. Ela usa: o pedido (objetivo, dias, tempo por treino, equipamento), os treinos e o histórico do membro-alvo e a biblioteca de exercícios. Falta de informação vira pergunta curta, uma de cada vez. |
| `RN-IA-PLANOS-002` | A proposta segue o formato do módulo 03: modelo semanal ou por estrutura (`RN-SAU-TREINO-010`), treinos com exercícios da biblioteca, séries, alvos, descanso e supersets válidos (`RN-SAU-TREINO-003`, `-011`, `-013`, `-015`). Exercícios só da biblioteca (base ou da família); o assistente não inventa exercício. O sistema valida a proposta contra o schema dos commands e contra a biblioteca antes de mostrar; se não passa, pede outra ao modelo (até 2 vezes) e, se ainda falhar, informa que não conseguiu montar. |
| `RN-IA-PLANOS-003` | **Nada é salvo sem o toque:** a proposta é um rascunho na conversa até "Salvar plano". Salvar cria os treinos e o plano com as mesmas validações e permissões da interface (`RN-IA-LIMITES-003`), de uma vez: ou tudo é salvo, ou nada (ADR-0054). |
| `RN-IA-PLANOS-004` | **Não é recomendação de saúde:** toda proposta traz o aviso de que é sugestão e não substitui profissional de educação física ou de saúde. O assistente não sugere cargas sem histórico do exercício, não promete resultado e não trata dor ou lesão: nesses casos, orienta procurar um profissional e não monta o plano. |
| `RN-IA-PLANOS-005` | **Para quem:** o assistente monta propostas para quem o usuário do chat pode alterar (`RN-SAU-TREINO-002`): o próprio, outro adulto e dependentes de quem é responsável. Para dependente, a proposta mostra o aviso de `RN-IA-PLANOS-004` em destaque. |
| `RN-IA-PLANOS-006` | **Prazo e substituição:** uma proposta vale 30 minutos. Só uma proposta fica ativa por conversa: um ajuste gera outra e marca a anterior como substituída; outro pedido que não seja ajuste a expira. Ao salvar, o serviço confere as permissões de novo. |
| `RN-IA-PLANOS-007` | **Limites da proposta:** até 7 treinos por plano e até 12 exercícios por treino (os mesmos limites do módulo 03). O cartão mostra tudo o que será salvo; nada fica escondido. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/planos-de-treino/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-AGENTE-SEG-014](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-AGENTE-QUAL-001](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-AGENTE-QUAL-007](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-AGENTE-QUAL-008](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0053](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0053-qualidade-do-assistente-por-telemetria-e-observabilidade.md) (aprovado), [ADR-0054](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0054-propostas-do-assistente-com-salvamento-atomico.md) (aprovado), [ADR-0056](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema.md) (aprovado), [ADR-0085](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0085-e2e-do-mcp-e-do-assistente-sem-o-app.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Pedido com o que falta perguntado | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-planos-001.test.ts` |
| C02 Cartão de proposta | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-planos-001.test.ts` |
| C03 Só exercícios da biblioteca | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-planos-001.test.ts` |
| C04 Ajustar por conversa | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-planos-001.test.ts` |
| C05 Ajustar pelo botão | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-planos-001.test.ts` |
| C06 Salvar | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-planos-001.test.ts` |
| C07 Tudo ou nada | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-planos-001.test.ts` |
| C08 Descartar | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-planos-001.test.ts` |
| C09 Proposta expira | cobre se o pedido vier pelo assistente | Unitário, Mockado | `codigo/servicos/api-agente/tests/tools/rf-ia-planos-001.test.ts` |
| C10 Cargas | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-planos-001.test.ts` |
| C11 Dor ou lesão | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-planos-001.test.ts` |
| C12 Para o dependente | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-planos-001.test.ts` |
| C13 Sem permissão | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-planos-001.test.ts` |
| C14 Só a pedido | cobre se o pedido vier pelo assistente | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/api-agente/tests/tools/rf-ia-planos-001.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-PLANOS-001] <título do cenário>`, para `grep -r RF-IA-PLANOS-001 codigo/` achar todos.

- **Níveis:** unidade da ferramenta (permissão, confirmação, mapeamento para o contrato) e avaliação do assistente (conjunto em `06-qualidade/avaliacao-do-assistente`). Onde roda: CI ci-api-agente · dev (avaliação) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter <pacote da api-agente> run "/^(typecheck|test|lint)$/"` (a criar com o código) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IA-PLANOS-001.md](../../../../06-qualidade/validacoes/04-assistente-ia/planos-de-treino/RF-IA-PLANOS-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-PLANOS-001 --componentes sau,agente,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `agente`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/api-agente.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-PLANOS-001` | `0a65ab6ff3172399` |
| Cenário | `Ajustar pelo botão` | `af63c133b2dc3e39` |
| Cenário | `Ajustar por conversa` | `2b41480db914e092` |
| Cenário | `Cargas` | `55313e60016b15d1` |
| Cenário | `Cartão de proposta` | `46fd3bf946e0bffc` |
| Cenário | `Descartar` | `f9675d1061bdb53a` |
| Cenário | `Dor ou lesão` | `c3e690d0b2dadf14` |
| Cenário | `Para o dependente` | `78f6f8c7d1fc853a` |
| Cenário | `Pedido com o que falta perguntado` | `645a8bff5ceed3b5` |
| Cenário | `Proposta expira` | `c11a1255702fa1a5` |
| Cenário | `Salvar` | `caaec8d99e96b75b` |
| Cenário | `Sem permissão` | `8a8c57891db7cff4` |
| Cenário | `Só a pedido` | `f36bd9bf766d4167` |
| Cenário | `Só exercícios da biblioteca` | `ddbd7d22186cef51` |
| Cenário | `Tudo ou nada` | `3beb331e93aa94be` |
| RN | `RN-IA-PLANOS-001` | `83e880bd964ebe19` |
| RN | `RN-IA-PLANOS-002` | `b81c2a9470e0f974` |
| RN | `RN-IA-PLANOS-003` | `173401b1a30e49b5` |
| RN | `RN-IA-PLANOS-004` | `d971a7d69b388387` |
| RN | `RN-IA-PLANOS-005` | `f5d20785be806da1` |
| RN | `RN-IA-PLANOS-006` | `c7c08adea64e2ff5` |
| RN | `RN-IA-PLANOS-007` | `67ac919349b15a7b` |
| Contrato | `codigo/contratos/agent/commands/ResolvePendingAction.v1.json` | `774efa688466f33a` |
| Contrato | `codigo/contratos/agent/queries/GetConversation.v1.json` | `7a7d205e10a6f4ef` |
| Contrato | `codigo/contratos/health/commands/CreateWorkout.v1.json` | `9394534f59a8ff8b` |
| Contrato | `codigo/contratos/health/commands/SetWorkoutPlan.v1.json` | `0c20c35c5508d8c7` |
| Ferramenta | `create_workout`, `set_workout_plan` | `38a3b5d089114a1c` |
| Ferramenta | `get_workout_plan`, `list_workouts` | `6646d16e431b96df` |
| Ferramenta | `propose_workout_plan` | `08341bae2b1f9a92` |
| Ferramenta | `search_exercises`, `get_exercise_history` | `36d1b10d6d7dcbbd` |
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
| 2026-12-13 | base alterada | Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (6b54d36f→70963a04); RF `RF-IA-PLANOS-001` (c8e11834→5e726765) |
| 2026-12-13 | base alterada | RF `RF-IA-PLANOS-001` (5e726765→0a65ab6f) |
| 2026-12-13 | base alterada | Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` (a3a2fd22→defd01bc); Contrato `codigo/contratos/health/commands/SetWorkoutPlan.v1.json` (647ee9cc→ea72f65b) |
| 2026-12-14 | base alterada | Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (70963a04→6081e6d6) |
| 2026-12-14 | base alterada | Contrato `codigo/contratos/health/commands/SetWorkoutPlan.v1.json` (ea72f65b→0c20c35c) |
| 2026-12-17 | base alterada | Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` (defd01bc→041a970c) |
| 2026-12-23 | base alterada | Contrato `codigo/contratos/health/commands/CreateWorkout.v1.json` (041a970c→9394534f) |
| 2026-12-24 | status a fazer → em implementação |  |
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/agent/queries/GetConversation.v1.json` (6081e6d6→7a7d205e) |
| 2026-12-24 | status a atualizar → em implementação |  |
