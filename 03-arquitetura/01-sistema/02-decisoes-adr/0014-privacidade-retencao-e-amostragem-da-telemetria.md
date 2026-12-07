---
id: ADR-0014
status: aprovado
deriva_de: [02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade, 02-requisitos-nao-funcionais/01-sistema/observabilidade, 02-requisitos-nao-funcionais/01-sistema/custos]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, api-agente, servicos-cqrs]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0014 — Privacidade, retenção e amostragem da telemetria

## Contexto
O produto lida com dados de saúde e conversas com um assistente de IA (LGPD). Telemetria sem controle vira repositório paralelo de dados pessoais e fonte de custo imprevisível. Padrões em [`padroes-obrigatorios.md`](../08-observabilidade-e-feature-toggles/padroes-obrigatorios.md).

## Decisão
1. **Sem dados pessoais ou de saúde em telemetria** (logs, spans, métricas, RUM, Crashlytics, Analytics, flags): apenas ids pseudonimizados (HMAC por ambiente); conteúdo de mensagens do assistente não é logado em produção. Allowlist de campos e redação na origem; Data Protection do CloudWatch como segunda barreira em prod.
2. **Retenção curta por padrão:** logs de aplicação 14 dias em `dev` e 30 dias em `prod` (RNF-CUSTOS-007); logs de alto volume 3-14 dias (classe Infrequent Access); todo log group com retenção definida por IaC e política que bloqueia o pipeline; auditoria em `mfp-security` com retenção a definir (proposta: 1 ano).
3. **Amostragem:** `dev` 100%; `prod` X-Ray 1 req/s + 10% (RNF-CUSTOS-007), erros sempre; `api-agente` 100% enquanto o volume for baixo; RUM 100% de sessões com erro e 10-100% das demais; erros sempre geram log com `trace_id`.
4. **Cardinalidade e custo:** dimensões de métricas restritas; alarme de orçamento e de volume de logs.

## Alternativas consideradas
| Opção | Prós | Contras | Motivo |
|---|---|---|---|
| Retenção longa/indefinida (padrão CloudWatch) | Mais histórico | Custo e risco de privacidade | Rejeitada |
| Logar payload completo em dev | Depuração fácil | Hábito vaza para prod | Rejeitada; usar flag temporária com expiração e dados sintéticos |
| Apenas blocklist de campos | Simples | Vaza campos novos | Allowlist escolhida |

## Consequências
- Depuração depende de `trace_id`, ids pseudonimizados e métricas; cenários que exijam conteúdo precisam de dados sintéticos ou consentimento.
- Testes automatizados de redação entram no pipeline; revisão de PR verifica campos novos.
- Prazos e base legal finais dependem do RNF de privacidade/conformidade.

## Evolução decidida (2026-12-07)

Com o **Google Analytics 4 nos frontends web** ([ADR-0012, evolução](0012-monitoramento-mobile-e-web.md#evolução-decidida-2026-12-07)), a telemetria passa a ter mais um terceiro (Google) fora da AWS, além do Firebase no mobile. As regras desta decisão valem para ele, com três acréscimos:

1. **Base legal = consentimento:** GA4 (e Firebase Analytics) só coletam depois do aceite (Consent Mode v2, padrão `denied`); Crashlytics, Performance e RUM seguem como telemetria técnica, sem dados pessoais.
2. **Mais restritivo que o item 1:** no GA4 não vão nem ids pseudonimizados (User-ID desligado); só nomes de evento e parâmetros da allowlist. Sessões de **menores** não carregam o GA4.
3. **Retenção e transferência:** retenção da propriedade GA4 no mínimo (2 meses); dados ficam no Google (EUA), o que para usuários brasileiros é transferência internacional (LGPD art. 33) e precisa constar na política de privacidade ([RNF de privacidade e conformidade](../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md)).

Com a região primária em `us-east-1` ([ADR-0002](0002-regiao-aws-primaria.md)), toda a telemetria AWS também fica nos EUA; o tratamento de transferência internacional é o mesmo para dados de aplicação e de telemetria.
