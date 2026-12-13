---
id: ATA-2026-12-13-variantes-mock-dev-prod
status: aprovado
deriva_de: [ADR-0051, ADR-0015, ADR-0031, ADR-0044, 98-prompt/2026-12-13-002-variantes-mock-dev-prod-dos-apps.md]
atualizado: 2026-12-13
---

# Plano: variantes mock, dev e prod nos apps Android e iOS

Plano pedido pelo responsável em 2026-12-13: usar flavors no Android e esquemas no iOS para separar com clareza o código simulado (login falso, dados de exemplo, personas dos testes) do código de produção, com `dev` e `prod` falando com os backends reais e com login Google pelo Cognito. Só o plano: nada de código foi alterado. A decisão estrutural está no [ADR-0051](../../03-arquitetura/01-sistema/02-decisoes-adr/0051-variantes-mock-dev-prod-dos-apps-nativos.md) (`proposto`). Levantamento feito na `main` em `70475fe4`.

## 1. Resumo

- **Três variantes nos dois apps:** `mock` (testes, capturas, Maestro, auditoria), `dev` (login Google real em `dev.my-family-pal.com`) e `prod` (loja). Instalam lado a lado: `com.myfamilypal.app.mock`, `.dev` e o pacote sem sufixo.
- **O simulado sai do código de produção.** No Android vai para módulos Gradle irmãos (`:feature:family:fake`, `:core:auth:fake`…) que só a variante `mock` e os testes enxergam. No iOS vai para produtos SwiftPM irmãos (`MFPFeatureFamilyFakes`…) que só um segundo target de app, `MyFamilyPalMock`, liga.
- **Acaba o interruptor em tempo de execução** (`-Pmfp.fakeAdapters`, `dev.fakeAdapters`, `MFP_USE_FAKES`). A variante decide; o binário de prod não tem a classe simulada para ligar.
- **Achado que vale corrigir mesmo sem o resto:** os dois apps caem na sessão simulada, sem avisar, quando o Cognito não está configurado. O flavor `prod` está nesse estado hoje (ids do pool de prod vazios). O plano troca isso por falha fechada.
- **Quatro fases**, cada uma um PR pequeno. A fase 1 mexe só em `app`, `core:auth`, `account` e `family`, para não colidir com a thread do módulo 03, que está em `workouts` e `goals`.
- **Uma decisão sua:** o que `dev` e `prod` mostram nos módulos que ainda não têm serviço (seção 7).

O APK pedido na primeira parte não depende deste plano: o build atual já faz isso com `./gradlew :app:assembleDevDebug -Pmfp.fakeAdapters=false`, desde que o Cognito de dev aceite o login Google.

## 2. Como está hoje

| Tema | Android | iOS |
|---|---|---|
| Ambientes | flavors `dev` e `prod` (dimensão `env`) | configurações `Dev` (debug) e `Prod` (release); esquemas `MyFamilyPal-Dev` e `MyFamilyPal-Prod` |
| Como liga o simulado | `BuildConfig.FAKE_ADAPTERS_DEFAULT` (padrão `true`) → flag `dev.fakeAdapters` em `AppModule`, lida também em `AccountModule` e `FamilyModule` | `MFP_USE_FAKES` (`YES` em Dev) → `MFPUseFakes` no Info.plist, lido em `AppDependencies.live()` |
| Onde estão os simulados | `src/main` de cada feature (`Fake*Gateway`, `Fake*Repository`) e `InMemorySessionProvider` em `core:auth` | target principal de cada pacote (`Fake*`), `InMemorySessionProvider` em `MFPAuth` |
| Argumentos de teste | extra `mfp.persona` lido pela `MainActivity` em debug (`DevLaunch`) | `mfp.persona`, `mfp.link`, `mfp.offline` lidos em `AppDependencies` |
| Queda silenciosa | `if (useFakes \|\| AUTH_DOMAIN.isEmpty()) return fake` | `guard !useFakes, let domain … else { return … useFakes: true }` |
| Prod | `AUTH_DOMAIN` e `AUTH_CLIENT_ID` vazios (`TODO(prod)`) | `MFP_AUTH_DOMAIN` vazio |
| Adaptador HTTP | só `account` e `family` | só `Account` e `Family` |
| Módulos só com simulado | `home`, `foods`, `recipes`, `menu`, `workouts`, `goals`, `assistant`, ligados direto no DI (`// PLACEHOLDER`) | os mesmos, `Module()` sem parâmetro |

Quem depende do simulado hoje:

- **Capturas nativas** (Roborazzi no Android, swift-snapshot-testing no iOS): os testes instanciam `FakeFamilyGateway`, `FakeUser` e as personas.
- **Maestro** (`codigo/e2e-mobile`): `APP_ID=com.myfamilypal.app.dev`, `installDevDebug`, esquema `MyFamilyPal-Dev`, personas por argumento de lançamento.
- **Auditoria de desenvolvimento:** `config.json` de `00-compartilhado`, `01-identidade-e-familia` e `06-landing-page` com `testDevDebugUnitTest` e o pacote `.dev`.
- **Specs:** o gerador (`11-especificacoes/_ferramentas/especificacao.py`) escreve `assembleDevDebug` e `testDevDebugUnitTest` em 80 specs de `app-android`.
- **Documentação:** READMEs de `codigo/`, `codigo/apps/`, dos dois apps, de `codigo/ambiente-local` e a ficha `04-componentes/app-android`.

## 3. Como fica

| Variante | Para quê | Login | API | Android | iOS |
|---|---|---|---|---|---|
| `mock` | testes, capturas, Maestro, auditoria, trabalho sem rede | simulado, com personas | nenhuma (memória) | `mockDebug`, `com.myfamilypal.app.mock`, "My Family Pal (mock)" | esquema `MyFamilyPal-Mock`, target `MyFamilyPalMock`, `com.myfamilypal.app.mock` |
| `dev` | testar o produto de verdade | Google via Cognito de dev | `dev.my-family-pal.com`; `-Pmfp.apiBaseUrl` / `MFP_API_BASE_URL` para a borda local ou o modo híbrido | `devDebug` e `devRelease`, `com.myfamilypal.app.dev` | esquema `MyFamilyPal-Dev`, `com.myfamilypal.app.dev` |
| `prod` | loja | Google via Cognito de prod | `my-family-pal.com` | `prodRelease` (e `prodDebug` para depurar) | esquema `MyFamilyPal-Prod`, `com.myfamilypal.app` |

Regras:

1. O código simulado só existe em pastas com `fake` no nome, e só a variante `mock` e os testes o compilam.
2. O app é o único que escolhe adaptador. Feature expõe porta e adaptador real; não faz o `@Provides` da porta.
3. `dev` e `prod` nunca caem no simulado. Sem configuração, `release` não compila e `debug` abre numa tela de erro de configuração.
4. Argumento de teste (`mfp.persona`, `mfp.link`, `mfp.offline`) só é lido pelo código da variante `mock`.
5. A checagem de arquitetura de cada plataforma reprova o que fugir disso.

## 4. Android

### 4.1 Flavors

Uma dimensão só, `backend`, com `mock`, `dev` e `prod`. Um simulado não conversa com ambiente nenhum, então não faz sentido cruzar `ambiente × backend` e filtrar `prodMock`. `mockRelease` é desligado com `androidComponents.beforeVariants`.

```kotlin
flavorDimensions += "backend"
productFlavors {
    create("mock") { applicationIdSuffix = ".mock"; resValue("string", "app_name", "My Family Pal (mock)")
                     manifestPlaceholders["inviteHost"] = "dev.my-family-pal.com" /* App Link dos fluxos Maestro */ }
    create("dev")  { applicationIdSuffix = ".dev";  /* Cognito de dev, API de dev, -Pmfp.apiBaseUrl */ }
    create("prod") { /* Cognito de prod; release falha se AUTH_DOMAIN estiver vazio */ }
}
sourceSets["dev"].kotlin.srcDir("src/live/kotlin")
sourceSets["prod"].kotlin.srcDir("src/live/kotlin")
```

`BuildConfig.ENVIRONMENT` continua existindo (`mock` conta como `dev` para `Environment`, por causa do host de convite).

### 4.2 Onde fica cada coisa

```
app/src/main/       MainActivity, navegação, AppModule (AppConfig, FeatureFlags sem flags de fake)
app/src/live/       LiveAdaptersModule: CognitoSessionProvider, HttpAccountGateway, HttpFamilyGateway,
                    Unavailable* para os módulos sem serviço; LaunchOptions vazio
app/src/mock/       MockAdaptersModule: InMemorySessionProvider, Fake*; MockLaunchOptions (mfp.persona,
                    mfp.link, mfp.offline lidos do intent)
core/auth/          SessionProvider, Cognito*, KeystoreTokenStore            (sem InMemorySessionProvider)
core/auth/fake/     :core:auth:fake → InMemorySessionProvider, PreferencesSessionStore de teste
feature/family/     domínio, aplicação, HttpFamilyGateway, FamilyModule só com casos de uso
feature/family/fake/ :feature:family:fake → FakeFamilyGateway, FakeUser, sementes, personas
...                 o mesmo para account, home, foods, recipes, menu, workouts, goals, assistant
```

No `app/build.gradle.kts`:

```kotlin
mockImplementation(project(":core:auth:fake"))
mockImplementation(project(":feature:family:fake"))   // um por feature
```

Nos módulos de feature: `testImplementation(project(":feature:family:fake"))` para os testes de unidade e as capturas Roborazzi, que continuam iguais.

### 4.3 Ligação (Hilt)

- Hoje `FamilyModule.provideFamilyGateway` escolhe entre HTTP e simulado pela flag. Passa a não existir na feature: a porta é ligada por `LiveAdaptersModule` (`@Binds FamilyGateway ← HttpFamilyGateway`) ou por `MockAdaptersModule` (`FamilyGateway ← FakeFamilyGateway`). Os dois módulos Hilt nunca estão no mesmo classpath, então não há ligação duplicada.
- `MainActivity` deixa de conhecer `DevLaunch`: pede um `LaunchOptions` injetado antes de montar a navegação. Em `live` ele é vazio; em `mock` lê os extras.
- `AppModule.provideFeatureFlags` perde `dev.fakeAdapters` e as flags de persona. A persona vira parâmetro do `MockAdaptersModule`.

### 4.4 Checagens

- `verifyArchitecture` ganha três regras: nenhum arquivo `Fake*`/`InMemory*` fora de módulos `:fake` e de `src/test`; módulo `:fake` só aparece em `mockImplementation` e `testImplementation`; `src/main` de feature não declara `@Provides`/`@Binds` de porta de saída.
- Teste de fumaça: `./gradlew :app:dependencies --configuration prodReleaseRuntimeClasspath` sem nenhum `:fake`.
- Com R8 ligado no release (hoje desligado, `TODO(release)`), conferir no APK que não há classe `Fake`.

## 5. iOS

### 5.1 Configurações, targets e esquemas

O Xcode não liga um produto SwiftPM por configuração. Por isso o simulado entra por um **segundo target de app**, não por uma configuração:

```yaml
configs:
  Mock: debug
  Dev: debug
  Prod: release
targets:
  MyFamilyPal:        # Dev e Prod; só adaptadores reais
    sources: [MyFamilyPal]
  MyFamilyPalMock:    # só Mock; mesmas fontes + MyFamilyPalMock/
    templates: [MyFamilyPalApp]
    sources: [MyFamilyPal, MyFamilyPalMock]
    settings: { SWIFT_ACTIVE_COMPILATION_CONDITIONS: MFP_MOCK }
    dependencies: [MFPAuthFakes, MFPFeatureAccountFakes, MFPFeatureFamilyFakes, ...]
schemes:
  MyFamilyPal-Mock: { build: MyFamilyPalMock, run: { config: Mock } }
  MyFamilyPal-Dev:  { build: MyFamilyPal,     run: { config: Dev },  archive: { config: Dev } }
  MyFamilyPal-Prod: { build: MyFamilyPal,     run: { config: Prod }, archive: { config: Prod } }
```

O que é comum aos dois targets (Info.plist, entitlements, dependências reais) vai para um `targetTemplate`, para não duplicar o `project.yml`.

### 5.2 Onde fica cada coisa

```
MyFamilyPal/App/            AppDependencies.live(): Cognito + HTTP; Unavailable* para os módulos sem serviço
MyFamilyPalMock/            MockDependencies.swift (InMemorySessionProvider, Fake*), MockLaunchArguments.swift
Packages/Core/              MFPAuth sem InMemorySessionProvider; produto novo MFPAuthFakes
Packages/Features/Family/   MFPFeatureFamily (domínio, HTTP, módulo); produto novo MFPFeatureFamilyFakes
                            (FakeFamilyGateway, personas, FamilyModule.fake)
```

O ponto de entrada escolhe com uma linha só: `#if MFP_MOCK` chama `MockDependencies.make()`, senão `AppDependencies.live()`. O arquivo que usa os simulados está só na pasta do target `MyFamilyPalMock`, então o target de produção nem o vê.

Os testes de unidade e as capturas de cada pacote passam a depender do produto `*Fakes` do próprio pacote.

### 5.3 Checagens

- `scripts/verify.sh`: nenhum `Fake*`/`InMemory*` fora dos targets `*Fakes`, de `MyFamilyPalMock/` e de `Tests/`; o target `MyFamilyPal` não depende de nenhum produto `*Fakes`.
- Teste de fumaça: build `Prod` e `nm` no binário sem símbolo `Fake`.

## 6. Testes, capturas, Maestro e auditoria

| Hoje | Depois |
|---|---|
| `./gradlew testDevDebugUnitTest` | `./gradlew testMockDebugUnitTest` (os testes de unidade e Roborazzi rodam na variante `mock`) |
| `./gradlew :app:installDevDebug` | `./gradlew :app:installMockDebug` |
| `APP_ID=com.myfamilypal.app.dev` no Maestro | `APP_ID=com.myfamilypal.app.mock` |
| `pm set-app-links-user-selection --package com.myfamilypal.app.dev` | o mesmo com `.mock` (o host do link continua `dev.my-family-pal.com`) |
| esquema `MyFamilyPal-Dev`, "My Family Pal Dev.app" | esquema `MyFamilyPal-Mock`, "My Family Pal Mock.app" |
| `-Pmfp.fakeAdapters=false` para login real | variante `dev` |

Arquivos a atualizar: `06-qualidade/auditorias-de-desenvolvimento/*/config.json` (3), `codigo/e2e-mobile/README.md` e `config.yaml`, `11-especificacoes/_ferramentas/especificacao.py` e as 80 specs regeradas, READMEs de `codigo/`, `codigo/apps/`, `app-android`, `app-ios`, `codigo/ambiente-local` e `04-componentes/app-android`. Os relatórios de auditoria já gerados (`.html`/`.json`) ficam como estão: são registro.

Pela regra "ferramenta primeiro" do `AGENTS.md`, a configuração da auditoria e do Maestro muda num PR próprio antes do código, aceitando as duas variantes durante a transição (um campo `variante` no `config.json`, com padrão `dev` até a fase 1 entrar).

Como a auditoria e as capturas rodam na variante `mock`, a prova de que `dev` funciona de verdade é outra: um fluxo Maestro curto de fumaça na variante `dev` (abrir, entrar com Google, ver a família), rodado à mão com uma conta convidada. O login Google numa aba do navegador não é automatizável de forma estável, então esse fluxo para na tela do Google e o resto é manual.

## 7. Decisão: módulos sem serviço em dev e prod

**Decidido em 2026-12-13:** opção A (esconder). O responsável aprovou o plano e a recomendação no chat do projeto ("sim faça isso pode seguir com o plano").

Hoje só conta e família têm serviço. Num APK `dev` com login real, as outras abas não têm de onde tirar dados.

| Opção | Como fica | Prós | Contras |
|---|---|---|---|
| **A. Esconder (recomendo)** | o destino some da navegação até o adaptador HTTP existir; a porta recebe um `Unavailable*` | `dev` mostra só o que é real; nenhuma linha simulada em `dev`/`prod`; cada módulo aparece quando o serviço entra | o APK de dev fica pequeno no começo (entrada, conta, família, Início sem destaques) |
| B. Demonstração com selo | `dev` usa o simulado nesses módulos, com um selo "dados de demonstração" | o APK de dev parece completo | o simulado volta para `dev`; quebra a regra 1 e a separação pedida; risco de confundir dado real com falso |
| C. Tela "em breve" | o destino aparece e abre um estado vazio "ainda não disponível em dev" | navegação igual à do protótipo | mais um estado de tela fora do protótipo aprovado, precisa de texto no catálogo |

Com A, a lista de destinos visíveis vem de uma flag por módulo (`module.<id>.live`) ligada no `LiveAdaptersModule`/`AppDependencies.live()`. Em `mock` todos aparecem, como hoje.

## 8. Fases

| Fase | O que entra | Toca | Depende de |
|---|---|---|---|
| 0. Ferramenta primeiro | `config.json` da auditoria e Maestro com campo `variante`; gerador de specs parametrizado | `06-qualidade`, `codigo/e2e-mobile`, `11-especificacoes/_ferramentas` | nada |
| 1. Base nos dois apps | variantes `mock`/`dev`/`prod`; `:core:auth:fake`, `:feature:account:fake`, `:feature:family:fake` e os produtos iOS equivalentes; ligação no app; falha fechada; fim de `dev.fakeAdapters`/`MFP_USE_FAKES`; checagens novas | `app`, `core/auth`, `feature/account`, `feature/family` (Android); `project.yml`, `MyFamilyPal/App`, `Core`, `Account`, `Family` (iOS) | fase 0 |
| 2. Demais módulos | `:fake` e `*Fakes` para `home`, `foods`, `recipes`, `menu`, `workouts`, `goals`, `assistant`; `Unavailable*` e flags de módulo (conforme a decisão da seção 7) | os módulos de feature restantes | fase 1; **merge do módulo 03** (que está em `workouts` e `goals`) |
| 3. Fechamento | troca para `mock` na auditoria e no Maestro; specs regeradas; READMEs; recaptura de um módulo como prova (o 01) | documentação, configs | fase 2 |
| 4. Web (opcional) | o mesmo princípio no `web-app`, `web-admin-app` e `landing-page`, que hoje usam `dev.fakeAdapters` no `config.json` | `codigo/apps/web-*` | separado; não pedido |

A fase 1 move arquivos com `git mv`, para que o merge com outras branches acompanhe a mudança de lugar. A fase 2 espera o módulo 03 para não brigar com ele em `workouts` e `goals`; se o 03 demorar, a fase 2 pode entrar módulo a módulo, começando pelos que ele não toca (`foods`, `recipes`, `menu`, `assistant`).

## 9. Fora do código, para `dev` funcionar com login real

- **Cognito de dev:** o app client do Android (`391nk9e2…`) e o do iOS (`2acru92i…`) com o callback `com.myfamilypal.app.dev:/oauth2redirect` e o Google como provedor. É o que o ajuste do IaC citado no pedido deve ter deixado pronto; vale conferir antes de distribuir o APK.
- **Contas convidadas:** `dev` aceita só contas Google convidadas; quem testar precisa estar na lista.
- **App Links e Universal Links:** o `assetlinks.json` de `dev.my-family-pal.com` precisa da impressão SHA-256 do certificado que assina o APK de dev (debug ou release), e o `apple-app-site-association` precisa do bundle `.dev`. A variante `mock` continua abrindo o convite pelo atalho de hoje (`pm set-app-links-user-selection` e `mfp.link`).
- **Prod:** a pilha `mfp-prod-identity` ainda não existe. Com a falha fechada, `prodRelease` só compila depois dela, o que é o comportamento certo.

## 10. Riscos

- **Variantes nos documentos:** 80 specs e três configs citam o nome antigo. Mitigação: fase 0 parametriza; fase 3 regera de uma vez.
- **Threads abertas:** além do módulo 03, branches antigas de Android e iOS (`android-01`, `ios-01`) vão encontrar arquivos movidos. Mitigação: `git mv`, PRs pequenos, e `/merge-seguro` nas branches que forem retomadas.
- **Duplicação no `project.yml`:** dois targets de app. Mitigação: `targetTemplates`.
- **Capturas mudam de pacote:** o nome do app na barra de status das capturas Maestro passa a ser "(mock)". Não muda a aderência ao protótipo, mas as capturas antigas e novas não ficam idênticas pixel a pixel.

## 11. Próximo passo

ADR-0051 e opção A aprovados em 2026-12-13. Fases 0 e 1 em implementação na mesma branch; a fase 2 espera o merge do módulo 03.
