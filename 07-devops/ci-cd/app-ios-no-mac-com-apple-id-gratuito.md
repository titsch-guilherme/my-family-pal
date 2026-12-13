---
id: DEVOPS-APP-IOS-NO-MAC
status: proposto
deriva_de: [03-arquitetura/01-sistema/02-decisoes-adr/0051-variantes-mock-dev-prod-dos-apps-nativos.md, 03-arquitetura/01-sistema/02-decisoes-adr/0057-distribuicao-e-assinatura-dos-apps.md, 08-governanca/atas-e-decisoes/decisoes-de-implementacao.md]
afeta: [app-ios]
atualizado: 2026-12-13
---

# App iOS de dev no Mac com Apple ID gratuito

Como rodar a variante **Dev** do app iOS (login real pelo Cognito de dev com Google, API em `dev.my-family-pal.com`) no próprio Mac com chip Apple, como app de iPad ("Designed for iPad"), sem conta paga do Apple Developer Program (DEC-200). Também vale para o Simulador.

## Uma vez só

1. **Apple ID no Xcode:** Xcode > Settings > Accounts > **+** > Apple ID. Aparece o time "(Personal Team)".
2. **Firebase de dev:** `codigo/apps/scripts/firebase-config.sh dev` (precisa de `firebase login`). Gera `codigo/apps/app-ios/Firebase/Dev/GoogleService-Info.plist`, que não é versionado. O `run-on-mac.sh` roda isso sozinho se faltar.

## Instalar e abrir no Mac

```bash
codigo/apps/app-ios/scripts/run-on-mac.sh
```

O script acha o Personal Team nas preferências do Xcode (ou use `MFP_DEVELOPMENT_TEAM=<team id>`), gera o projeto com `project.personal-team.yml`, compila o esquema `MyFamilyPal-Dev` para `platform=macOS,variant=Designed for iPad` com assinatura automática, instala em `~/Applications/My Family Pal Dev.app` e abre. Depois disso o app abre pelo Launchpad, Spotlight ou Finder como qualquer outro.

**Pelo Xcode**, em vez do script: `MFP_DEVELOPMENT_TEAM=<team id> codigo/apps/app-ios/scripts/generate-project.sh`, abra `MyFamilyPal.xcodeproj`, escolha o esquema **MyFamilyPal-Dev** e o destino **My Mac (Designed for iPad)** e clique em Run.

## Reinstalar a cada 7 dias

O perfil de um Personal Team vale **7 dias**. Quando o app parar de abrir (ou antes), rode o `run-on-mac.sh` de novo: ele renova o perfil e reinstala. O fim de validade aparece na última linha da saída. Os dados do app (sessão no Keychain) ficam.

## O que muda em relação à CI e ao prod

- `project.personal-team.yml` só entra quando `MFP_DEVELOPMENT_TEAM` está definido no `generate-project.sh`. Sem ele, o projeto é o mesmo da CI. Bundle ids não mudam (`com.myfamilypal.app.dev`, que é o que a chave iOS do Firebase de dev aceita).
- O Personal Team não aceita a capacidade **Associated Domains**, então o target do app assinado assim fica sem entitlements: **links de convite abrem o navegador, não o app**. Para testar convite por link, use o Simulador ou o build de dev assinado pela conta paga (EP-23).
- A extensão de widgets (Live Activity) também é assinada pelo Personal Team; Live Activity não aparece no Mac.

## Simulador

```bash
cd codigo/apps/app-ios && scripts/generate-project.sh
xcodebuild -project MyFamilyPal.xcodeproj -scheme MyFamilyPal-Dev -destination 'generic/platform=iOS Simulator' \
  -derivedDataPath ~/projects/.mfp-tools/derived/ios-dev build
xcrun simctl install booted ~/projects/.mfp-tools/derived/ios-dev/Build/Products/Dev-iphonesimulator/"My Family Pal Dev.app"
xcrun simctl launch booted com.myfamilypal.app.dev
```

No Simulador não há assinatura nem limite de 7 dias, e os links de convite funcionam.

## Problemas conhecidos

| Sintoma | Causa e saída |
|---|---|
| "The application cannot be opened because it has an incorrect executable format" | O `.app` foi aberto sem o invólucro. O app de iPad no Mac precisa de `Wrapper/<app>` e do link `WrappedBundle`; o `run-on-mac.sh` monta isso |
| "No team in Xcode" | Falta o Apple ID no Xcode (passo 1) |
| Erro de assinatura citando Associated Domains | O projeto foi gerado sem `MFP_DEVELOPMENT_TEAM`; gere de novo com ele |
| Erro de bundle id indisponível | Outro time já registrou o id; não troque o bundle (a chave do Firebase é restrita a ele), fale com o responsável |
