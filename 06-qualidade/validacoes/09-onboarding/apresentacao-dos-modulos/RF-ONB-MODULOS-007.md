---
id: VAL-RF-ONB-MODULOS-007
status: rascunho
deriva_de: [01-requisitos-funcionais/09-onboarding/capacidades/apresentacao-dos-modulos/historias-de-usuario]
afeta: [web-app]
rf: RF-ONB-MODULOS-007
status_teste: em andamento   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2027-01-02
---

# Validação — RF-ONB-MODULOS-007 Não interromper o que a pessoa foi fazer

Requisito: [RF-ONB-MODULOS-007](../../../../01-requisitos-funcionais/09-onboarding/capacidades/apresentacao-dos-modulos/historias-de-usuario/README.md#rf-onb-modulos-007--não-interromper-o-que-a-pessoa-foi-fazer) · capacidade `apresentacao-dos-modulos` · matriz: [RF-ONB-MODULOS-007](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-ONB-MODULOS-007` | `a19bfcb4dc857475` | E4 |
| Cenário | `Aberto por um link` | `e8d96b840c97ab5a` | E4 |
| Cenário | `Treino em andamento` | `95b7681fc6a2c8c2` | E4 |
| Cenário | `Uma vez por abertura` | `027e641558169a81` | E4 |
| RN | `RN-ONB-MODULOS-002` | `aa2fd713d213759f` | E4 |
| Tela | `onboarding/ApresentacaoModulos` | `cdb5e776290c6575` | E4 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E4 |
| Componente | `Button` | `14619664fcc3d575` | E4 |
| Componente | `IconButton` | `9f61e15a74322502` | E4 |
| Componente | `ModuleScene` | `77aaa83ea60dc251` | E4 |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` | E4 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-ONB-MODULOS-007` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Aberto por um link | web | mockado (Testing Library) | `codigo/apps/web-app/shell/tests/apresentacao-dos-modulos.test.tsx` | Local (Vitest) | E5 | passou |
| C02 Treino em andamento | web | mockado (Testing Library) | `codigo/apps/web-app/shell/tests/apresentacao-dos-modulos.test.tsx` | Local (Vitest) | E5 | passou |
| C02 Treino em andamento | web | mockado (Testing Library) | `codigo/apps/web-app/modules/home/tests/treino-em-andamento.test.tsx` | Local (Vitest) | E5 | passou |
| C03 Uma vez por abertura | web | unitário (Vitest) | `codigo/pacotes/web-onboarding/tests/opening.test.ts` | Local (Vitest) | E4 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-24 | `9b4fbd26c` | Local (Vitest, Chromium) | passou | PR titsch-guilherme/my-family-pal#500; relatório do `gate` do PR |
| E2 | 2026-12-24 | `c092a720e` | Local (Vitest, Chromium) | passou | PR titsch-guilherme/my-family-pal#500; relatório do `gate` do PR |
| E3 | 2026-12-24 | `9f130ba04` | Local (Vitest, Chromium) | passou | PR titsch-guilherme/my-family-pal#500; relatório do `gate` do PR |
| E4 | 2027-01-02 | `1c72cb7102` | Local (Vitest, Chromium) | passou | PR titsch-guilherme/my-family-pal#1329 (DIV-2962); relatório do `gate` do PR |
| E5 | 2027-01-02 | `f42d98ddf3` | Local (Vitest, Chromium) | passou | PR titsch-guilherme/my-family-pal#1329 (DIV-2962); relatório do `gate` do PR |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2027-01-02 | validação inicial | C01, C02, C03 | — | E4 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

- DIV-2962: até 2027-01-02 a apresentação abria por cima do treino em andamento, quando ele não era o do plano marcado para hoje: o resumo do Início só conhece esse. O Início passou a perguntar à Saúde pela sessão aberta antes de responder à apresentação. Falta conferir em `dev`.
