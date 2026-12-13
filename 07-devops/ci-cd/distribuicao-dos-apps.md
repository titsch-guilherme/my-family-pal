---
id: DEVOPS-DISTRIBUICAO-APPS
status: proposto
deriva_de: [03-arquitetura/01-sistema/02-decisoes-adr/0057-distribuicao-e-assinatura-dos-apps.md, 03-arquitetura/01-sistema/02-decisoes-adr/0051-variantes-mock-dev-prod-dos-apps-nativos.md]
afeta: [app-android, app-ios, .github/workflows/android-release.yml]
atualizado: 2026-12-13
---

# Distribuição dos apps e assinatura de release

Runbook do [ADR-0057](../../03-arquitetura/01-sistema/02-decisoes-adr/0057-distribuicao-e-assinatura-dos-apps.md). Tudo aqui é público por natureza (ids de app, impressões de certificado); segredos ficam só nos GitHub Environments e no Mac do responsável.

## 1. Apps no Firebase

| | dev (`my-family-pal-dev`) | prod (`my-family-pal`) |
|---|---|---|
| Android | `1:969619362715:android:da80dc44901db89e75473e` (`com.myfamilypal.app.dev`) | `1:540724368760:android:e36a18feb8d8803cbbe48d` (`com.myfamilypal.app`) |
| iOS | `1:969619362715:ios:5ba4fefa0391d83d75473e` (`com.myfamilypal.app.dev`) | `1:540724368760:ios:7b40e5cdab421fb0bbe48d` (`com.myfamilypal.app`) |
| Configuração no código | `codigo/apps/app-android/app/src/dev/google-services.json`, `codigo/apps/app-ios/Firebase/Dev/GoogleService-Info.plist` | `.../src/prod/google-services.json`, `.../Firebase/Prod/GoogleService-Info.plist` |

Os arquivos de **dev** são versionados. Os de **prod** não (repositório público; regra do template de PR): localmente, `codigo/apps/scripts/firebase-config.sh prod` baixa os dois (precisa de `firebase login`); na CI, o job `prod` escreve o `google-services.json` a partir do segredo `GOOGLE_SERVICES_JSON_BASE64` do Environment `prod`. As chaves de API desses arquivos já vêm restritas às APIs do Firebase. A variante `mock` não tem app no Firebase.

## 2. Chaves de assinatura (Android)

| | dev | prod |
|---|---|---|
| Alias | `mfp-dev-upload` | `mfp-prod-upload` |
| SHA-1 | `27:E9:73:AE:17:86:A7:69:30:7B:0C:AB:34:4B:B0:77:AA:07:E4:60` | `AB:EC:33:65:14:AA:A1:D1:C9:DE:E8:79:C2:36:F2:E4:2C:68:65:90` |
| SHA-256 | `E2:1F:62:F7:E2:AE:8A:F3:FE:12:EA:B2:3A:93:15:0A:A3:2C:F4:CA:E9:6A:31:A6:AF:C8:58:E5:29:85:BF:86` | `37:50:F8:C2:E5:F6:E9:D0:6B:D4:13:83:28:CE:BC:B5:E5:90:05:90:9D:51:AE:D2:94:FC:8D:A0:26:A7:C3:6D` |
| GitHub Environment | `dev`: segredos `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`; variável `ANDROID_KEY_ALIAS` | `prod`: os mesmos nomes e `GOOGLE_SERVICES_JSON_BASE64` (com aprovação obrigatória) |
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
- **prod:** só manual (`target: prod`) na `main`, com aprovação do Environment `prod`. Gera o AAB `prodRelease` assinado e guarda como artefato por 30 dias. O envio à Play Console ainda é manual (EP-23).
- Acesso ao Firebase pela Workload Identity Federation: variáveis do Environment `dev` `GCP_WIF_PROVIDER` (`projects/969619362715/locations/global/workloadIdentityPools/github/providers/my-family-pal`), `GCP_APP_DISTRIBUTION_SA` (`mfp-ci-app-distribution@my-family-pal-dev.iam.gserviceaccount.com`) e `FIREBASE_ANDROID_APP_ID`.

## 4. Testadores

Grupo `dev-testers` no App Distribution do projeto de dev. Para convidar alguém (recebe o convite por e-mail e instala pelo app Firebase App Tester):

```bash
firebase appdistribution:testers:add --project my-family-pal-dev --group-alias dev-testers <email>
```

Lembrete: o login em `dev` só aceita contas Google na allowlist `/mfp/dev/auth/allowed-emails` (`07-devops/ambientes`). Quem testa precisa estar nos dois lugares.

## 5. Tela de consentimento OAuth de prod

Projeto `my-family-pal`, Google Auth Platform: nome "My Family Pal", página inicial `https://my-family-pal.com/`, privacidade `https://my-family-pal.com/privacy/`, termos `https://my-family-pal.com/terms/`, domínios autorizados `mfp-prod-auth.auth.us-east-1.amazoncognito.com` e `my-family-pal.com`, sem logo e só escopos básicos (`openid`, `email`, `profile`), então a publicação não pede verificação do Google. Publicar em Audience → "Publish app". Enquanto a landing de prod não estiver no ar, as URLs acima não respondem; isso não bloqueia a publicação, mas bloqueia uma eventual verificação de marca.

## 6. Pendências (backlog EP-23)

- Play Console: criar o app `com.myfamilypal.app`, ativar o Play App Signing com a chave de upload de prod e registrar o SHA-1/SHA-256 do certificado de app signing no Firebase de prod, num segundo cliente OAuth Android e no `assetlinks.json` de prod.
- `assetlinks.json` de dev e prod com as impressões da tabela da seção 2 (App Links do convite, ADR-0023).
- R8 (minify) no release, com regras e envio do mapping ao Crashlytics.
- iOS: tudo o que depende da conta Apple Developer (EP-23).
