---
id: MEM-LOG-2026-12-13-42
iteracao: 42
status: ativo
data: 2026-12-13
executado_por: agente (Claude Code, Mac do responsável, worktree zealous-moser-eb0004, branch claude/project-thread-1nzppi sobre a do PR 65)
pedido: thread "Distribuição de dev e preparo de prod dos apps" ([prompt](../../98-prompt/2026-12-13-007-distribuicao-firebase-e-assinatura.md))
atualizado: 2026-12-13
resumo: "Firebase App Distribution para a variante dev, Firebase SDK (Crashlytics) em dev e prod nos dois apps, chaves de upload por ambiente nos GitHub Environments e `android-release.yml` (ADR-0057, DEC-080); Cognito de prod ligado nos apps; iOS sem conta Apple no backlog EP-27"
---

# Iteração 42 — Firebase App Distribution, SDK do Firebase e assinatura de release

## Pedido

Distribuir a variante dev (backend AWS de dev, login Google pelo Cognito) pelo Firebase App Distribution; Firebase SDK nos dois apps; Android pronto para prod com a chave de assinatura na CI; tela de consentimento OAuth de prod; iOS preparado até onde dá sem conta Apple.

## O que foi feito

| Área | Entrega |
|---|---|
| Decisão | [ADR-0057](../../03-arquitetura/01-sistema/02-decisoes-adr/0057-distribuicao-e-assinatura-dos-apps.md) e DEC-080 |
| Firebase | Apps Android e iOS registrados em `my-family-pal-dev` (`.dev`) e `my-family-pal`; SHA-1/SHA-256 das chaves de upload nos apps Android; grupo `dev-testers` (vazio) |
| Android | plugins google-services e Crashlytics; Crashlytics só em dev/prod; `google-services.json` em `src/dev` e `src/prod`; signing por ambiente lido de `MFP_<ENV>_SIGNING_*`; `versionCode` por `-Pmfp.versionCode`; Cognito de prod (`17bs8upniqnmpcl98ia0trp7uj`) no flavor prod |
| iOS | Firebase iOS SDK 13.3.0 (FirebaseCrashlytics) só no target `MyFamilyPal`; plist por configuração copiado no build; `FirebaseApp.configure()` em `LiveDependencies`; envio de dSYM; Cognito de prod (`47n3prfddar9i94crnk8lq0elc`) na configuração Prod |
| CI | `.github/workflows/android-release.yml`; segredos e variáveis nos Environments `dev` e `prod`; Workload Identity Federation (pool `github`) e conta de serviço `mfp-ci-app-distribution` no projeto de dev |
| Google (prod) | SHA-1 do cliente OAuth Android trocado pela chave de upload de prod; branding da tela de consentimento preenchido (página inicial, privacidade, termos, domínio `my-family-pal.com`) e app publicado em produção com o ok do responsável |
| Docs | runbook [`distribuicao-dos-apps`](../../07-devops/ci-cd/distribuicao-dos-apps.md); `07-devops/ci-cd` §3.4; `07-devops/ambientes` (pergunta 4 respondida); versões em `09-modulos-e-camadas` §7; backlog EP-27 |

## Verificação

- Android: `assembleDevRelease` (assinado com a chave de dev), `assembleMockDebug`, `assembleProdDebug`, `bundleProdRelease` e `assembleProdRelease` assinados com a chave de prod (`apksigner`/`keytool` mostram o SHA-1 `AB:EC:…`).
- Primeiro `devRelease` enviado ao App Distribution pelo CLI, do Mac.
- iOS: `xcodebuild` de `MyFamilyPal-Dev` e `MyFamilyPal-Mock` para simulador; o app Dev abre no simulador com o Crashlytics 13.3.0 iniciado; o Mock não leva o plist.
- O workflow só roda depois do merge na `main` (o Environment `dev` só aceita a `main`).

## Pendências

- EP-27: conta Apple, Play Console, `assetlinks.json`, R8.
