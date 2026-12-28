---
id: ESP-RF-SAU-EXECUCAO-003-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-EXECUCAO-003
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: e7b2577c2de02358
atualizado: 2026-12-28
---

# RF-SAU-EXECUCAO-003 · servico-saude — Ajustar séries durante a sessão

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-EXECUCAO-003](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-003--ajustar-séries-durante-a-sessão) · capacidade `execucao-de-treino` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro, quero acrescentar ou tirar séries na hora, para acompanhar como me sinto no dia.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-16-r23 (2026-12-16) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-saude health` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-saude/` (gerado); rota base `/api/health`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-saude](../../../../04-componentes/servicos-cqrs/servico-saude/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-LogWorkoutSet` | trata no `command-side` (handler + agregado + outbox) | [LogWorkoutSet.v1.json](../../../../codigo/contratos/health/commands/LogWorkoutSet.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |
| `CMD-UpdateWorkoutSessionDraft` | trata no `command-side` (handler + agregado + outbox) | [UpdateWorkoutSessionDraft.v1.json](../../../../codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-EXECUCAO-004` | **Entrada de valores:** teclado numérico e botões de passo (carga: 2,5 kg ou 5 lb para barra e máquina, 1 kg ou 2 lb para halteres; repetições: 1); unidade da configuração do app, armazenamento em SI (PQ-147), com **duas casas decimais** na carga: o valor digitado é o valor guardado e mostrado, sem arredondar (DEC-525, FB-EXE-10). "Adicionar série" copia a última série e só leva o foco para o campo de carga se a nova for a série atual (FB-EXE-07). "Remover série", ao lado, tira a última série ainda não feita, sem confirmação e com "Desfazer"; sem série por fazer, o botão não aparece (FB-EXE-08). **Envio pelo teclado:** a tecla de envio do teclado (Enter, "Ir", "Concluído") em qualquer campo da série atual registra a série, como o botão "Registrar série" e o toque no check da linha; **fechar o teclado** com o campo da série atual em foco e os campos preenchidos faz o mesmo (DEC-528, FB-EXE-06); com campo vazio, só fecha. Numa série já feita, fechar o teclado grava a correção e não começa outro descanso. Todas as formas gravam os valores mostrados (regra do [Field](../../../../../05-design/design-system/componentes/3-aprovado/Field/README.md#envio-pelo-teclado); decidido em 2026-12-09, revisão r01 do módulo). |
| `RN-SAU-EXECUCAO-006` | **Mudanças na hora** (trocar, adicionar, pular, reordenar exercício; adicionar ou remover série; mudar o descanso; criar ou desfazer superset) valem **na hora e só para a sessão**. Ao salvar, duas opções desmarcadas por padrão: "Atualizar o treino com essas mudanças" e "Usar as cargas de hoje como alvo". As duas só aparecem quando há o que levar **e** ninguém editou o treino depois que a sessão começou, para não desfazer a edição de outra pessoa (SAU-P-39); mudança de superset e de descanso entra na lista do que muda. Em treino livre, a opção é "Salvar como treino novo". **Trocar com séries já feitas** não apaga nem passa séries ao exercício novo, porque o histórico, a carga e os recordes são de cada exercício: o antigo fica na sessão só com as séries feitas, conta como feito, e o novo entra logo depois com as que faltam, com o valor da última sessão ou o padrão (12 repetições ou 60 s). Ao atualizar o treino, o novo toma o lugar do antigo, com o número de séries que o treino tinha. Sem série feita, o novo só toma o lugar do antigo (SAU-P-37). Se todas as séries estavam feitas, o novo entra com 1. Trocar de volta para o antigo, sem série feita no novo, junta os dois de novo. O antigo que ficou não aceita adicionar série, pular nem trocar, e sai do superset: não conta no limite de 4 nem na soma do descanso (`RN-SAU-TREINO-013`). **Pular vale só para o dia:** ao atualizar o treino, o exercício pulado continua nele (DEC-566). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-USAB-010](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Acrescentar série | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-003.test.ts` |
| C02 Remover série | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-003.test.ts` |
| C03 O treino não muda sozinho | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-003.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-EXECUCAO-003] <título do cenário>`, para `grep -r RF-SAU-EXECUCAO-003 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-EXECUCAO-003.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/execucao-de-treino/RF-SAU-EXECUCAO-003.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-EXECUCAO-003 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-EXECUCAO-003` | `960315523eac452c` |
| Cenário | `Acrescentar série` | `c787bc0e168a2897` |
| Cenário | `O treino não muda sozinho` | `a79166b7e0b7b350` |
| Cenário | `Remover série` | `da8c9b0f2cf1b73b` |
| RN | `RN-SAU-EXECUCAO-004` | `b89abd24b3b96d2f` |
| RN | `RN-SAU-EXECUCAO-006` | `7ad015706cd0ac3e` |
| Contrato | `codigo/contratos/health/commands/LogWorkoutSet.v1.json` | `5af23863735792b7` |
| Contrato | `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` | `7c1d716116f52b02` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` (ca331648→f1697900) |
| 2026-12-12 | status a fazer → implementada |  |
| 2026-12-17 | base alterada; status implementada → a atualizar | Cenário `Acrescentar série` (75de4a33→c787bc0e); Cenário `Remover série` (c39138a6→da8c9b0f); RN `RN-SAU-EXECUCAO-004` (c6bb6827→b89abd24); RN `RN-SAU-EXECUCAO-006` (2e982da6→7d9bb3ea) |
| 2026-12-17 | base alterada | Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` (f1697900→5de7f3d7); Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` (9cb2d868→fb45a089) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/health/commands/LogWorkoutSet.v1.json` (5de7f3d7→5af23863); Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` (fb45a089→dd2b310f) |
| 2026-12-28 | base alterada | Contrato `codigo/contratos/health/commands/UpdateWorkoutSessionDraft.v1.json` (dd2b310f→7c1d7161); RN `RN-SAU-EXECUCAO-006` (7d9bb3ea→7ad01570) |
| 2026-12-28 | status a atualizar → implementada |  |
