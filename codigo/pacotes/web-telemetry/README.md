---
id: CODIGO-PACOTES-WEB-TELEMETRY
status: rascunho
deriva_de: [ADR-0012, ADR-0014, 03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles, 03-arquitetura/01-sistema/09-modulos-e-camadas]
afeta: [web-app, web-admin-app, landing-page]
atualizado: 2026-12-07
---

# `@mfp/web-telemetry`

Porta de telemetria dos frontends web. Adaptadores: no-op, console (dev) e CloudWatch RUM (ADR-0012) por meio de um cliente injetado. **Sem dados pessoais** (ADR-0014): atributos são saneados antes de sair e erros são enviados só com metadados.

## API — `@mfp/web-telemetry`

| Export | Papel |
|---|---|
| `Telemetry` (porta) | `event(name, attrs?)`, `error(error, attrs?)`, `pageView(routeTemplate, attrs?)`, `measure(name, value, attrs?)` |
| `TelemetryAttributes` | `Record<string, string \| number \| boolean>` |
| `noopTelemetry`, `combineTelemetry(...sinks)` | padrão e fan-out (falha de um destino não afeta os outros) |
| `createConsoleTelemetry({ console?, context? })` | dev: escreve o que iria para o RUM, já saneado |
| `createRumTelemetry(client: RumClientLike, { context?, eventPrefix? = 'mfp.' })` | `RumClientLike = { recordEvent(type, data), recordError(err), recordPageView(page) }` (subconjunto de `AwsRum` do `aws-rum-web`; o SDK não é dependência deste pacote) |
| `sanitizeAttributes(attrs)` | remove chaves sensíveis (nome, e-mail, token, saúde, mensagem...) e valores com cara de e-mail/JWT; trunca strings em 120 |
| `sanitizeUrl(url)` | tira query/hash e mascara segmentos com cara de id/token |
| `describeError(error)` | `{ name, kind?, status?, code? }` — nunca a mensagem |

Use `toRouteTemplate` de `@mfp/web-navigation` para `pageView`.

## API — `@mfp/web-telemetry/react`

`TelemetryProvider({ telemetry })`, `useTelemetry()` (sem provider devolve o no-op).

## Espaço para o RUM

`@mfp/web-runtime` escolhe o destino por `config.telemetry.sink` (`none` | `console` | `rum`). Com `rum`, o app criará o `AwsRum` (app monitor por app/ambiente via IaC, amostragem `config.telemetry.sampleRate`) e passará a `createRumTelemetry`. A dependência `aws-rum-web` e o app monitor ainda não existem: hoje `rum` resulta em no-op.

Testes: `pnpm --filter @mfp/web-telemetry test`.
