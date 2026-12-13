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
   - iOS: `MyFamilyPal/Live/LiveDependencies.swift` monta só adaptadores reais; `MyFamilyPalMock/MockDependencies.swift` monta os simulados (cada um define `AppDependencies.variant()`).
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

## Implementação da fase 1 (2026-12-13)

Decisões tomadas na implementação, dentro do que foi aprovado (o responsável pediu para seguir sem depender dele e documentar):

- **Destinos em dev e prod:** Início e Família. O Início fica porque é a base da navegação (fixo em primeiro, RN-APP-NAV-001), mas em dev e prod não mostra destaques simulados e só tem atalhos para destinos disponíveis. Alimentação, Saúde e Assistente saem da barra, do "Mais", do Personalizar e dos atalhos (inclusive "Controle do dependente" no perfil do dependente). Rota para destino escondido é ignorada. Android: `AvailableDestinations` (`:core:navigation`); iOS: `AppRouter(available:)` e `Navigator.allows(_:)`.
- **Ligação das portas sem serviço:** em vez de um `Unavailable*` com tela própria, a porta recebe um adaptador vazio (Android: objetos em `LiveModule`; iOS: `UnavailableRepository` em `MyFamilyPal/Live`). Como o destino não aparece, ninguém chega à tela; a tela "ainda não disponível" fica para quando um módulo precisar aparecer sem serviço.
- **Falha fechada:** Android, `preDevReleaseBuild`/`preProdReleaseBuild` param o build sem client id do Cognito, e o debug usa uma sessão que recusa o login. iOS, o script "Cognito configurado" do target `MyFamilyPal` para o build de `Prod` para aparelho ou arquivo; no simulador o build passa (para checar compilação) e o login responde com erro. Nos dois, em vez da tela de erro de configuração prevista na decisão 5, o login falha com a mensagem de erro já existente; nunca há sessão simulada. Hoje o `prodRelease` (Android) e o `Prod` para aparelho (iOS) não compilam, até o pool do Cognito de prod existir.
- **iOS sem `#if`:** cada target define `AppDependencies.variant()` na própria pasta (`MyFamilyPal/Live` e `MyFamilyPalMock`), e `MyFamilyPal/App` é comum aos dois. Não foi preciso `MFP_MOCK`.
- **Treinos e Objetivos (módulo 03):** os fakes continuam dentro de `:feature:workouts`/`:feature:goals` e de `MFPFeatureWorkouts`/`MFPFeatureGoals` até o merge do módulo 03, que reescreve esses módulos (fase 2). Os dois ficam escondidos em dev e prod, e as checagens os listam como exceção nomeada.
- **Ferramentas:** auditorias (`config.json` de 00, 01 e 06) e `codigo/e2e-mobile` passam para `com.myfamilypal.app.mock` e `testMockDebugUnitTest`. O gerador de specs (`11-especificacoes/_ferramentas/especificacao.py`) não mudou: o comando que ele cita (`assembleDevDebug testDevDebugUnitTest verifyArchitecture`) continua válido, e regerar as 80 specs aprovadas só por isso traria ruído.

## Fase 2 concluída (2026-12-13, ADR-0067)

Os dublês que restavam no código de produção (`InMemorySessionDrafts` no Android; `InMemorySessionStore`, `RecordingRestAlerts`, `RecordingActivityPresenter` e `RecordingNotifier` no iOS) foram para os testes, `MFPFeatureWorkoutsFakes` e `MFPTesting`. Não há mais exceção nomeada em Treinos e Objetivos. As checagens passaram a reprovar também `InMemory*`, `Sample*` e `Recording*` fora dos módulos `fake`, e o target `MyFamilyPal` que ligar um produto `*Fakes`. O web e os serviços seguem o mesmo princípio pelo [ADR-0067](0067-nenhum-codigo-simulado-em-artefatos-de-dev-e-prod.md), que também verifica o APK, o AAB e o `.ipa` antes da distribuição; a nota sobre `dev.fakeAdapters` no web, em "Consequências", deixou de valer.
