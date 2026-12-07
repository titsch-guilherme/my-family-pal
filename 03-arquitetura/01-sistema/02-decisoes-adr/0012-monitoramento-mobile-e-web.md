---
id: ADR-0012
status: proposto
deriva_de: [02-requisitos-nao-funcionais/01-sistema/observabilidade, 02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade, 02-requisitos-nao-funcionais/01-sistema/desempenho]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page]
atualizado: 2026-12-07
---

# ADR-0012 — Monitoramento de mobile e frontends web

## Contexto
Apps nativos (Kotlin, Swift) e frontends React servidos de S3/CloudFront. Prioridade: custo mínimo, nativo AWS onde possível e Firebase no mobile. Dados de saúde exigem cuidado (LGPD). Detalhes em [`../08-observabilidade-e-feature-toggles/README.md`](../08-observabilidade-e-feature-toggles/README.md).

## Decisão
- **Mobile (Android e iOS):** Firebase **Crashlytics** e **Performance Monitoring** (sem custo); **Analytics** somente com consentimento, sem ID de publicidade e sem dados de saúde (pergunta em aberto ao responsável). dSYM/mapping enviados pelo CI. Cliente HTTP injeta `traceparent`; `last_trace_id` como chave do Crashlytics.
- **Web (landing, web-app, web-admin-app):** **Amazon CloudWatch RUM** (um app monitor por app/ambiente, via IaC), com amostragem configurável e normalização de URLs com token; **CloudWatch Synthetics** para disponibilidade.
- Sentry fica como alternativa documentada caso Crashlytics ou RUM sejam insuficientes.

## Alternativas consideradas
| Opção | Prós | Contras | Motivo |
|---|---|---|---|
| Firebase (mobile) | Sem custo; padrão de mercado; SDK nativo | Dados no Google; consentimento | Escolhida |
| Sentry (mobile/web) | DX excelente, source maps | Plano gratuito de 1 usuário/5 mil erros; Team ~US$ 26/mês | Plano B |
| CloudWatch RUM (web) | Nativo AWS, US$ 1/100 mil eventos, correlação X-Ray | Menos recursos de triagem de erros | Escolhida |
| Datadog RUM/Honeycomb | Completos | Custo, lock-in | Descartadas |
| Sem RUM na landing | US$ 0 | Sem dados de Web Vitals/SEO | Usar RUM com amostragem baixa |

## Consequências
- Mobile depende de projeto Firebase por ambiente (`dev`, `prod`); Remote Config é tratado em ADR-0013.
- Política de privacidade do app deve citar Crashlytics/Performance/Analytics.
- Custo estimado: US$ 0 (Firebase) + ~US$ 0-5/mês de RUM no cenário de referência.
