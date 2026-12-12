---
id: VAL-RF-APP-NAV-009
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario]
afeta: [app-android, web-app]
rf: RF-APP-NAV-009
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-11
---

# Validação — RF-APP-NAV-009 Endereços no navegador e "voltar"

Requisito: [RF-APP-NAV-009](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal/historias-de-usuario/README.md#rf-app-nav-009--endereços-no-navegador-e-voltar) · capacidade `navegacao-principal` · matriz: [RF-APP-NAV-009](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-APP-NAV-009` | `ea6ac85d839d7261` | — |
| Cenário | `Endereço de cada destino (decidido em 2026-12-10, APP-P-04)` | `92b2232c732c3d14` | — |
| Cenário | `Recarregar mantém o lugar` | `5cd0574217571db4` | — |
| Cenário | `Voltar e avançar do navegador` | `2be9e7c4b62a1746` | — |
| Cenário | `Voltar do Android numa tela interna` | `3646a44c0b9fc65b` | — |
| Cenário | `Voltar do Android na raiz de um destino (decidido em 2026-12-10, APP-P-02)` | `1621040d9ae5e920` | — |
| RN | `RN-APP-NAV-010` | `5b7b60ad91090a35` | — |
| RN | `RN-APP-NAV-011` | `fa06009cbf31cbf8` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-APP-NAV-009` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Endereço de cada destino (decidido em 2026-12-10, APP-P-04) | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E1 | passou |
| C05 Voltar do Android na raiz de um destino (decidido em 2026-12-10, APP-P-02) | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavStateTest.kt` | Local (JVM, Gradle) | E1 | passou |
| C02 Recarregar mantém o lugar | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E2 | passou |
| C03 Voltar e avançar do navegador | web | unidade | `codigo/apps/web-app/shell/tests/navegacao-principal.test.tsx` | Local (Vitest) | E2 | passou |
| C04 Voltar do Android numa tela interna | and | unidade | `codigo/apps/app-android/core/navigation/src/test/kotlin/com/myfamilypal/core/navigation/MfpNavigationRulesTest.kt` | Local (JVM, Gradle) | E2 | passou |
| C01 Endereço de cada destino (decidido em 2026-12-10, APP-P-04) | and | — | N/A — endereços são do web-app | — | E2 | passou |
| C02 Recarregar mantém o lugar | and | — | N/A — recarregar a página é do web-app | — | E2 | passou |
| C03 Voltar e avançar do navegador | and | — | N/A — voltar e avançar do navegador são do web-app | — | E2 | passou |
| C04 Voltar do Android numa tela interna | web | — | N/A — cenário do voltar do Android | — | E2 | passou |
| C05 Voltar do Android na raiz de um destino (decidido em 2026-12-10, APP-P-02) | web | — | N/A — cenário do voltar do Android | — | E2 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-12 | `d7a7c448` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |
| E2 | 2026-12-12 | `14f79b35` | Local (Vitest) | passou | PR titsch-guilherme/my-family-pal#43; anexos em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/_local/` |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
