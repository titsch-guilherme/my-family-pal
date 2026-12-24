---
id: VAL-RF-ONB-MODULOS-001
status: rascunho
deriva_de: [01-requisitos-funcionais/09-onboarding/capacidades/apresentacao-dos-modulos/historias-de-usuario]
afeta: [web-app]
rf: RF-ONB-MODULOS-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-ONB-MODULOS-001 Ver a apresentação na primeira abertura

Requisito: [RF-ONB-MODULOS-001](../../../../01-requisitos-funcionais/09-onboarding/capacidades/apresentacao-dos-modulos/historias-de-usuario/README.md#rf-onb-modulos-001--ver-a-apresentação-na-primeira-abertura) · capacidade `apresentacao-dos-modulos` · matriz: [RF-ONB-MODULOS-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ONB-MODULOS-001` | `1e2cb550dc1b48f9` | — |
| Cenário | `Primeira abertura depois de criar a família` | `353ae090ea72a632` | — |
| Cenário | `Quem entra por convite` | `20b7b2e0a121b68f` | — |
| Cenário | `Antes de entrar na conta` | `446d379d0f98a4d6` | — |
| Cenário | `Só módulos disponíveis` | `893f2a810633e935` | — |
| Cenário | `Sem conexão` | `634eafa4eb15a437` | — |
| RN | `RN-ONB-MODULOS-001` | `71b4a371de8a9772` | — |
| RN | `RN-ONB-MODULOS-003` | `4f8dd48886be1a66` | — |
| RN | `RN-ONB-MODULOS-004` | `334625b882b21ecf` | — |
| Tela | `onboarding/ApresentacaoModulos` | `9ed617d682a0c6f2` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ModuleScene` | `f871ffe24ff578ee` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ONB-MODULOS-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Primeira abertura depois de criar a família | web | unitário (Vitest) | `codigo/pacotes/web-onboarding/tests/tour.test.ts` | Local (Vitest) | E3 | passou |
| C01 Primeira abertura depois de criar a família | web | screenshot (Chromium, captura `apresentacao-boas-vindas` do roteiro) | `06-qualidade/auditorias-de-desenvolvimento/09-onboarding/roteiro-de-captura.json` | Local (Chromium) | E3 | passou |
| C01 Primeira abertura depois de criar a família | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/09-onboarding/01-apresentacao-dos-modulos.spec.mjs` | dev | E4 | passou |
| C02 Quem entra por convite | web | mockado (Testing Library) | `codigo/apps/web-app/shell/tests/apresentacao-dos-modulos.test.tsx` | Local (Vitest) | E3 | passou |
| C02 Quem entra por convite | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/09-onboarding/01-apresentacao-dos-modulos.spec.mjs` | dev | E4 | passou |
| C03 Antes de entrar na conta | web | mockado (Testing Library) | `codigo/apps/web-app/shell/tests/apresentacao-dos-modulos.test.tsx` | Local (Vitest) | E3 | passou |
| C03 Antes de entrar na conta | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/09-onboarding/01-apresentacao-dos-modulos.spec.mjs` | dev | E4 | passou |
| C04 Só módulos disponíveis | web | unitário (Vitest) | `codigo/pacotes/web-onboarding/tests/tour.test.ts` | Local (Vitest) | E3 | passou |
| C05 Sem conexão | web | mockado (Testing Library) | `codigo/apps/web-app/modules/onboarding/tests/apresentacao.test.tsx` | Local (Vitest) | E3 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `9b4fbd26c` | Local (Vitest, Chromium) | passou | PR titsch-guilherme/my-family-pal#500; relatório do `gate` do PR |
| E2 | 2026-12-24 | `c092a720e` | Local (Vitest, Chromium) | passou | PR titsch-guilherme/my-family-pal#500; relatório do `gate` do PR |
| E3 | 2026-12-24 | `9f130ba04` | Local (Vitest, Chromium) | passou | PR titsch-guilherme/my-family-pal#500; relatório do `gate` do PR |
| E4 | 2026-12-24 | `15b528f42` | dev | passou | PR titsch-guilherme/my-family-pal#569; jornada web 09/01 no app publicado (`a8d977a3c`) |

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
