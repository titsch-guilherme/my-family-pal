---
id: MEM-LOG-2026-12-13-39
iteracao: 39
status: ativo
data: 2026-12-13
executado_por: agente (Claude Code, Mac do responsável, worktree loving-lehmann-4cb85e)
pedido: thread "Planejar variantes mock, dev e prod dos apps" ([prompt](../../98-prompt/2026-12-13-002-variantes-mock-dev-prod-dos-apps.md))
atualizado: 2026-12-13
resumo: "Variantes `mock`/`dev`/`prod` nos apps nativos (ADR-0051 aprovado): plano e fase 1 nos dois apps. Simulados só em módulos `:fake` (Android) e produtos `*Fakes` (iOS), ligados só pela variante mock; dev com login real; falha fechada sem Cognito; dev e prod só com Início e Família; auditorias e Maestro na variante mock. Fase 2 (Treinos e Objetivos) depois do módulo 03"
---

# Iteração 39 — Variantes mock, dev e prod nos apps nativos (plano e fase 1)

## Pedido

Planejar flavors no Android e esquemas no iOS que separem o código simulado do código de produção, com `dev` e `prod` nos backends reais e login Google pelo Cognito. Depois do plano, o responsável aprovou a opção A ("esconder o que não tiver implementado") e pediu para seguir o plano sem depender dele, documentando as decisões.

## O que foi feito

| Área | Entrega |
|---|---|
| Decisão | [ADR-0051](../../03-arquitetura/01-sistema/02-decisoes-adr/0051-variantes-mock-dev-prod-dos-apps-nativos.md) `aprovado` (2026-12-13), com a seção "Implementação da fase 1" |
| Plano | [`08-governanca/atas-e-decisoes/2026-12-13-plano-variantes-mock-dev-prod.md`](../../08-governanca/atas-e-decisoes/2026-12-13-plano-variantes-mock-dev-prod.md) e `.html` |
| Android | flavors `mock`/`dev`/`prod` (`mockRelease` desligado); fakes em `:core:auth:fake` e `:feature:<x>:fake` só por `mockImplementation`/`testImplementation`; injeção em `app/src/live` e `app/src/mock`; `prodRelease`/`devRelease` param sem Cognito; `AvailableDestinations` esconde destinos sem serviço; regra 6 do `verifyArchitecture` |
| iOS | produtos `MFPAuthFakes` e `MFPFeature<X>Fakes`; target `MyFamilyPalMock` e configuração `Mock`; `MyFamilyPal/Live` e `MyFamilyPalMock` definem `AppDependencies.variant()`; `MFP_USE_FAKES` removido; script "Cognito configurado" para o Prod de aparelho; `AppRouter(available:)` e `Navigator.allows`; regras 4 e 5 do `scripts/verify.sh` |
| Ferramentas e docs | auditorias (00, 01, 06) e `codigo/e2e-mobile` na variante mock; READMEs, runbooks, templates de PR e skill `implementar-rf` |

## Verificação

- Android: `assembleMockDebug assembleDevDebug assembleDevRelease`, `testMockDebugUnitTest testDevDebugUnitTest testDebugUnitTest :core:common:test :core:contracts:test`, `verifyArchitecture` verdes; `assembleProdRelease` falha de propósito; `devReleaseRuntimeClasspath` sem `:fake`; APK dev sem classes fake além de Treinos e Objetivos.
- iOS: `swift test` em Core e nos 7 pacotes mexidos (o teste da splash de Account depende do Info.plist gerado); `xcodebuild` de `MyFamilyPal-Mock`, `-Dev` e `-Prod` para simulador; Prod para aparelho falha de propósito; binários Dev e Prod sem fakes além de Treinos e Objetivos; Mock e Dev abrem na introdução no simulador.

## Pendente

- Fase 2, depois do merge do módulo 03: tirar os fakes de Treinos e Objetivos dos módulos e remover a exceção das checagens.
- Pool do Cognito de prod: até existir, `prodRelease` (Android) e Prod para aparelho (iOS) não compilam.
- Login real em dev precisa do e-mail na allowlist (`/mfp/dev/auth/allowed-emails`).
- Alinhar o web-app (`dev.fakeAdapters`) fica para um passo separado.
