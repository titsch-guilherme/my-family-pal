---
id: VAL-RF-IDF-TESTE-001
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario]
afeta: []
rf: RF-IDF-TESTE-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-13
---

# Validação — RF-IDF-TESTE-001 Criar conta de teste por API

Requisito: [RF-IDF-TESTE-001](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario/README.md#rf-idf-teste-001--criar-conta-de-teste-por-api) · capacidade `login-de-teste` · matriz: [RF-IDF-TESTE-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-TESTE-001` | `d40e3c12c08ced51` | E1 |
| Cenário | `Conta criada pelo pré-voo` | `63a184169953c579` | E1 |
| Cenário | `Conta nasce vazia` | `841f0aee2f0bc055` | E1 |
| Cenário | `Chave ausente ou errada` | `7169adba2bf99e04` | E1 |
| Cenário | `Quem chama não escolhe o e-mail` | `aab9cbcb45c47b7f` | E1 |
| Cenário | `Senha fraca` | `5549666909aaf8ec` | E1 |
| Cenário | `Teto de contas de teste` | `044cb7e763d2f951` | E1 |
| RN | `RN-IDF-TESTE-001` | `a50aa9f5dd89ae85` | E1 |
| RN | `RN-IDF-TESTE-002` | `250ee663c059dc6f` | E1 |
| RN | `RN-IDF-TESTE-003` | `2af804d667c99f5f` | E1 |
| RN | `RN-IDF-TESTE-004` | `52fb3be5dca0f07f` | E1 |
| RN | `RN-IDF-TESTE-008` | `b13fd2106374c44d` | E1 |
| Contrato | `codigo/contratos/family/commands/CreateTestAccount.v1.json` | `0a036a0db8448662` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-TESTE-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Conta criada pelo pré-voo | id-fam | unidade + HTTP (handlers, diretório de contas em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-001.test.ts` | Local (Vitest) | E1 | passou |
| C01 Conta criada pelo pré-voo | id-fam | unitário (casos de uso, com o diretório, o toggle e a exclusão trocados por dublês) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-unit.test.ts` | Local (Vitest) | E2 | passou |
| C01 Conta criada pelo pré-voo | infra | síntese do CDK (dev e prod) | `codigo/infra/test/test-accounts.test.ts` | Local (Vitest) | E1 | passou |
| C02 Conta nasce vazia | id-fam | unidade + HTTP (handlers, diretório de contas em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-001.test.ts` | Local (Vitest) | E1 | passou |
| C02 Conta nasce vazia | id-fam | unitário (casos de uso, com o diretório, o toggle e a exclusão trocados por dublês) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-unit.test.ts` | Local (Vitest) | E2 | passou |
| C02 Conta nasce vazia | dev | — | N/A — só se prova ponta a ponta contra dev; entra na jornada E2E do módulo depois da publicação (ADR-0066, seção Transição) | — | — | pendente |
| C03 Chave ausente ou errada | id-fam | unidade + HTTP (handlers, diretório de contas em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-001.test.ts` | Local (Vitest) | E1 | passou |
| C04 Quem chama não escolhe o e-mail | id-fam | unidade + HTTP (handlers, diretório de contas em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-001.test.ts` | Local (Vitest) | E1 | passou |
| C05 Senha fraca | id-fam | unidade + HTTP (handlers, diretório de contas em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-001.test.ts` | Local (Vitest) | E1 | passou |
| C05 Senha fraca | id-fam | unitário (casos de uso, com o diretório, o toggle e a exclusão trocados por dublês) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-unit.test.ts` | Local (Vitest) | E2 | passou |
| C06 Teto de contas de teste | id-fam | unidade + HTTP (handlers, diretório de contas em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-001.test.ts` | Local (Vitest) | E1 | passou |
| C06 Teto de contas de teste | id-fam | unitário (casos de uso, com o diretório, o toggle e a exclusão trocados por dublês) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-unit.test.ts` | Local (Vitest) | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-13 | `f13a3464` | Local macOS: Vitest (serviço, infra, web-auth, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-n2oaao`; PR do login de teste. Sem execução em dev: o caminho só existe lá depois do merge e da publicação pela esteira |
| E2 | 2026-12-13 | `e02ef589` | Local macOS: Vitest (serviço de identidade e família, command-side: 115 testes) | passou | branch `claude/project-thread-n2oaao`; PR dos casos de teste do login de teste, só serviço |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-13 | validação inicial | C01, C02, C03, C04, C05, C06 | — | E1 |
| V2 | 2026-12-13 | Contrato `codigo/contratos/family/commands/CreateTestAccount.v1.json` novo | C01, C02, C03, C04, C05, C06 | — | E1 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

- O RF está `proposto` (rodada de revisão do módulo 01 aberta); a implementação veio antes da aprovação por pedido do responsável (2026-12-13).
- A prova ponta a ponta contra dev (login real no Cognito com senha, AppConfig, Remote Config) fica para as jornadas E2E, depois da publicação em dev.
