---
id: CODIGO-PACOTES-WEB-CONSENT
status: rascunho
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/consentimento-de-cookies, ADR-0012]
afeta: [landing-page, web-app]
atualizado: 2026-12-08
---

# `@mfp/web-consent`

Consentimento de cookies compartilhado pela landing-page e pelo web-app (RF-LND-COOKIES-001..006). A escolha fica num cookie primário `mfp_consent` (`Path=/`, `SameSite=Lax`, 12 meses, versão das finalidades), então quem decidiu na landing não vê o aviso de novo em `/app` e vice-versa (RF-LND-COOKIES-005). O Google Analytics 4 só é carregado depois do "Aceitar", em modo de consentimento, com `send_page_view: false` e páginas enviadas pelo modelo de rota (sem tokens). Retirar o consentimento para a medição e apaga os cookies `_ga*`.

## API

| Export | Papel |
|---|---|
| `ConsentChoice`, `ConsentStatus`, `decide(status, now)` | escolha (`accepted`/`rejected`), data e versão das finalidades |
| `CONSENT_COOKIE`, `PURPOSES_VERSION`, `CONSENT_MAX_AGE_SECONDS` | nome, versão e validade (12 meses) |
| `serializeChoice`, `parseChoice`, `isChoiceCurrent`, `analyticsAllowed` | formato `1\|accepted\|<ISO>`; vencida ou de outra versão = sem escolha |
| `ConsentStore`, `createCookieConsentStore(document, { secure })`, `createMemoryConsentStore()` | leitura e gravação da escolha |
| `readCookie`, `cookieString` | utilitários de cookie primário |
| `Analytics`, `noopAnalytics`, `createGa4Analytics(id, { window, document })`, `isMeasurementId` | porta de medição; o adaptador GA4 injeta `gtag.js` só em `enable()` |

O id de medição vem da flag `ga4.measurementId` do `config.json` de cada ambiente; sem ele a medição fica desligada mesmo com consentimento.

Testes: `pnpm --filter @mfp/web-consent test`.
