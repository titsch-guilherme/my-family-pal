---
id: CODIGO-PACOTES-DESIGN-TOKENS
status: rascunho
deriva_de: [codigo/README, ADR-0030, ADR-0025]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page]
atualizado: 2026-12-07
---

# design-tokens

Reservado para o build de tokens com Style Dictionary (`@mfp/design-tokens`, [ADR-0025](../../../03-arquitetura/01-sistema/02-decisoes-adr/0025-tokens-como-fonte-unica-e-geracao-com-style-dictionary.md)). Fonte: `05-design/design-system/tokens/tokens.json`. **Ainda sem código e fora do workspace** (não há `package.json`).

Até o gerador existir: a web importa `tokens.css` de `05-design` por `@mfp/ui/styles.css`; Android e iOS têm os papéis transcritos à mão em `:core:designsystem` e `MFPDesignSystem`. Estado e pendências: [`05-design/design-system/plataformas.md`](../../../05-design/design-system/plataformas.md#0-consumo-dos-tokens-no-código-estado-atual). Ver também [`codigo/pacotes`](../README.md).
