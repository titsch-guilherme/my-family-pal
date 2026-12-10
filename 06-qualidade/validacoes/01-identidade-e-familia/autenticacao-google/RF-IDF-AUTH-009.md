---
id: VAL-RF-IDF-AUTH-009
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario]
afeta: [web-app]
rf: RF-IDF-AUTH-009
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-09
---

# Validação — RF-IDF-AUTH-009 Login no web-app

Requisito: [RF-IDF-AUTH-009](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario/README.md#rf-idf-auth-009--login-no-web-app) · capacidade `autenticacao-google` · matriz: [RF-IDF-AUTH-009](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-AUTH-009` | `960fc46fa2667fa2` | — |
| Cenário | `Acesso ao web-app sem sessão em qualquer ambiente` | `999eaeff718503e3` | — |
| Cenário | `Conta não convidada no ambiente dev` | `ae9f98ed01209de2` | — |
| Cenário | `Mesma regra de destino` | `162ef0250b38b3f6` | — |
| RN | `RN-IDF-AUTH-002` | `ed5e6982b5f26e31` | — |
| Contrato | `codigo/contratos/family/queries/GetMyContext.v1.json` | `d9f9324f04285dd2` | — |
| Tela | `identidade-e-familia/Login` | `72aeb84c9da191ae` | — |
| Componente | `Banner` | `ccded58ba9b878c6` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Fluxo | `identidade-e-familia/01-entrada` | `478aeb6db7a07c68` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-AUTH-009` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Acesso ao web-app sem sessão em qualquer ambiente | web | unidade + UI (jsdom) | `codigo/apps/web-app/shell/tests/app-shell.test.tsx` | Local (Vitest) | E1 | passou |
| C02 Conta não convidada no ambiente dev | web | unidade + UI (jsdom) | `codigo/apps/web-app/shell/tests/app-shell.test.tsx` | Local (Vitest) | E1 | passou |
| C03 Mesma regra de destino | web |  |  |  |  |  |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |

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
