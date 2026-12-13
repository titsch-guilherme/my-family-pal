---
id: ADR-0057
status: aprovado
deriva_de: [ADR-0012, ADR-0015, ADR-0036, ADR-0051, 07-devops/ambientes]
afeta: [app-android, app-ios, .github/workflows, 07-devops/ci-cd, 07-devops/ambientes]
atualizado: 2026-12-13
aprovado_em: 2026-12-13   # responsável, na thread: "Vamos usar o app Distribution do firebase para fazer a distribuição da app de dev [...] Deixe as app android pronta para subir em prod, com chave de assinatura correta na CI"
---

# ADR-0057 — Distribuição da variante dev pelo Firebase App Distribution e assinatura de release na CI

## Contexto

- O ADR-0036 manda os builds de loja rodarem **localmente**, com a chave de upload fora do repositório, e a distribuição ser manual (faixa interna da Play Console e TestFlight). A pergunta 4 de [`07-devops/ambientes`](../../../07-devops/ambientes/README.md#perguntas-em-aberto) deixava em aberto o Firebase App Distribution para a variante dev.
- O ADR-0051 criou as variantes `mock`, `dev` e `prod`. `dev` é a que fala com o backend AWS de dev e entra pelo Google via Cognito.
- O ADR-0012 escolheu o Firebase (Crashlytics) para os apps, com um projeto por ambiente (`my-family-pal-dev` e `my-family-pal`), mas o SDK ainda não estava nos apps.
- O responsável decidiu (2026-12-13): a variante dev vai para os testadores pelo **Firebase App Distribution**; o Android fica pronto para prod com a **chave de assinatura correta na CI**; o iOS fica preparado até onde dá sem conta Apple Developer.

## Decisão

1. **Canal de dev:** `devRelease` (Android) é distribuído pelo Firebase App Distribution do projeto `my-family-pal-dev`, grupo `dev-testers`. O iOS entra no mesmo canal quando houver conta Apple (build ad hoc ou TestFlight; ver backlog EP-23).
2. **Assinatura de release na CI (Android):** uma **chave de upload por ambiente** (`mfp-dev-upload` e `mfp-prod-upload`, RSA 4096, PKCS12). O keystore e a senha ficam só nos segredos do GitHub Environment do ambiente (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`; variável `ANDROID_KEY_ALIAS`) e, como cópia de recuperação, no Mac do responsável fora do repositório. O Gradle lê `MFP_<ENV>_SIGNING_*`; sem elas o release sai sem assinatura (serve para conferir o build, não para distribuir).
3. **Workflow `android-release.yml`** (runner Linux, sem emulador): todo merge na `main` que toca o app Android (ou execução manual) gera `devRelease` assinado e envia ao App Distribution. `prod` é só manual, na `main`, atrás da aprovação do Environment `prod`, e gera o AAB `prodRelease` assinado como artefato para a Play Console (Play App Signing; a chave de upload é a de prod).
4. **Acesso da CI ao Firebase sem chave:** Workload Identity Federation (pool `github`, provedor `my-family-pal`, condição `repository == titsch-guilherme/my-family-pal` e `environment == dev`) impersonando a conta de serviço `mfp-ci-app-distribution`, com o papel `roles/firebaseappdistro.admin` só no projeto de dev.
5. **SDK do Firebase só onde há backend real:** Crashlytics em `dev` e `prod` (Android: dependências `devImplementation`/`prodImplementation`, `google-services.json` em `src/dev` e `src/prod`; iOS: só o target `MyFamilyPal`, plist por configuração em `codigo/apps/app-ios/Firebase/<Dev|Prod>`). Os arquivos de configuração do Firebase não são versionados (carregam chaves de API e o repositório é público): vêm do segredo do Environment na CI e de `codigo/apps/scripts/firebase-config.sh dev|prod` no Mac. As chaves são restritas às APIs do Firebase e ao app (pacote e SHA-1 no Android, bundle id no iOS). `mock` não tem SDK nem configuração do Firebase (coerente com o ADR-0051). Analytics fica de fora até a decisão de consentimento (ADR-0012, EP-20).

Isto **substitui**, só para o Android, a parte do ADR-0036 e de [`07-devops/ci-cd` §3.4](../../../07-devops/ci-cd/README.md#34-apps-móveis-android-e-ios) que dizia que o build de loja e a assinatura são locais. Testes com emulador continuam locais.

## Alternativas consideradas

| Alternativa | Por que não |
|---|---|
| Uma chave de upload para dev e prod | Mistura ambientes; um vazamento em dev atingiria prod (segredos exclusivos por ambiente, `07-devops/ambientes`) |
| Conta de serviço com chave JSON no GitHub | Segredo de longa duração; WIF não guarda chave |
| Plugin Gradle do App Distribution | Mais uma dependência de build; o CLI do Firebase (versão fixa) faz o mesmo no workflow |
| Faixa interna da Play Console para dev | Exige conta e app na Play Console e não atende iOS no mesmo lugar |

## Consequências

- O SHA-1 e o SHA-256 das chaves de upload estão registrados nos apps Android do Firebase e o SHA-1 de prod no cliente OAuth Android de prod. Quando o app for criado na Play Console com Play App Signing, o certificado de **app signing** do Google também precisa entrar (Firebase, `assetlinks.json` e um segundo cliente OAuth Android, que aceita um SHA-1 por cliente). Registro em [`distribuicao-dos-apps`](../../../07-devops/ci-cd/distribuicao-dos-apps.md).
- Perder a chave de upload de prod não perde o app (o Play permite redefinir a chave de upload), mas a cópia de recuperação deve ir para o gerenciador de senhas do responsável.
- iOS: distribuição, certificados e perfis dependem da conta Apple Developer (EP-23).
