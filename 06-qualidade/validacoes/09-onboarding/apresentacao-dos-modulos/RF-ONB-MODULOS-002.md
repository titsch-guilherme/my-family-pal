---
id: VAL-RF-ONB-MODULOS-002
status: rascunho
deriva_de: [01-requisitos-funcionais/09-onboarding/capacidades/apresentacao-dos-modulos/historias-de-usuario]
afeta: [web-app]
rf: RF-ONB-MODULOS-002
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-25
---

# Validação — RF-ONB-MODULOS-002 Avançar e voltar entre as páginas

Requisito: [RF-ONB-MODULOS-002](../../../../01-requisitos-funcionais/09-onboarding/capacidades/apresentacao-dos-modulos/historias-de-usuario/README.md#rf-onb-modulos-002--avançar-e-voltar-entre-as-páginas) · capacidade `apresentacao-dos-modulos` · matriz: [RF-ONB-MODULOS-002](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ONB-MODULOS-002` | `51404ea7b2dbd125` | — |
| Cenário | `Avançar` | `548bfadbfc667689` | — |
| Cenário | `Voltar` | `ac3b68e3f529fc8e` | — |
| Cenário | `Voltar na primeira página` | `5abd1f6bcab3d439` | — |
| Cenário | `Terminar` | `3a234d00c1795a73` | — |
| Cenário | `Nada avança sozinho` | `33cd9ed493ab9235` | — |
| RN | `RN-ONB-MODULOS-005` | `c5c595a24a348116` | — |
| Tela | `onboarding/ApresentacaoModulos` | `9ed617d682a0c6f2` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ModuleScene` | `f871ffe24ff578ee` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ONB-MODULOS-002` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Avançar | web | mockado (Testing Library) | `codigo/apps/web-app/modules/onboarding/tests/apresentacao.test.tsx` | Local (Vitest) | E5 | passou |
| C01 Avançar | web | screenshot (Chromium, captura `apresentacao-familia` do roteiro) | `06-qualidade/auditorias-de-desenvolvimento/09-onboarding/roteiro-de-captura.json` | Local (Chromium) | E5 | passou |
| C01 Avançar | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/09-onboarding/01-apresentacao-dos-modulos.spec.mjs` | dev | E4 | passou |
| C02 Voltar | web | mockado (Testing Library) | `codigo/apps/web-app/modules/onboarding/tests/apresentacao.test.tsx` | Local (Vitest) | E5 | passou |
| C02 Voltar | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/09-onboarding/01-apresentacao-dos-modulos.spec.mjs` | dev | E4 | passou |
| C03 Voltar na primeira página | web | screenshot (Chromium, captura `apresentacao-boas-vindas` do roteiro) | `06-qualidade/auditorias-de-desenvolvimento/09-onboarding/roteiro-de-captura.json` | Local (Chromium) | E5 | passou |
| C04 Terminar | web | mockado (Testing Library) | `codigo/apps/web-app/modules/onboarding/tests/apresentacao.test.tsx` | Local (Vitest) | E5 | passou |
| C04 Terminar | web | screenshot (Chromium, captura `apresentacao-assistente` do roteiro) | `06-qualidade/auditorias-de-desenvolvimento/09-onboarding/roteiro-de-captura.json` | Local (Chromium) | E5 | passou |
| C04 Terminar | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/09-onboarding/01-apresentacao-dos-modulos.spec.mjs` | dev | E4 | passou |
| C05 Nada avança sozinho | web | mockado (Testing Library) | `codigo/apps/web-app/modules/onboarding/tests/apresentacao.test.tsx` | Local (Vitest) | E5 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `9b4fbd26c` | Local (Vitest, Chromium) | passou | PR titsch-guilherme/my-family-pal#500; relatório do `gate` do PR |
| E2 | 2026-12-24 | `c092a720e` | Local (Vitest, Chromium) | passou | PR titsch-guilherme/my-family-pal#500; relatório do `gate` do PR |
| E3 | 2026-12-24 | `9f130ba04` | Local (Vitest, Chromium) | passou | PR titsch-guilherme/my-family-pal#500; relatório do `gate` do PR |
| E4 | 2026-12-24 | `15b528f42` | dev | passou | PR titsch-guilherme/my-family-pal#569; jornada web 09/01 no app publicado (`a8d977a3c`) |
| E5 | 2026-12-25 | `61663e4c1` | Local (Vitest, Chromium, nuvem) | passou | PR titsch-guilherme/my-family-pal#PRNUM; deslizar para trás volta uma página só no Chrome com toque (DIV-2017), conferido em 1280, 820 e 390 px: onboarding 21, web-onboarding 35, shell 156, ui-web 135, teclado 16 |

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
