---
id: VAL-RF-IDF-CONVITE-015
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario]
afeta: [web-app]
rf: RF-IDF-CONVITE-015
status_teste: automatizado   # não iniciado | em andamento | automatizado | verificado em dev | verificado em prod | regrediu
atualizado: 2026-12-17
---

# Validação — RF-IDF-CONVITE-015 Compartilhar convite no web-app

Requisito: [RF-IDF-CONVITE-015](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-015--compartilhar-convite-no-web-app-decidido-em-2026-12-08-pq-035) · capacidade `convites` · matriz: [RF-IDF-CONVITE-015](../../../rastreabilidade/README.md).
Formato e regras: [`06-qualidade/validacoes`](../../README.md).

## 0. Base validada

Gerada pelo `validacao.py` (não edite à mão): o hash de cada artefato que esta validação cobre e a execução que o validou. `—` = ainda não validado. Se um artefato muda, o registro fica **a revalidar** (ver [Revisitar após mudança](../../README.md#revisitar-a-validação-quando-algo-muda)).

| Tipo | Artefato | Hash | Validado por |
|---|---|---|---|
| RF | `RF-IDF-CONVITE-015` | `32e6339508cf7649` | E1 |
| Cenário | `Navegador com compartilhamento do sistema` | `ae8d36cf4639f35d` | E1 |
| Cenário | `Navegador sem compartilhamento do sistema` | `da8cce46de5bdd79` | E1 |
| Cenário | `Feedback visual ao copiar o link` | `ec84e9b863cbad9b` | E1 |
| Cenário | `Falha ao copiar` | `1f8f484f466ac333` | E1 |
| RN | `RN-IDF-CONVITE-005` | `f731c2078bb1d55e` | E1 |
| Contrato | `codigo/contratos/family/commands/CreateInvite.v1.json` | `d0743132c43a4cd1` | E1 |
| Tela | `identidade-e-familia/Compartilhar` | `e72db56ee8751372` | E2 |
| Componente | `ActionDock` | `d67f7589857e9fd0` | E5 |
| Componente | `Avatar` | `6401c9f0d21fa338` | E1 |
| Componente | `Badge` | `ee6d5a9ea892e214` | E1 |
| Componente | `Button` | `14619664fcc3d575` | E1 |
| Componente | `Field` | `d52ff7b13a7cc200` | E2 |
| Componente | `IconButton` | `9f61e15a74322502` | E1 |
| Componente | `ListItem` | `e28783b7588ad6d2` | E1 |
| Componente | `NavigationRail` | `6018bfc482d1154d` | E6 |
| Componente | `Sheet` | `3bc0c698c67722db` | E5 |
| Componente | `Snackbar` | `40edabe787a2d1cc` | E1 |
| Componente | `TopBar` | `b587f4f3dccd38b7` | E1 |

## 1. Critérios de aceite → testes

Um critério por cenário Gherkin da história, com o título exato. `Teste` = caminho em `codigo/` (o teste cita o `RF-IDF-CONVITE-015` no nome ou na anotação) ou `N/A — motivo`. `Execução` e `Resultado` = a execução mais recente que cobre o critério.

| Critério | Componente | Nível | Teste | Onde roda | Execução | Resultado |
|---|---|---|---|---|---|---|
| C01 Navegador com compartilhamento do sistema | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-convite.test.tsx` | Local (Vitest) | E6 | passou |
| C02 Navegador sem compartilhamento do sistema | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-convite.test.tsx` | Local (Vitest) | E6 | passou |
| C03 Feedback visual ao copiar o link | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-convite.test.tsx` | Local (Vitest) | E6 | passou |
| C04 Falha ao copiar | web | unidade + UI (jsdom) | `codigo/apps/web-app/modules/family/tests/rf-idf-convite.test.tsx` | Local (Vitest) | E6 | passou |

## 2. Execuções

`Onde`: `CI <workflow>`, `Local <dispositivo/perfil>`, `dev` ou `prod`. `Registro e evidência`: link do run da CI ou do PR com os anexos (ADR-0036 §7). Execuções antigas ficam; a nova entra embaixo.

| Execução | Data | SHA | Onde | Resultado | Registro e evidência |
|---|---|---|---|---|---|
| E1 | 2026-12-09 | `a75d4f4` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | branch `claude/project-thread-c521po`; ainda sem CI nem PR |
| E2 | 2026-12-11 | `19af37aa` | Local macOS: Vitest (serviço, web-app), Gradle JVM e Roborazzi (Android), swift test (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Serviço 126 passou (89 command-side, 37 query-side); web-app 132 passou (family 45, account 12, shell 47, ui-web 28); Android Gradle JVM 215 e Maestro 22 passou; iOS core 17, family 38, account 17, snapshots 15 e Maestro 22 passou; nenhum falhou. Revalida as telas aprovadas na r06/r07 (`Field`, Dependente, MembroPendente, AceitarConvite, Compartilhar, Familia/FamiliaAdaptativa, PerfilAdulto, Login) |
| E3 | 2026-12-12 | `623c7d32` | Local macOS: Vitest (serviço, web-app, landing-page), Gradle JVM e Roborazzi (Android), swift test e snapshots (iOS), Maestro no emulador Android e no simulador iOS | passou | PR titsch-guilherme/my-family-pal#26 (branch `claude/project-thread-mt46xf`); anexos em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/_local/`. Suítes: serviço 92+41, web-app 16+67+48+28, landing 160, Android 264 JVM + 22 Maestro, iOS 22+72+20 + 15 snapshots + 22 Maestro; todas passaram. |
| E4 | 2026-12-13 | `94167b3e` | Local macOS: Vitest (serviço, web-app), Gradle JVM (Android), swift test (iOS) | passou | PR titsch-guilherme/my-family-pal#73 (branch `claude/project-thread-llpxgm`, DIV-015, DEC-059); serviço 94 command-side + 42 query-side, web-app todos os módulos (family 87, goals 59), Android `testDebugUnitTest` de todos os módulos, iOS Family 87 e Goals 66; nenhum falhou. Maestro e snapshots não reexecutados nesta rodada (sem emulador ligado) |
| E5 | 2026-12-17 | `f9d5452ae` | Local macOS: Vitest, swift test e JVM (Gradle) | passou | PR titsch-guilherme/my-family-pal#256; suítes inteiras de web, depois da mudança do Sheet e do ActionDock |
| E6 | 2026-12-17 | `6d8a8ccd9` | Local macOS: Vitest | passou | PR titsch-guilherme/my-family-pal#256; web: família 158, conta 19 e shell 80 testes; NavigationRail da r15 |

## 3. RNF verificados junto

| RNF | Como foi verificado | Execução | Resultado |
|---|---|---|---|

## 4. Revalidações

Uma linha por rodada, escrita pelo `validacao.py revalidar` (`V1` = validação inicial).

| Rodada | Data | Artefatos alterados | Critérios reexecutados | Sem impacto (motivo) | Execução |
|---|---|---|---|---|---|
| V1 | 2026-12-09 | validação inicial | C01, C02, C03, C04 | — | E1 |
| V2 | 2026-12-11 | Tela `identidade-e-familia/Compartilhar` b84918db→e72db56e; Componente `Field` d0756c9f→d52ff7b1 | C01, C02, C03, C04 | — | E2 |
| V3 | 2026-12-13 | Componente `NavigationRail` 1ef68b25→4feab192; Componente `Sheet` 893ee580→d93df143 | C01, C02, C03, C04 | — | E4 |
| V4 | 2026-12-16 | Componente `ActionDock` 8b6041c4→d67f7589; Componente `Sheet` d93df143→3bc0c698 | C01, C02, C03, C04 | — | E5 |
| V5 | 2026-12-17 | só web: Componente `NavigationRail` 4feab192→6018bfc4 | C01, C02, C03, C04 | — | E6 |

## 5. Critérios retirados

Cenários removidos da história. A linha sai da tabela 1 e fica aqui com a última prova.

| Critério retirado | Retirado em | Rodada | Última execução | Resultado |
|---|---|---|---|---|

## 6. Desvios e observações

Nenhum.
