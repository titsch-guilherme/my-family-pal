---
id: ADR-0026
status: aprovado
deriva_de: [AGENTS.md (invariantes 1 e 2), 05-design/design-system/componentes/README, 05-design/design-system/plataformas]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0026 — Componentes nativos de cada plataforma, tematizados pelos tokens

## Contexto

O design system passa a ter uma base de componentes (`05-design/design-system/componentes/`), com prévia em HTML/CSS. Os apps são nativos (Kotlin e Swift, invariante) e a web usa React. É preciso decidir **como** cada plataforma implementa os componentes: copiar o visual da prévia pixel a pixel, usar os componentes da plataforma, ou uma camada multiplataforma.

## Decisão

**Mesmo design, comportamento da plataforma.**

1. **Android:** componentes do **Material 3** (Compose) tematizados pelos tokens (`MaterialTheme` + `MfpExtendedColors`), envolvidos em *wrappers* finos com a API do nosso catálogo (`MfpButton(variant = Primary)`, `MfpBadge(tone = Warning)`…). Componentes sem equivalente (MealCard, MacroBar, ConfirmCard, ChatBubble) são próprios, construídos com primitivas do Compose.
2. **iOS:** controles **SwiftUI** do sistema com estilos próprios (`ButtonStyle`, `LabelStyle`, `ToggleStyle`) e *views* próprias para o que não existe. Moldura (barras, abas, sheets, menus) é do sistema com Liquid Glass (ADR-0027).
3. **Web:** biblioteca React própria `@mfp/ui` sobre o CSS de referência (`mfp-components.css` vira a base dos estilos), usando uma biblioteca *headless* acessível para comportamento (proposta: React Aria Components; alternativa: Radix UI) em diálogos, menus, abas, foco e teclado. Usada por `web-app`, `web-admin-app` e, no que couber, `landing-page`.
4. O **catálogo** (`componentes/README.md`) é o contrato: nome do componente, variantes, estados e tokens são os mesmos nas três plataformas; cada README traz a tabela de mapeamento Compose / SwiftUI / React.
5. Diferenças de plataforma são aceitas quando o sistema tem convenção forte: folha de compartilhamento, voltar, alertas de confirmação, seletores de data, ordem dos botões em diálogos.

## Alternativas consideradas

| Opção | Prós | Contras |
|---|---|---|
| **Nativo tematizado** (escolhida) | Acessibilidade, teclado, Dynamic Type, Liquid Glass e voltar preditivo "de graça"; menor código | Pequenas diferenças visuais entre plataformas |
| Componentes 100 % próprios, idênticos à prévia | Visual idêntico | Refazer acessibilidade e comportamento do sistema; envelhece a cada versão do SO |
| Compose Multiplatform / Kotlin Multiplatform UI no iOS | Uma base de UI | Fere a invariante "iOS em Swift"; UI menos nativa no iOS |
| React Native / Flutter | Uma base | Fere a invariante de apps nativos |

## Consequências

- Mais fácil: acessibilidade e adaptação ao SO; atualização de versão do SO sem retrabalho.
- Mais difícil: manter o catálogo sincronizado nas três implementações; testes visuais por plataforma (captura de tela em claro/escuro e em `compact`/`expanded`).
- Cada app terá um módulo de design system (`:core:designsystem` no Android, target `MFPDesignSystem` do pacote `Packages/Core` no iOS, `@mfp/ui` na web); `@mfp/ui` vive em `codigo/pacotes/ui-web/`; os módulos nativos ficam dentro de `codigo/apps/app-android` e `codigo/apps/app-ios` (ADR-0030).
  > Nota (2026-12-07, iteração 06): a versão original desta linha chamava o módulo Android de `ui/designsystem` e o iOS de "pacote Swift". Os nomes foram alinhados ao [ADR-0031](0031-apps-mobile-multi-modulares.md) e ao catálogo [`09-modulos-e-camadas`](../09-modulos-e-camadas/README.md); a decisão (componentes nativos tematizados) não muda.
- Os protótipos HTML (`05-design/prototipos/`) passam a usar `mfp-components.css`, aproximando protótipo e implementação web.
