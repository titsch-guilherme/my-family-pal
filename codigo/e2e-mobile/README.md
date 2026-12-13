# e2e-mobile — testes ponta a ponta dos apps com Maestro

Fluxos [Maestro](https://docs.maestro.dev/) que percorrem os apps Android e iOS de verdade (variante `mock`, `com.myfamilypal.app.mock`, com os adaptadores simulados; ADR-0051) e geram as capturas e os vídeos da [auditoria de desenvolvimento](../../06-qualidade/auditorias-de-desenvolvimento/README.md) ([ADR-0044](../../03-arquitetura/01-sistema/02-decisoes-adr/0044-gate-de-auditoria-e-evidencias-moveis-automatizadas.md)). Rodam **só localmente** (emulador e simulador, como os instrumentados; ADR-0036).

> **Em transição (ADR-0066).** E2E passa a ser caixa preta: app `dev` (`com.myfamilypal.app.dev`), API e Cognito de dev, sem variante `mock`, sem argumento `mfp.*` e sem adaptador simulado. Cada jornada parte de uma conta vazia criada no pré-voo por `CMD-CreateTestAccount`, entra pelo login de e-mail e senha de conta de teste e apaga as contas que criou. A estrutura nova é `flows/<modulo>/NN-<jornada>.yaml`, `subflows/` e `scripts/` (pré-voo, limpeza e `check-black-box.mjs`). Os fluxos descritos abaixo ainda rodam na variante `mock` e são substituídos módulo a módulo, um PR por jornada; até lá valem só como captura de execução, não como E2E. Não crie fluxo novo na variante `mock`. O par desta pasta no web é `codigo/e2e-web` (Playwright). Regras: [estratégia de testes §2.7](../../06-qualidade/estrategia-de-testes/README.md).

## Estrutura

```
e2e-mobile/
├── config.yaml                      # workspace = pasta do módulo (flows/<modulo>)
├── subflows/                        # entrar (persona simulada), abrir a aba Família, abrir o link de convite
└── flows/<modulo>/<id do roteiro>.yaml
```

- **Um fluxo por item** do `roteiro-de-captura.json` do módulo em `06-qualidade/auditorias-de-desenvolvimento/<modulo>/`, com o mesmo `id`.
- O `name` do fluxo cita os RFs (`"[RF-IDF-FAMILIA-002] familia-admin"`): o JUnit do Maestro liga o resultado ao RF na auditoria.
- Captura: `takeScreenshot: ${PLAT}-<id>-compact` (o Maestro 2 só grava dentro de `--test-output-dir`: `<pasta>/<data>/<nome do fluxo>/takeScreenshot/`); itens com vídeo gravam com `startRecording`/`stopRecording` no mesmo nome (`.mp4`). A auditoria importa a pasta inteira pela convenção `<plataforma>-<id>-<tamanho>[-escuro]`.
- Seletores: textos reais do app em pt-BR (os mesmos nos dois apps); campo de texto pelo placeholder (`"Como a família vai ver"`), não pelo rótulo. Feche o teclado (`hideKeyboard`) antes de `takeScreenshot`.
- Tags: o módulo e as plataformas (`and`, `ios`) do item; use `--include-tags` para filtrar.
- Textos em pt-BR: o emulador e o simulador precisam estar em português (Brasil).
- Dados sempre sintéticos: o seed dos adaptadores simulados (família de Guilherme, Marina, Pedro pendente, Ana expirada, Lia dependente). A persona sai do argumento de lançamento `mfp.persona` (`admin`, padrão, ou `nova`: conta sem termos aceitos e sem família), lido só na wiring da variante `mock` (Android: extra do intent; iOS: argumento de lançamento do target `MyFamilyPalMock`). Produção não lê esses argumentos.
- Link de convite: no Android, `openLink` com o App Link `https://dev.my-family-pal.com/invite/<token>` (no emulador o domínio não é verificado; o comando da auditoria habilita o link para o app com `pm set-app-links-user-selection`). No iOS, o simulador abre o link universal no Safari (o domínio não é verificado), então o app Dev recebe o mesmo link pelo argumento de lançamento `mfp.link` (subfluxo `abrir-convite.yaml`).

## Instalar

```bash
brew tap mobile-dev-inc/tap && brew install mobile-dev-inc/tap/maestro   # ou: curl -fsSL "https://get.maestro.mobile.dev" | bash
maestro --version                                                        # precisa de Java 17+ (testado com 2.13.0)
export MAESTRO_CLI_NO_ANALYTICS=1                                        # sem telemetria do Maestro
```

Aparelhos em português (Brasil):

- **Simulador iOS:** `xcrun simctl spawn <udid> defaults write -g AppleLanguages -array pt-BR en-US`, `... defaults write -g AppleLocale pt_BR` e reinicie o simulador.
- **Emulador Android:** imagens Google Play não têm root (`setprop` e `-change-locale` não valem); mude em Configurações → Sistema → Idioma e região → Adicionar idioma → Português (Brasil) e confirme "Mudar" (uma vez por emulador). O idioma por app (`cmd locale set-app-locales`) se perde no `clearState`.

Apps: Android `./gradlew :app:installMockDebug` (em `codigo/apps/app-android`); iOS esquema `MyFamilyPal-Mock` (`xcodebuild -scheme MyFamilyPal-Mock -configuration Mock -destination 'id=<udid>' build` e `xcrun simctl install <udid> "<...>/My Family Pal Mock.app"`). As variantes `dev` não têm adaptadores simulados nem os argumentos `mfp.*` (ADR-0051).

Com mais de um aparelho ligado (ex.: dois simuladores), defina `MFP_ANDROID_DEVICE` e `MFP_IOS_DEVICE` (serial/UDID): a auditoria passa `--device` ao Maestro.

## Rodar

Pela auditoria (recomendado; grava JUnit, capturas e vídeos em `_local/` e registra no manifesto):

```bash
python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py testes 01 --executar --componentes app-android,app-ios
```

Direto, com um emulador Android ligado e o app `mockDebug` instalado:

```bash
cd codigo/e2e-mobile
maestro --platform android test flows/identidade-e-familia --config config.yaml \
  -e APP_ID=com.myfamilypal.app.mock -e PLAT=and --include-tags=and \
  --format JUNIT --output /tmp/maestro-and.xml --test-output-dir /tmp/maestro-and
```

iOS: o mesmo com `--platform ios -e PLAT=ios`, um simulador ligado e o app `Dev` instalado (`xcrun simctl install booted <MyFamilyPal.app>`).
