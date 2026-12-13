---
id: ADR-0051
status: aprovado
deriva_de: [ADR-0015, ADR-0031, ADR-0035, ADR-0036, ADR-0044, AGENTS.md (ambientes dev e prod; ambiente é parâmetro)]
afeta: [app-android, app-ios, codigo/e2e-mobile, 06-qualidade/auditorias-de-desenvolvimento, 11-especificacoes (comandos de build nas specs)]
atualizado: 2026-12-13
aprovado_em: 2026-12-13   # responsável, no chat do projeto: "sim faça isso pode seguir com o plano" (com a opção A da decisão 6)
---

# ADR-0051 — Variantes `mock`, `dev` e `prod` nos apps nativos: adaptadores simulados fora do binário de dev e prod

## Contexto

- Hoje os apps têm dois ambientes (`dev` e `prod`) e o modo simulado é um **interruptor dentro do código de produção**:
  - Android: flavors `dev` e `prod`; `BuildConfig.FAKE_ADAPTERS_DEFAULT` (padrão `true`, desliga com `-Pmfp.fakeAdapters=false`) vira a flag `dev.fakeAdapters`, lida em `AppModule` e nos módulos Hilt de `account` e `family`.
  - iOS: configurações `Dev` e `Prod` com `MFP_USE_FAKES` (`YES` em Dev), lida em `AppDependencies.live()`.
- As classes simuladas (`Fake*Gateway`, `Fake*Repository`, `InMemorySessionProvider`, sementes de família e personas) estão em `src/main` (Android) e no target principal de cada pacote (iOS). Elas **entram no binário de prod**, e os argumentos de teste (`mfp.persona`, `mfp.link`, `mfp.offline`) são lidos pelo código de produção, mesmo que só sob condição.
- Os dois apps **voltam para a sessão simulada sem avisar** quando o Cognito do ambiente não está configurado (`AUTH_DOMAIN` vazio no Android; domínio inválido no iOS). O flavor `prod` está nesse estado hoje: um build de prod entraria como a pessoa de teste.
- Só `account` e `family` têm adaptador HTTP. `home`, `foods`, `recipes`, `menu`, `workouts`, `goals` e `assistant` só têm o simulado, ligado direto no módulo de DI (`// PLACEHOLDER`).
- A auditoria de desenvolvimento, as capturas (Roborazzi e swift-snapshot-testing) e os fluxos Maestro dependem dos simulados: dados sintéticos estáveis, personas e modo sem conexão (ADR-0044).

## Decisão

1. **Três variantes, nomeadas pelo que o app conversa:**

   | Variante | Para quê | Login | API | Android (`applicationId`) | iOS (bundle, esquema) |
   |---|---|---|---|---|---|
   | `mock` | testes, capturas, Maestro, auditoria, trabalho sem rede | simulado (personas) | nenhuma; adaptadores em memória | `com.myfamilypal.app.mock`, só `debug` | `com.myfamilypal.app.mock`, `MyFamilyPal-Mock` |
   | `dev` | testar o produto de verdade | Google via Cognito de dev | `dev.my-family-pal.com` (ou `-Pmfp.apiBaseUrl`/`MFP_API_BASE_URL` local) | `com.myfamilypal.app.dev`, `debug` e `release` | `com.myfamilypal.app.dev`, `MyFamilyPal-Dev` |
   | `prod` | loja | Google via Cognito de prod | `my-family-pal.com` | `com.myfamilypal.app`, `release` | `com.myfamilypal.app`, `MyFamilyPal-Prod` |

   Os três instalam lado a lado no mesmo aparelho. Não existe `mockRelease`.

2. **O código simulado mora fora do código de produção e só a variante `mock` o compila:**
   - Android: um módulo Gradle irmão por dono (`:core:auth:fake`, `:feature:<x>:fake`) com os `Fake*`, as sementes e as personas. O `:app` declara `mockImplementation(...)`; testes dos módulos declaram `testImplementation(...)`. `dev` e `prod` não têm esses módulos no classpath.
   - iOS: um produto SwiftPM irmão por pacote (`MFPAuthFakes` em `Core`, `MFPFeature<X>Fakes` em cada feature). Um segundo target de app, `MyFamilyPalMock`, usa as mesmas fontes de `MyFamilyPal` mais a pasta `MyFamilyPalMock/` e é o único que liga os produtos `*Fakes`.
3. **O app é o único lugar que escolhe adaptador (composition root):**
   - Android: os módulos de feature expõem as portas e os adaptadores reais, mas **não** fazem o `@Provides` da porta. A ligação fica em `app/src/live/` (pasta compartilhada por `dev` e `prod`) e em `app/src/mock/`.
   - iOS: `AppDependencies.live()` monta só adaptadores reais; `MyFamilyPalMock/MockDependencies.swift` monta os simulados.
4. **Fim do interruptor em tempo de execução:** saem `FAKE_ADAPTERS_DEFAULT`, `-Pmfp.fakeAdapters`, a flag `dev.fakeAdapters`, `MFP_USE_FAKES`/`MFPUseFakes` e as flags de persona. A leitura de `mfp.persona`, `mfp.link` e `mfp.offline` passa para o código da variante `mock`.
5. **Falha fechada em dev e prod:** sem configuração de Cognito, o build de `release` falha e o de `debug` abre numa tela de erro de configuração. Nunca há queda silenciosa para a sessão simulada.
6. **Módulo sem serviço em dev e prod:** a porta recebe um adaptador `Unavailable*` (estado "ainda não disponível") e o destino fica escondido da navegação por uma flag de módulo, até o adaptador HTTP existir. O simulado não entra em `dev`/`prod` nem como substituto temporário. *(Opção A do plano, aprovada pelo responsável em 2026-12-13.)*
7. **Checagem automática:** `./gradlew verifyArchitecture` e `scripts/verify.sh` reprovam `Fake*`/`InMemorySession*` fora dos módulos e produtos `fake`, e qualquer dependência de `dev`/`prod` num módulo ou produto `fake`.

## Alternativas consideradas

- **Manter o interruptor e só mudar o padrão:** resolve o APK de hoje, mas o simulado continua no binário de prod e a queda silenciosa continua possível.
- **Source set `src/mock` em cada módulo de feature (Android):** obriga todos os módulos de biblioteca a declarar a mesma dimensão de flavor (`matchingFallbacks` em toda parte) e multiplica as variantes de cada biblioteca. Módulos irmãos `:fake` deixam os módulos de feature sem flavor.
- **Dimensões separadas `ambiente × backend` (`devMock`, `devLive`, `prodLive`):** a combinação `prodMock` não tem uso e precisa ser filtrada; o simulado não conversa com nenhum ambiente, então uma dimensão só basta.
- **iOS com um target só e `#if MFP_MOCK`:** o Xcode não liga produto SwiftPM por configuração; os simulados entrariam no binário de prod mesmo sem uso.

## Consequências

- **Positivas:** o binário de `prod` não contém código simulado nem lê argumentos de teste; `dev` testa o produto com login real; quem lê o código vê pela pasta o que é simulado; Maestro e capturas continuam com dados estáveis.
- **Negativas:** mais módulos Gradle e produtos SwiftPM (um `fake` por dono); nomes de tarefa mudam (`testDevDebugUnitTest` → `testMockDebugUnitTest`, `installDevDebug` → `installMockDebug`, esquema `MyFamilyPal-Dev` → `MyFamilyPal-Mock` nos testes), o que obriga a atualizar a configuração da auditoria, o `e2e-mobile`, o gerador de specs e os READMEs; o Cognito de dev precisa aceitar o login das contas de teste convidadas.
- **Neutras:** o `web-app` segue com `dev.fakeAdapters` no `config.json` por enquanto; alinhar o web é um passo separado do plano.

## Perguntas em aberto

Nenhuma. A decisão 6 (esconder os módulos sem serviço em `dev`/`prod`) foi aprovada em 2026-12-13.
