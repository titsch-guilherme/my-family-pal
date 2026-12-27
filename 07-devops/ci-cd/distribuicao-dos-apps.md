---
id: DEVOPS-DISTRIBUICAO-APPS
status: proposto
deriva_de: [03-arquitetura/01-sistema/02-decisoes-adr/0057-distribuicao-e-assinatura-dos-apps.md, 03-arquitetura/01-sistema/02-decisoes-adr/0051-variantes-mock-dev-prod-dos-apps-nativos.md]
afeta: [app-android, app-ios, .github/workflows/android-release.yml, codigo/apps/app-ios/scripts/distribute.sh]
atualizado: 2026-12-14
---

# Distribuição dos apps e assinatura de release

Runbook do [ADR-0057](../../03-arquitetura/01-sistema/02-decisoes-adr/0057-distribuicao-e-assinatura-dos-apps.md). Tudo aqui é público por natureza (ids de app, impressões de certificado); segredos ficam só nos GitHub Environments e no Mac do responsável.

## 1. Apps no Firebase

| | dev (`my-family-pal-dev`) | prod (`my-family-pal`) |
|---|---|---|
| Android | `1:969619362715:android:da80dc44901db89e75473e` (`com.myfamilypal.app.dev`) | `1:540724368760:android:e36a18feb8d8803cbbe48d` (`com.myfamilypal.app`) |
| iOS | `1:969619362715:ios:5ba4fefa0391d83d75473e` (`com.myfamilypal.app.dev`) | `1:540724368760:ios:7b40e5cdab421fb0bbe48d` (`com.myfamilypal.app`) |
| Onde o build espera a configuração (fora do git) | `codigo/apps/app-android/app/src/dev/google-services.json`, `codigo/apps/app-ios/Firebase/Dev/GoogleService-Info.plist` | `.../src/prod/google-services.json`, `.../Firebase/Prod/GoogleService-Info.plist` |

Nenhum desses arquivos é versionado (carregam chaves de API e o repositório é público; o secret scanning do GitHub alertou quando entraram no commit `fffca38e`). Localmente, `codigo/apps/scripts/firebase-config.sh dev|prod` baixa os dois do ambiente (precisa de `firebase login`); na CI, cada job escreve o `google-services.json` a partir do segredo `GOOGLE_SERVICES_JSON_BASE64` do seu Environment. As chaves de API são restritas às APIs do Firebase e ao app: Android por pacote e SHA-1 (dev: chave de upload de dev e keystore de debug local; prod: chave de upload de prod; o SHA-1 de app signing do Play entra quando existir) e iOS pelo bundle id. A variante `mock` não tem app no Firebase.

## 2. Chaves de assinatura (Android)

| | dev | prod |
|---|---|---|
| Alias | `mfp-dev-upload` | `mfp-prod-upload` |
| SHA-1 | `27:E9:73:AE:17:86:A7:69:30:7B:0C:AB:34:4B:B0:77:AA:07:E4:60` | `AB:EC:33:65:14:AA:A1:D1:C9:DE:E8:79:C2:36:F2:E4:2C:68:65:90` |
| SHA-256 | `E2:1F:62:F7:E2:AE:8A:F3:FE:12:EA:B2:3A:93:15:0A:A3:2C:F4:CA:E9:6A:31:A6:AF:C8:58:E5:29:85:BF:86` | `37:50:F8:C2:E5:F6:E9:D0:6B:D4:13:83:28:CE:BC:B5:E5:90:05:90:9D:51:AE:D2:94:FC:8D:A0:26:A7:C3:6D` |
| GitHub Environment | `dev`: segredos `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `GOOGLE_SERVICES_JSON_BASE64`; variável `ANDROID_KEY_ALIAS` | `prod`: os mesmos nomes e `GOOGLE_SERVICES_JSON_BASE64` (com aprovação obrigatória) |
| Onde as impressões estão registradas | App Android do Firebase de dev | App Android do Firebase de prod; cliente OAuth Android `540724368760-eubq…` do projeto `my-family-pal` |

Cópia de recuperação no Mac do responsável: `~/projects/.mfp-secrets/android/mfp-<env>-upload.jks` (pasta `700`, fora do repositório), senha no Keychain (`security find-generic-password -a mfp -s mfp-android-<env>-keystore-password -w`). Guardar também no gerenciador de senhas.

Build assinado local (conferência):

```bash
export MFP_PROD_SIGNING_STORE_FILE=~/projects/.mfp-secrets/android/mfp-prod-upload.jks MFP_PROD_SIGNING_KEY_ALIAS=mfp-prod-upload
export MFP_PROD_SIGNING_STORE_PASSWORD="$(security find-generic-password -a mfp -s mfp-android-prod-keystore-password -w)" MFP_PROD_SIGNING_KEY_PASSWORD="$MFP_PROD_SIGNING_STORE_PASSWORD"
./gradlew :app:bundleProdRelease
```

## 3. Workflow `android-release.yml`

- **dev:** roda em todo merge na `main` que toca `codigo/apps/app-android/**` e por execução manual (`target: dev`, notas opcionais). Gera `devRelease` com `versionCode` = número da execução, confere a assinatura e envia ao App Distribution (grupo `dev-testers`).
- **prod:** só manual (`target: prod`) na `main`, com aprovação do Environment `prod` (DEC-455). Antes de assinar, roda `PasswordLoginInProdTest` (o login por e-mail e senha é o mesmo de dev, atrás dos toggles de prod, `RN-IDF-SENHA-011`). Gera o AAB `prodRelease` (artefato por 30 dias, para a Play Console, cujo envio ainda é manual, EP-23) e o APK `prodRelease`, ambos assinados com a chave de upload de prod e conferidos pelo `verificar-sem-mock --env prod`; o APK vai ao App Distribution do projeto `my-family-pal`, grupo `prod-testers`. Quando o Play App Signing existir, quem tem esse APK desinstala antes de instalar pela Play Store (certificados diferentes).
- Acesso ao Firebase pela Workload Identity Federation, com as mesmas variáveis em cada Environment (`GCP_WIF_PROVIDER`, `GCP_APP_DISTRIBUTION_SA`, `FIREBASE_ANDROID_APP_ID`):

| | `dev` | `prod` |
|---|---|---|
| `GCP_WIF_PROVIDER` | `projects/969619362715/locations/global/workloadIdentityPools/github/providers/my-family-pal` | `projects/540724368760/locations/global/workloadIdentityPools/github/providers/my-family-pal` |
| `GCP_APP_DISTRIBUTION_SA` | `mfp-ci-app-distribution@my-family-pal-dev.iam.gserviceaccount.com` | `mfp-ci-app-distribution@my-family-pal.iam.gserviceaccount.com` |
| `FIREBASE_ANDROID_APP_ID` | `1:969619362715:android:da80dc44901db89e75473e` | `1:540724368760:android:e36a18feb8d8803cbbe48d` |

O provedor de prod aceita só tokens do repositório `titsch-guilherme/my-family-pal` no Environment `prod` (condição `assertion.repository == 'titsch-guilherme/my-family-pal' && assertion.environment == 'prod'`), e a conta de serviço tem só o papel `roles/firebaseappdistro.admin` no projeto. Criados em 2026-12-14 com o sim do responsável, junto com o grupo `prod-testers` (os 3 testadores do `dev-testers`) e as variáveis do Environment `prod`.

## 3a. iOS (`scripts/distribute.sh`)

O iOS não tem job na CI: builds de loja rodam no Mac do responsável (ADR-0036, ADR-0044). Depende do **Apple Developer Program pago** (EP-23): o Firebase App Distribution só aceita iOS assinado ad hoc (ou de empresa), e o Personal Team gratuito da DEC-200 não assina ad hoc. Até lá o iOS de dev segue pelo `run-on-mac.sh`.

Uma vez, com a conta paga:

1. Entrar com o Apple ID da conta em Xcode > Settings > Accounts e anotar o Team ID.
2. Registrar os aparelhos dos testadores em developer.apple.com > Devices (UDID). Cada testador pode mandar o seu pelo convite do App Distribution ("Registrar aparelho" no App Tester), e o console do Firebase exporta a lista para importar no portal da Apple. Um aparelho novo só instala depois de entrar no perfil, ou seja, depois de um novo envio.
3. Nos dois projetos Firebase, conferir que os grupos `dev-testers` e `prod-testers` existem.

A cada envio (precisa de `firebase login`):

```bash
MFP_DISTRIBUTION_TEAM=<team id> codigo/apps/app-ios/scripts/distribute.sh dev "notas da versão"
MFP_DISTRIBUTION_TEAM=<team id> codigo/apps/app-ios/scripts/distribute.sh prod "notas da versão"
```

O script gera o projeto sem o overlay do Personal Team (com Associated Domains), arquiva o esquema `MyFamilyPal-Dev` ou `-Prod` com número de build `AAAAMMDDhhmm`, exporta ad hoc (`release-testing`, assinatura automática; o Xcode cria e renova o perfil), roda o `verificar-sem-mock` no `.ipa`, em prod recusa o binário que tiver a chave `auth_password_sign_in_ui_enabled` (o login de teste só compila no Dev), lista os aparelhos do perfil e envia ao grupo do ambiente. `--no-upload` para antes do envio. Para a loja, prod segue depois para o TestFlight (pendência da seção 6).

## 4. Testadores

Grupo `dev-testers` no App Distribution do projeto de dev e `prod-testers` no de prod. Para convidar alguém (recebe o convite por e-mail e instala pelo app Firebase App Tester no Android, ou pelo perfil do App Tester no iOS):

```bash
firebase appdistribution:testers:add --project my-family-pal-dev --group-alias dev-testers <email>
firebase appdistribution:testers:add --project my-family-pal --group-alias prod-testers <email>
```

Lembrete: o login em `dev` só aceita contas Google na allowlist `/mfp/dev/auth/allowed-emails` (`07-devops/ambientes`). Quem testa precisa estar nos dois lugares.

## 5. Tela de consentimento OAuth de prod

Projeto `my-family-pal`, Google Auth Platform: nome "My Family Pal", página inicial `https://my-family-pal.com/`, privacidade `https://my-family-pal.com/privacy/`, termos `https://my-family-pal.com/terms/`, domínios autorizados `mfp-prod-auth.auth.us-east-1.amazoncognito.com` e `my-family-pal.com`, sem logo e só escopos básicos (`openid`, `email`, `profile`), então a publicação não pede verificação do Google. Publicada em produção em 2026-12-13 (Audience → "In production"), com o ok do responsável. Enquanto a landing de prod não estiver no ar, as URLs acima não respondem; isso não bloqueia a publicação, mas bloqueia uma eventual verificação de marca.

## 6. Pendências (backlog EP-23)

- Play Console: criar o app `com.myfamilypal.app`, ativar o Play App Signing com a chave de upload de prod e registrar o SHA-1/SHA-256 do certificado de app signing no Firebase de prod, num segundo cliente OAuth Android e no `assetlinks.json` de prod.
- `assetlinks.json` de dev e prod com as impressões da tabela da seção 2 (App Links do convite, ADR-0023).
- R8 (minify) no release, com regras e envio do mapping ao Crashlytics.
- iOS: tudo o que depende da conta Apple Developer (EP-23): o envio ao App Distribution da seção 3a, o TestFlight e o App Store Connect.
