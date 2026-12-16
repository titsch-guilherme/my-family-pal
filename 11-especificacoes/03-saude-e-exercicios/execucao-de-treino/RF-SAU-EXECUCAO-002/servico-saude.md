---
id: ESP-RF-SAU-EXECUCAO-002-servico-saude
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-SAU-EXECUCAO-002
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: 9ffe5f3daae99dda
atualizado: 2026-12-16
---

# RF-SAU-EXECUCAO-002 · servico-saude — Registrar série

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-EXECUCAO-002](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-002--registrar-série) · capacidade `execucao-de-treino` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro, quero confirmar cada série com a carga e as repetições que fiz, para registrar o treino real com poucos toques.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ⛔ | aprovado e alterado depois |
| Auditoria de prontidão do RF | ⛔ | Requisito aprovado: aprovado em 2026-12-09-r02 e alterado depois: aprovação invalidada; `reabrir --propagar` volta o status (doc: `aprovado`).; Casos de teste com camada: aprovado em 2026-12-13-r16 e alterado depois: aprovação invalidada; `reabrir --propagar` volta o status (Unitário 8, Mockado 11, Screenshot 3, E2E 10); Telas aprovadas: ExecucaoTreino (alterada depois da aprovação); Componentes aprovados: StepProgress (alterado depois da aprovação), SetRow (alterado depois da aprovação), RestTimer (alterado depois da aprovação) |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-saude health` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-saude/` (gerado); rota base `/api/health`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-saude](../../../../04-componentes/servicos-cqrs/servico-saude/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-LogWorkoutSet` | trata no `command-side` (handler + agregado + outbox) | [LogWorkoutSet.v1.json](../../../../codigo/contratos/health/commands/LogWorkoutSet.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-EXECUCAO-003` | **Série registrada:** as colunas seguem o tipo de registro do exercício (`RN-SAU-EXERCICIO-002`). Valores sugeridos, nesta ordem: o alvo da série no treino; se não houver alvo de carga, a carga da mesma série na última sessão concluída do exercício; senão, **a carga da série anterior já registrada nesta sessão** (DEC-525); senão, em branco. "Registrar série" grava os valores mostrados e marca a série como feita. Série feita pode ser corrigida até salvar a sessão, **na execução e também no resumo** (FB-EXE-04), com volume e recordes recalculados; depois, pela edição da sessão (`RF-SAU-TREINO-007`). |
| `RN-SAU-EXECUCAO-004` | **Entrada de valores:** teclado numérico e botões de passo (carga: 2,5 kg ou 5 lb para barra e máquina, 1 kg ou 2 lb para halteres; repetições: 1); unidade da configuração do app, armazenamento em SI (PQ-147), com **duas casas decimais** na carga: o valor digitado é o valor guardado e mostrado, sem arredondar (DEC-525, FB-EXE-10). "Adicionar série" copia a última série e só leva o foco para o campo de carga se a nova for a série atual (FB-EXE-07). "Remover série", ao lado, tira a última série ainda não feita, sem confirmação e com "Desfazer"; sem série por fazer, o botão não aparece (FB-EXE-08). **Envio pelo teclado:** a tecla de envio do teclado (Enter, "Ir", "Concluído") em qualquer campo da série atual registra a série, como o botão "Registrar série" e o toque no check da linha; **fechar o teclado** com o campo da série atual em foco e os campos preenchidos faz o mesmo (DEC-528, FB-EXE-06); com campo vazio, só fecha. Numa série já feita, fechar o teclado grava a correção e não começa outro descanso. Todas as formas gravam os valores mostrados (regra do [Field](../../../../../05-design/design-system/componentes/3-aprovado/Field/README.md#envio-pelo-teclado); decidido em 2026-12-09, revisão r01 do módulo). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-USAB-010](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md), [RNF-DISP-007](../../../../02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Valores sugeridos | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-002.test.ts` |
| C02 Registrar com um toque | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-002.test.ts` |
| C03 Ajustar antes de registrar | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-002.test.ts` |
| C04 Registrar pela tecla de envio do teclado | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-002.test.ts` |
| C05 Registrar pelo check da linha | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-002.test.ts` |
| C06 Peso corporal | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-002.test.ts` |
| C07 Corrigir série já registrada | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-002.test.ts` |
| C08 Registrar ao fechar o teclado | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-002.test.ts` |
| C09 Fechar o teclado com campo vazio | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-002.test.ts` |
| C10 Carga da série anterior | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-002.test.ts` |
| C11 Carga com duas casas decimais | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-002.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-EXECUCAO-002] <título do cenário>`, para `grep -r RF-SAU-EXECUCAO-002 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-EXECUCAO-002.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/execucao-de-treino/RF-SAU-EXECUCAO-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-EXECUCAO-002 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` e `indice 03-saude-e-exercicios --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-EXECUCAO-002` | `9c1e1d2447131193` |
| Cenário | `Ajustar antes de registrar` | `a9316ee0dd76bb5f` |
| Cenário | `Carga com duas casas decimais` | `8dfebf89d3a7a98b` |
| Cenário | `Carga da série anterior` | `3da4c765606b5f30` |
| Cenário | `Corrigir série já registrada` | `bb20b93a9a925e69` |
| Cenário | `Fechar o teclado com campo vazio` | `20fa708927761f63` |
| Cenário | `Peso corporal` | `1e7a27a2650c1b36` |
| Cenário | `Registrar ao fechar o teclado` | `f642159246a90d5b` |
| Cenário | `Registrar com um toque` | `b3dd4b6fba07f934` |
| Cenário | `Registrar pela tecla de envio do teclado` | `01115bf4150e86b6` |
| Cenário | `Registrar pelo check da linha` | `5e07f2dd2d71514f` |
| Cenário | `Valores sugeridos` | `2b687e52fc98e342` |
| RN | `RN-SAU-EXECUCAO-003` | `364cfee62a382190` |
| RN | `RN-SAU-EXECUCAO-004` | `b89abd24b3b96d2f` |
| Contrato | `codigo/contratos/health/commands/LogWorkoutSet.v1.json` | `f1697900965aa96c` |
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
| 2026-12-16 | base alterada; status implementada → a atualizar | Cenário `Carga com duas casas decimais` (novo); Cenário `Carga da série anterior` (novo); Cenário `Fechar o teclado com campo vazio` (novo); Cenário `Registrar ao fechar o teclado` (novo); RN `RN-SAU-EXECUCAO-003` (a882f569→364cfee6); RN `RN-SAU-EXECUCAO-004` (c6bb6827→b89abd24) |
