---
id: VAL-RF-IDF-MEMBRO-003
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario]
afeta: [servico-identidade-familia]
rf: RF-IDF-MEMBRO-003
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-16
---

# Validação — RF-IDF-MEMBRO-003 Autonomia total do responsável sobre os dados do dependente

Requisito: [RF-IDF-MEMBRO-003](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario/README.md#rf-idf-membro-003--autonomia-total-do-responsável-sobre-os-dados-do-dependente) · capacidade `cadastro-de-membros` · matriz: [RF-IDF-MEMBRO-003](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-MEMBRO-003` | `c9b1007f6493f772` | E1 |
| Cenário | `Editar dados do dependente em outro módulo` | `3be2216ecb83463c` | E1 |
| Cenário | `Autonomia mantida com conta vinculada` | `6433cf57d7766a15` | E1 |
| Cenário | `Membro adulto também é responsável (revisto em 2026-12-13, DIV-015)` | `c059c89f18c67812` | E4 |
| Cenário | `Quem não é responsável` | `bfb58b01193a8e67` | E4 |
| RN | `RN-IDF-MEMBRO-004` | `e4bc9b62279472a6` | E4 |
| RN | `RN-IDF-MEMBRO-005` | `5d7b906bb180b129` | E1 |
| Contrato | `codigo/contratos/family/commands/UpdateMemberProfile.v1.json` | `7a060f738496c00f` | E1 |
| Tela | `identidade-e-familia/Dependente` | `b95613b41e591c9c` | E2 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `Card` | `b02205848c0fef54` | E1 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E1 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 |
| Componente | `NavigationRail` | `4feab1921408b8f9` | E4 |
| Componente | `Sheet` | `3bc0c698c67722db` | E5 |
| Componente | `Snackbar` | `40edabe787a2d1cc` | E1 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 |
| Fluxo | `identidade-e-familia/02-adicionar-membro-e-convidar` | `4c52b2b7b395e6e6` | E4 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-MEMBRO-003` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Editar dados do dependente em outro módulo | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-003.test.ts` | Local (Vitest) | E5 | passou |
| C02 Autonomia mantida com conta vinculada | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-003.test.ts` | Local (Vitest) | E5 | passou |
| C04 Membro adulto também é responsável (revisto em 2026-12-13, DIV-015) | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-003.test.ts` | Local (Vitest) | E5 | passou |
| C05 Quem não é responsável | id-fam | unidade (handlers + DynamoDB em memória) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-003.test.ts` | Local (Vitest) | E5 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-11 | `19af37aa` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Serviço 126 passou (89 command-side, 37 query-side); web-app 132 passou (family 45, account 12, shell 47, ui-web 28); Android Gradle JVM 215 e Maestro 22 passou; iOS core 17, family 38, account 17, snapshots 15 e Maestro 22 passou; nenhum falhou. Revalida as telas aprovadas na r06/r07 (`Field`, Dependente, MembroPendente, AceitarConvite, Compartilhar, Familia/FamiliaAdaptativa, PerfilAdulto, Login) |
| E3 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E4 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E5 | 2026-12-17 | `f9d5452ae` | Local macOS: Vitest, swift test e JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#256; suítes inteiras de id-fam, depois da mudança do Sheet e do ActionDock |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-09 | validação inicial | C01, C02, C03 | — | E1 |
| V2 | 2026-12-11 | Tela `identidade-e-familia/Dependente` 2a7d5478→b95613b4; Componente `Field` d0756c9f→d52ff7b1 | C01, C02, C03 | — | E2 |
| V3 | 2026-12-13 | Cenário `Membro adulto também é responsável (revisto em 2026-12-13, DIV-015)` novo; Cenário `Quem não é responsável` novo; Cenário `Adulto que não é responsável` retirado; RN `RN-IDF-MEMBRO-004` cbedc6aa→e4bc9b62; Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→d93df143; Fluxo `identidade-e-familia/02-adicionar-membro-e-convidar` 85039378→4c52b2b7 | C01, C02, C04, C05 | — | E4 |
| V4 | 2026-12-16 | Componente `Sheet` d93df143→3bc0c698 | C01, C02, C04, C05 | — | E5 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|
| C03 Adulto que não é responsável | 2026-12-13 | V3 | E4 | passou |

## 6. Desvios e observações

Nenhum.
