---
id: VAL-RF-ONB-MODULOS-004
status: rascunho
deriva_de: [01-requisitos-funcionais/09-onboarding/capacidades/apresentacao-dos-modulos/historias-de-usuario]
afeta: [web-app]
rf: RF-ONB-MODULOS-004
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-ONB-MODULOS-004 Ver a animação de cada módulo

Requisito: [RF-ONB-MODULOS-004](../../../../01-requisitos-funcionais/09-onboarding/capacidades/apresentacao-dos-modulos/historias-de-usuario/README.md#rf-onb-modulos-004--ver-a-animação-de-cada-módulo) · capacidade `apresentacao-dos-modulos` · matriz: [RF-ONB-MODULOS-004](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ONB-MODULOS-004` | `9eb5bae73c22a1ba` | — |
| Cenário | `Uma cena por módulo` | `d447eef02b63b168` | — |
| Cenário | `Movimento reduzido` | `da1ea33fd604ea9f` | — |
| Cenário | `Trocar de página no meio da animação` | `ce6aab1088c3e112` | — |
| Cenário | `Tema e idioma` | `f52110f649dc6220` | — |
| RN | `RN-ONB-MODULOS-007` | `6616c910f5e2c09f` | — |
| Tela | `onboarding/ApresentacaoModulos` | `9ed617d682a0c6f2` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ModuleScene` | `f871ffe24ff578ee` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ONB-MODULOS-004` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Uma cena por módulo | web | mockado (Testing Library) | `codigo/apps/web-app/modules/onboarding/tests/apresentacao.test.tsx` | Local (Vitest) | E3 | passou |
| C01 Uma cena por módulo | web | screenshot (Chromium, captura `apresentacao-familia` do roteiro) | `06-qualidade/auditorias-de-desenvolvimento/09-onboarding/roteiro-de-captura.json` | Local (Chromium) | E3 | passou |
| C02 Movimento reduzido | web | mockado (Testing Library) | `codigo/apps/web-app/modules/onboarding/tests/apresentacao.test.tsx` | Local (Vitest) | E3 | passou |
| C02 Movimento reduzido | web | screenshot (Chromium, captura `apresentacao-movimento-reduzido` do roteiro) | `06-qualidade/auditorias-de-desenvolvimento/09-onboarding/roteiro-de-captura.json` | Local (Chromium) | E3 | passou |
| C03 Trocar de página no meio da animação | web | mockado (Testing Library) | `codigo/apps/web-app/modules/onboarding/tests/apresentacao.test.tsx` | Local (Vitest) | E3 | passou |
| C04 Tema e idioma | web | screenshot (Chromium, captura `apresentacao-familia` do roteiro) | `06-qualidade/auditorias-de-desenvolvimento/09-onboarding/roteiro-de-captura.json` | Local (Chromium) | E3 | passou |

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
