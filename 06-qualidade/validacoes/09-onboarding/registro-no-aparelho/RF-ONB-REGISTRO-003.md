---
id: VAL-RF-ONB-REGISTRO-003
status: rascunho
deriva_de: [01-requisitos-funcionais/09-onboarding/capacidades/registro-no-aparelho/historias-de-usuario]
afeta: [web-app]
rf: RF-ONB-REGISTRO-003
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-ONB-REGISTRO-003 Continuar de onde parou

Requisito: [RF-ONB-REGISTRO-003](../../../../01-requisitos-funcionais/09-onboarding/capacidades/registro-no-aparelho/historias-de-usuario/README.md#rf-onb-registro-003--continuar-de-onde-parou) · capacidade `registro-no-aparelho` · matriz: [RF-ONB-REGISTRO-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ONB-REGISTRO-003` | `9d41ea071703b092` | — |
| Cenário | `Fechar no meio` | `4f3be4ff252f27f6` | — |
| Cenário | `Fechar nas boas-vindas` | `b401eb224e84e861` | — |
| Cenário | `Girar ou desdobrar` | `b946cc62f01a7bd7` | — |
| RN | `RN-ONB-REGISTRO-002` | `b7d48be6fbb58875` | — |
| RN | `RN-ONB-REGISTRO-006` | `b9e4a5e35dadefc2` | — |
| Tela | `onboarding/ApresentacaoModulos` | `9ed617d682a0c6f2` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ModuleScene` | `f871ffe24ff578ee` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ONB-REGISTRO-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Fechar no meio | web | unitário (Vitest) | `codigo/pacotes/web-onboarding/tests/tour.test.ts` | Local (Vitest) | E3 | passou |
| C01 Fechar no meio | web | mockado (Testing Library) | `codigo/apps/web-app/modules/onboarding/tests/apresentacao.test.tsx` | Local (Vitest) | E3 | passou |
| C02 Fechar nas boas-vindas | web | unitário (Vitest) | `codigo/pacotes/web-onboarding/tests/tour.test.ts` | Local (Vitest) | E3 | passou |
| C03 Girar ou desdobrar | web | — | N/A — o caso é só dos apps, como na tabela de casos do RF | — | — | — |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `9b4fbd26c` | Local (Vitest, Chromium) | passou | PR titsch-guilherme/my-family-pal#500; relatório do `gate` do PR |
| E2 | 2026-12-24 | `c092a720e` | Local (Vitest, Chromium) | passou | PR titsch-guilherme/my-family-pal#500; relatório do `gate` do PR |
| E3 | 2026-12-24 | `9f130ba04` | Local (Vitest, Chromium) | passou | PR titsch-guilherme/my-family-pal#500; relatório do `gate` do PR |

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
