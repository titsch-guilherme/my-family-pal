---
id: CODIGO-PACOTES
status: rascunho
deriva_de: [codigo/README, ADR-0030]
afeta: [codigo]
atualizado: 2026-12-07
---

# pacotes

Bibliotecas compartilhadas por mais de um componente. Não são componentes implantáveis; por isso não têm ficha própria em `04-componentes` e são documentadas pelo ADR que as criou.

| Pasta | Conteúdo | Decisão | Consumidores |
|---|---|---|---|
| `design-tokens/` | Configuração e templates do Style Dictionary. Lê `05-design/design-system/tokens/tokens.json` e gera CSS, Kotlin/Compose e Swift no build | [ADR-0025](../../03-arquitetura/01-sistema/02-decisoes-adr/0025-tokens-como-fonte-unica-e-geracao-com-style-dictionary.md) | todos os apps |
| `ui-web/` | Biblioteca React `@mfp/ui` sobre `mfp-components.css` | [ADR-0026](../../03-arquitetura/01-sistema/02-decisoes-adr/0026-componentes-nativos-tematizados-por-plataforma.md) | web-app, web-admin-app, landing-page |

Os módulos de design system nativos ficam dentro de cada app (`codigo/apps/app-android`, `codigo/apps/app-ios`).
