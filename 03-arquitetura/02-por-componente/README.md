---
id: ARQ-POR-COMPONENTE
status: proposto
deriva_de: [03-arquitetura/README.md, 03-arquitetura/01-sistema/01-contexto-e-visao-geral]
afeta: [landing-page, web-app, web-admin-app, app-android, app-ios, api-agente, servicos-cqrs]
atualizado: 2026-12-07
---

# Arquitetura por componente

Arquitetura interna de cada componente: stack, camadas/módulos, autenticação, comunicação com o back-end, offline/cache, observabilidade e onde fica o código. Decisões que afetam mais de um componente ficam em `01-sistema/` (e ADRs); a ficha operacional fica em `04-componentes/<c>/`.

| Componente | Arquitetura | Ficha | Código | ADRs principais |
|---|---|---|---|---|
| `landing-page` | [`landing-page/`](landing-page/README.md) | `04-componentes/landing-page/` | `codigo/apps/landing-page` | 0004, 0021, 0023 |
| `web-app` | [`web-app/`](web-app/README.md) | `04-componentes/web-app/` | `codigo/apps/web-app` | 0004, 0015, 0021, 0023 |
| `web-admin-app` | [`web-admin-app/`](web-admin-app/README.md) | `04-componentes/web-admin-app/` | `codigo/apps/web-admin-app` | 0003, 0004, 0015, 0021 |
| `app-android` | [`app-android/`](app-android/README.md) | `04-componentes/app-android/` | `codigo/apps/app-android` | 0015, 0022, 0023, 0025–0029 |
| `app-ios` | [`app-ios/`](app-ios/README.md) | `04-componentes/app-ios/` | `codigo/apps/app-ios` | 0015, 0022, 0023, 0025–0029 |
| `api-agente` | [`api-agente/`](api-agente/README.md) | `04-componentes/api-agente/` | `codigo/servicos/api-agente` | 0007, 0016, 0017, 0024 |
| `servicos-cqrs` | [`servicos-cqrs/`](servicos-cqrs/README.md) | `04-componentes/servicos-cqrs/` | `codigo/servicos/servicos-cqrs/<servico>` | 0006, 0016, 0018, 0019, 0020 |

Todos os componentes seguem os padrões obrigatórios de observabilidade em [`../01-sistema/08-observabilidade-e-feature-toggles/`](../01-sistema/08-observabilidade-e-feature-toggles/README.md).
