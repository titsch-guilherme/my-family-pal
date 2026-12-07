---
id: ADR-0012
status: aprovado
deriva_de: [02-requisitos-nao-funcionais/01-sistema/observabilidade, 02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade, 02-requisitos-nao-funcionais/01-sistema/desempenho]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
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
- Custo estimado: US$ 0 (Firebase) + ~US$ 0-5/mês de RUM no cenário de referência (+ US$ 0 de GA4, ver evolução abaixo).

## Evolução decidida (2026-12-07)

Na aprovação da observabilidade, o responsável pediu **Google Analytics 4 (GA4) nos frontends web** (`landing-page`, `web-app` e `web-admin-app`), com consentimento. A decisão original continua: o GA4 **soma** ao CloudWatch RUM, não o substitui.

**Papel de cada ferramenta (não são redundantes):**

| Ferramenta | Pergunta que responde | Sinais |
|---|---|---|
| **GA4** | Produto, marketing e funil: de onde vem o visitante e onde ele desiste | Aquisição na landing (origem/campanha, cliques nos CTAs e nas lojas), conversão até login/instalação, abertura do convite (`/invite/*`), uso de funcionalidades no `web-app` por nome de evento |
| **CloudWatch RUM** | Desempenho e erros técnicos | Web Vitals (LCP, INP, CLS), erros JS, chamadas HTTP, correlação com o backend via X-Ray (`traceparent`) |

**Regras (complementam o [ADR-0014](0014-privacidade-retencao-e-amostragem-da-telemetria.md) e os [padrões obrigatórios](../08-observabilidade-e-feature-toggles/padroes-obrigatorios.md#5-dados-pessoais-e-de-saúde-fora-da-telemetria)):**

1. **Consentimento primeiro.** Consent Mode v2 com padrão `denied` para `analytics_storage`, `ad_storage`, `ad_user_data` e `ad_personalization`; o script do GA4 só é carregado depois do aceite no banner de consentimento (modo "básico": nenhum ping antes do aceite). Recusar é tão fácil quanto aceitar; a escolha pode ser revista no rodapé/perfil.
2. **Sem dados pessoais, de saúde ou de menores** nos eventos e parâmetros: sem e-mail, nome, `user_id`/`familyId` (nem pseudonimizado; o recurso User-ID do GA4 fica desligado), medidas, alimentos, metas ou texto livre. Eventos e parâmetros vêm de uma **allowlist tipada** no código.
3. **URLs normalizadas:** `page_view` manual com a rota-modelo (ex.: `/invite/*`, `/app/menu/:id`), sem query string, tokens de convite ou IDs.
4. **Configuração da propriedade:** Google signals, personalização de anúncios e compartilhamento de dados com o Google desligados; coleta de dados granulares de localização e dispositivo desligada; retenção de dados no mínimo (2 meses). O GA4 não registra IP.
5. **Menores:** sessões de usuário menor (PQ-026) **não carregam o GA4** (o `web-app` decide a partir do perfil, antes de inicializar o adaptador). Evita coleta de dados de crianças (COPPA, leis estaduais dos EUA, LGPD art. 14).
6. **Por ambiente:** uma propriedade GA4 para `dev` e outra para `prod` (IDs de medição na configuração de cada ambiente, nunca no código). Em `prod`, um fluxo de dados para `my-family-pal.com` (landing + `/app`, diferenciados por um parâmetro `app_name`) para medir o funil sem cross-domain; o `web-admin-app` usa um fluxo separado (ver pergunta abaixo).
7. **Desligável:** ID de medição vazio = GA4 desligado (configuração de build/runtime via `@mfp/web-config`; a landing não tem flags dinâmicas). No `web-app` há também um kill switch operacional (ver [`feature-toggles.md`](../08-observabilidade-e-feature-toggles/feature-toggles.md)).

**Impactos:**

- **Código:** adaptador GA4 atrás da porta de telemetria (`@mfp/web-telemetry`, módulo `telemetry` de [`09-modulos-e-camadas`](../09-modulos-e-camadas/README.md); hexagonal, [ADR-0032](0032-frontends-web-react-hexagonal-e-microfrontends.md)). No `web-app` só o shell inicializa o GA4; os remotes chamam a porta (`trackEvent`), nunca o `gtag`. Carregar `gtag.js` direto, sem container do Google Tag Manager (menos script de terceiro alterável fora do repositório).
- **CSP** dos três frontends (headers do CloudFront, [ADR-0004](0004-frontends-estaticos-s3-cloudfront.md)): `script-src https://www.googletagmanager.com`; `connect-src`/`img-src https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com`.
- **Privacidade:** a política de privacidade e a de cookies citam o GA4 (Google como terceiro; dados processados nos EUA = transferência internacional para usuários brasileiros, LGPD art. 33); banner de consentimento com a mesma linguagem nas três aplicações (`05-design`).
- **Custo:** GA4 padrão é gratuito (GA4 360 é pago e não é necessário).

**Pergunta nova (para governança):** o `web-admin-app` (uso interno, poucos administradores) precisa mesmo de GA4? Proposta: **sim, por decisão do responsável, mas com eventos mínimos** (páginas e ações administrativas por nome, sem IDs dos registros consultados), em fluxo/propriedade separada para não misturar uso interno com o funil do produto.
