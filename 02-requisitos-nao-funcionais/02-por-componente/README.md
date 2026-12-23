---
id: RNF-COMPONENTES-INDICE
status: aprovado
deriva_de: [02-requisitos-nao-funcionais/README, 02-requisitos-nao-funcionais/01-sistema/README]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, api-agente, servicos-cqrs]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---
# 02-por-componente

RNF específicos de cada componente. Um `README.md` por componente, com tabela de requisitos (ID `RNF-<COMPONENTE>-<ATRIBUTO>-NNN`, métrica, meta proposta, verificação, `restringe`). Regra: só igualam ou restringem os RNF de [`../01-sistema/`](../01-sistema/README.md).

| Componente | Prefixo | Resumo |
|---|---|---|
| [app-android](app-android/README.md) | `RNF-ANDROID` | minSdk 30, foldables/tablets, Crashlytics, tamanho, cold start |
| [app-ios](app-ios/README.md) | `RNF-IOS` | iOS 26, iPad/multitarefa, Dynamic Type |
| [web-app](web-app/README.md) | `RNF-WEB` | `my-family-pal.com/app`, Core Web Vitals, SPA estática |
| [web-admin-app](web-admin-app/README.md) | `RNF-ADMIN` | `admin.my-family-pal.com`, MFA com passkey, acesso restrito, API de gestão |
| [mcp-backoffice](mcp-backoffice/README.md) | `RNF-MCPBKO` | Servidor MCP do backoffice: token do operador, paridade, confirmação em duas etapas (proposto, 2026-12-13) |
| [mcp-membros](mcp-membros/README.md) | `RNF-MCPMEM` | Servidor MCP para membros: liberação individual, token próprio, aceite, confirmação (aprovado, 2026-12-23) |
| [landing-page](landing-page/README.md) | `RNF-LANDING` | SEO, LCP, acessibilidade, pré-renderização |
| [api-agente](api-agente/README.md) | `RNF-AGENTE` | Capacidades do usuário, confirmação, custo/tokens, [segurança do agente](api-agente/seguranca-do-agente/README.md) |
| [servicos-cqrs](servicos-cqrs/README.md) | `RNF-CQRS` | Latência, idempotência, consistência eventual, autorização |
