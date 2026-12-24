---
id: VAL-RF-ONB-NOVIDADE-001
status: rascunho
deriva_de: [01-requisitos-funcionais/09-onboarding/capacidades/novidades/historias-de-usuario]
afeta: [web-app]
rf: RF-ONB-NOVIDADE-001
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-24
---

# Validação — RF-ONB-NOVIDADE-001 Ver só o módulo que mudou

Requisito: [RF-ONB-NOVIDADE-001](../../../../01-requisitos-funcionais/09-onboarding/capacidades/novidades/historias-de-usuario/README.md#rf-onb-novidade-001--ver-só-o-módulo-que-mudou) · capacidade `novidades` · matriz: [RF-ONB-NOVIDADE-001](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ONB-NOVIDADE-001` | `065f81ea05249961` | — |
| Cenário | `Um módulo com novidade` | `7081afc2ab859ffb` | — |
| Cenário | `Dois módulos com novidade` | `b318ac0720e52996` | — |
| Cenário | `Atualização sem novidade` | `a537a0bcb2b2fbc7` | — |
| Cenário | `Novidade já vista` | `08177a17dba0ee69` | — |
| Cenário | `Quem já usava o app antes da apresentação existir` | `6cc697f2baaa03a1` | — |
| RN | `RN-ONB-NOVIDADE-001` | `9ae96976b3008ebe` | — |
| RN | `RN-ONB-NOVIDADE-002` | `2052117ec979344d` | — |
| RN | `RN-ONB-NOVIDADE-003` | `40c159233eb98998` | — |
| RN | `RN-ONB-NOVIDADE-005` | `6bc95be7286fdc2f` | — |
| Tela | `onboarding/ApresentacaoModulos` | `9ed617d682a0c6f2` | — |
| Componente | `Badge` | `ee6d5a9ea892e214` | — |
| Componente | `Button` | `14619664fcc3d575` | — |
| Componente | `IconButton` | `9f61e15a74322502` | — |
| Componente | `ModuleScene` | `f871ffe24ff578ee` | — |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | — |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ONB-NOVIDADE-001` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Um módulo com novidade | web | unitário (Vitest) | `codigo/pacotes/web-onboarding/tests/tour.test.ts` | Local (Vitest) | E3 | passou |
| C01 Um módulo com novidade | web | mockado (Testing Library) | `codigo/apps/web-app/modules/onboarding/tests/apresentacao.test.tsx` | Local (Vitest) | E3 | passou |
| C01 Um módulo com novidade | web | screenshot (Chromium, captura `apresentacao-novidade` do roteiro) | `06-qualidade/auditorias-de-desenvolvimento/09-onboarding/roteiro-de-captura.json` | Local (Chromium) | E3 | passou |
| C02 Dois módulos com novidade | web | unitário (Vitest) | `codigo/pacotes/web-onboarding/tests/tour.test.ts` | Local (Vitest) | E3 | passou |
| C02 Dois módulos com novidade | web | screenshot (Chromium, captura `apresentacao-novidades` do roteiro) | `06-qualidade/auditorias-de-desenvolvimento/09-onboarding/roteiro-de-captura.json` | Local (Chromium) | E3 | passou |
| C03 Atualização sem novidade | web | unitário (Vitest) | `codigo/pacotes/web-onboarding/tests/tour.test.ts` | Local (Vitest) | E3 | passou |
| C03 Atualização sem novidade | web | E2E caixa preta (Playwright, contra dev) | `codigo/e2e-web/journeys/09-onboarding/01-apresentacao-dos-modulos.spec.mjs` | dev | E4 | passou |
| C04 Novidade já vista | web | unitário (Vitest) | `codigo/pacotes/web-onboarding/tests/tour.test.ts` | Local (Vitest) | E3 | passou |
| C05 Quem já usava o app antes da apresentação existir | web | unitário (Vitest) | `codigo/pacotes/web-onboarding/tests/tour.test.ts` | Local (Vitest) | E3 | passou |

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
