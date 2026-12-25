---
id: VAL-RF-IDF-AUTH-012
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario]
afeta: [app-android, app-ios, web-app]
rf: RF-IDF-AUTH-012
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-IDF-AUTH-012 Conta bloqueada

Requisito: [RF-IDF-AUTH-012](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario/README.md#rf-idf-auth-012--conta-bloqueada) · capacidade `autenticacao-google` · matriz: [RF-IDF-AUTH-012](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-AUTH-012` | `933b69aa5de526a0` | — |
| Cenário | `Bloqueio durante o uso` | `15d0c6d95a66ff14` | — |
| Cenário | `Entrar com a conta bloqueada` | `16f6d43e2a09a891` | — |
| Cenário | `Família bloqueada` | `fdbbe43fc4b92c16` | — |
| Cenário | `Falar com o suporte` | `f60cb083decf47e1` | — |
| Cenário | `Voltar para o login` | `79c2100dfc292248` | — |
| Cenário | `Depois do desbloqueio` | `6c7ba38225d46593` | — |
| Cenário | `Outras recusas não mostram esta tela` | `38e1af2582093d55` | — |
| RN | `RN-IDF-AUTH-013` | `43280ec51b8c9ba9` | — |
| RN | `RN-IDF-AUTH-014` | `acdfd8049b3d3ac3` | — |
| RN | `RN-IDF-AUTH-015` | `c96cb75998196539` | — |
| Tela | `identidade-e-familia/ContaBloqueada` | `f1270212df8a6728` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `EmptyState` | `e81b481a75b072a7` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `Snackbar` | `4043294fb5739ed8` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-AUTH-012` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Bloqueio durante o uso | web | unitário (Vitest, adaptador do Cognito) | `codigo/pacotes/web-auth/tests/rf-idf-auth-012.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C01 Bloqueio durante o uso | web | mockado (Vitest e Testing Library, app inteiro com serviço simulado) | `codigo/apps/web-app/shell/tests/rf-idf-auth-012.test.tsx` | Local (Vitest, Linux) | E1 | passou |
| C01 Bloqueio durante o uso | web | screenshot (Playwright, `capturar-web.cjs`, comparado com o protótipo) | `codigo/apps/web-app/shell/tests/rf-idf-auth-012.test.tsx` | Local (perfil memória) | E1 | passou |
| C02 Entrar com a conta bloqueada | web | unitário (Vitest, adaptador do Cognito) | `codigo/pacotes/web-auth/tests/rf-idf-auth-012.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C02 Entrar com a conta bloqueada | web | mockado (Vitest e Testing Library, app inteiro com serviço simulado) | `codigo/apps/web-app/shell/tests/rf-idf-auth-012.test.tsx` | Local (Vitest, Linux) | E1 | passou |
| C03 Família bloqueada | web | unitário (Vitest, shell com serviço simulado) | `codigo/apps/web-app/shell/tests/rf-idf-auth-012.test.tsx` | Local (Vitest, Linux) | E1 | passou |
| C04 Falar com o suporte | web | mockado (Vitest e Testing Library, app inteiro com serviço simulado) | `codigo/apps/web-app/shell/tests/rf-idf-auth-012.test.tsx` | Local (Vitest, Linux) | E1 | passou |
| C04 Falar com o suporte | web | screenshot (Playwright, `capturar-web.cjs`, comparado com o protótipo) | `codigo/apps/web-app/shell/tests/rf-idf-auth-012.test.tsx` | Local (perfil memória) | E1 | passou |
| C05 Voltar para o login | web | mockado (Vitest e Testing Library, app inteiro com serviço simulado) | `codigo/apps/web-app/shell/tests/rf-idf-auth-012.test.tsx` | Local (Vitest, Linux) | E1 | passou |
| C06 Depois do desbloqueio | web | unitário (Vitest, adaptador do Cognito) | `codigo/pacotes/web-auth/tests/rf-idf-auth-012.test.ts` | Local (Vitest, Linux) | E1 | passou |
| C07 Outras recusas não mostram esta tela | web | unitário (Vitest, shell com serviço simulado) | `codigo/apps/web-app/shell/tests/rf-idf-auth-012.test.tsx` | Local (Vitest, Linux) | E1 | passou |
| C01 Bloqueio durante o uso | and |  |  |  |  |  |
| C01 Bloqueio durante o uso | ios |  |  |  |  |  |
| C02 Entrar com a conta bloqueada | and |  |  |  |  |  |
| C02 Entrar com a conta bloqueada | ios |  |  |  |  |  |
| C03 Família bloqueada | and |  |  |  |  |  |
| C03 Família bloqueada | ios |  |  |  |  |  |
| C04 Falar com o suporte | and |  |  |  |  |  |
| C04 Falar com o suporte | ios |  |  |  |  |  |
| C05 Voltar para o login | and |  |  |  |  |  |
| C05 Voltar para o login | ios |  |  |  |  |  |
| C06 Depois do desbloqueio | and |  |  |  |  |  |
| C06 Depois do desbloqueio | ios |  |  |  |  |  |
| C07 Outras recusas não mostram esta tela | and |  |  |  |  |  |
| C07 Outras recusas não mostram esta tela | ios |  |  |  |  |  |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `7567bf194c` | Local (Linux, nuvem): Vitest (shell 156, web-auth 27, serviço identidade query-side 135) e seis capturas do web a 100% do protótipo | passou | PR titsch-guilherme/my-family-pal#619 |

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

- Android e iPhone vêm depois, no Mac.
- Para mostrar a tela em dev, o serviço precisa recusar a conta bloqueada, o que chega com o PR 566. Até lá, a prova é com o serviço simulado.
- O token handler do serviço de identidade distingue a recusa: `servico-identidade-familia/query-side/tests/rf-idf-auth-012.test.ts`.
