---
id: RNF-ANDROID
status: proposto
deriva_de: [02-requisitos-nao-funcionais/README, 02-requisitos-nao-funcionais/01-sistema/README]
afeta: [app-android]
atualizado: 2026-12-07
---
# app-android

App nativo Kotlin + Jetpack Compose. Herda todos os RNF de [`../../01-sistema/`](../../01-sistema/README.md); abaixo, os específicos ou mais restritivos. Dados de saúde/dependentes: [privacidade-e-conformidade](../../01-sistema/privacidade-e-conformidade/README.md).

| ID | Requisito | Métrica | Meta (proposta) | Verificação | restringe | Status |
|---|---|---|---|---|---|---|
| RNF-ANDROID-COMPAT-001 | `minSdk 30` (Android 11); `targetSdk` na versão estável exigida pela Google Play | Build | `minSdk = 30`; targetSdk atualizado em até 6 meses do requisito da Play. Fundação: `compileSdk` 37.1 e `targetSdk` 37 ([versões](../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#71-android-codigoappsapp-android)) | Lint e build na CI (Linux, sem emulador); fumaça em API 30 e atual local com evidência no PR ([ADR-0036](../../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md)) | RNF-COMPAT-001 | proposto |
| RNF-ANDROID-USAB-001 | Adaptativo para tablets e foldables | Window size classes | Compact, Medium, Expanded com layout canônico (lista-detalhe); sobrevive a mudança de configuração e a dobrar/desdobrar sem perder estado; postura de mesa | Local: testes de screenshot e emulador de dobrável, evidência no PR ([ADR-0036](../../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md), [ADR-0035](../../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md)) | RNF-USAB-007 | proposto |
| RNF-ANDROID-USAB-002 | Alvos de toque >= 48 dp; fonte até 200%; TalkBack; dark mode com a paleta da marca, sem cor dinâmica (Material You), conforme proposta do [ADR-0027](../../../03-arquitetura/01-sistema/02-decisoes-adr/0027-paleta-da-marca-sem-cor-dinamica-e-liquid-glass-no-chrome.md) | Auditoria | Sem falhas no Accessibility Scanner nas jornadas principais | Local: Accessibility Scanner + teste manual com TalkBack, evidência no PR (ADR-0036) | RNF-USAB-004/005 | proposto |
| RNF-ANDROID-OBS-001 | Firebase Crashlytics para crashes e erros não fatais, com versão e build | Crash-free users | >= 99,5% de usuários sem crash; ANR < 0,3%; alerta em regressão | Painel Crashlytics | RNF-OBS-006 | proposto |
| RNF-ANDROID-OBS-002 | Crashlytics sem PII nem dados de saúde (sem IDs de e-mail, logs customizados sem conteúdo sensível); coleta condicionada a consentimento | Revisão | 0 dados sensíveis em relatórios | Revisão de código; ver privacidade | RNF-OBS-003, RNF-PRIV-008 | proposto |
| RNF-ANDROID-DESEMP-001 | Cold start | Time to initial display / interativo | <= 2,0 s p90 em dispositivo de referência (a definir); <= 1,2 s em warm start | Local: Macrobenchmark em dispositivo/emulador, evidência no PR (ADR-0036, ADR-0035); fora da CI | RNF-DESEMP-005 | proposto |
| RNF-ANDROID-DESEMP-002 | Tamanho do app | Tamanho de download (AAB comprimido) | <= 30 MB no lançamento; alerta de PR se crescer > 5% | Verificação de tamanho no CI | | proposto |
| RNF-ANDROID-DESEMP-003 | Fluidez | Frames lentos / congelados | < 5% frames lentos; < 0,1% congelados | Play Vitals, JankStats | RNF-DESEMP-007 | proposto |
| RNF-ANDROID-SEG-001 | Segredos e tokens | Armazenamento | Tokens em Keystore/EncryptedSharedPreferences; sem segredo no APK; ofuscação R8; Play Integrity (avaliar) | Revisão; varredura de APK | RNF-SEG-009 | proposto |
| RNF-ANDROID-COMPAT-002 | App Links verificados para convites (`my-family-pal.com/invite/{token}`) | Verificação | `assetlinks.json` válido e testado em `dev` e `prod` | Teste automatizado de link (validação de `assetlinks.json` na CI/`dev`); abertura do link no app, local com evidência no PR (ADR-0036) | RNF-COMPAT-004 | proposto |
| RNF-ANDROID-DISP-001 | Funciona com rede ruim; cache de leitura e erros claros | Comportamento | Telas principais legíveis offline com dados em cache | Local: teste de rede simulada em emulador, evidência no PR (ADR-0036) | RNF-DISP-007 | proposto |
| RNF-ANDROID-MANUT-001 | Regras de módulos e camadas verificadas no build (`:feature` só depende de `:core`; `:core` não depende de `:feature`; ninguém depende de `:app`; `domain`/`application` sem Android, Compose, Ktor, Hilt ou serialização; UI não importa adaptadores de saída) | Violações | 0; todo `:feature:*` coberto | `./gradlew verifyArchitecture` (task do `build-logic`, também em `check`) no PR ([`09-modulos-e-camadas` §4](../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#4-como-cada-plataforma-verifica-as-regras)) | RNF-MANUT-010, RNF-MANUT-013 | proposto |
| RNF-ANDROID-MANUT-002 | Build reprodutível | Versões flutuantes | Gradle wrapper e `gradle/libs.versions.toml` sem faixas; contornos de compatibilidade (hoje: Hilt 2.61 + `kotlin-metadata-jvm` 2.5.0) registrados no ADR-0031 e removidos quando desnecessários | Revisão de PR; build na CI (Linux) com o wrapper | RNF-MANUT-011 | proposto |

## Perguntas em aberto

- Regra desta fase: o que exige emulador/dispositivo é verificado localmente com evidência no PR; a CI roda lint, testes JVM e build sem emulador (ADR-0036).
- Dispositivo de referência e tamanho-alvo do app (30 MB é realista com Compose e SDKs)?
- Play Integrity entra no MVP?
- Confirmar a proposta do ADR-0027 de **não** usar cores dinâmicas (Material You), nem como opção do usuário, para preservar a paleta sálvia/abeto/rosé e o contraste validado (ver `05-design/design-system/plataformas.md`, seção 2.2). Registrado como PQ-091 em `08-governanca/backlog/perguntas-em-aberto.md`.

## Estratégia de verificação

Cada requisito indica a verificação na tabela; resultados vão para `06-qualidade/rastreabilidade`. Ficha operacional do componente em `04-componentes/app-android/README.md`; arquitetura em `03-arquitetura/02-por-componente/app-android/`.
