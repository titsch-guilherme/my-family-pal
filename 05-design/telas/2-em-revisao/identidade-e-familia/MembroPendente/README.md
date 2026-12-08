---
id: TELA-IDF-MEMBROPENDENTE
status: proposto
modulo: identidade-e-familia
componentes: [Button, IconButton, Field, Badge, Avatar, Card, TopBar, Banner, Sheet]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-08
---

# 6. Detalhe do membro pendente

Protótipo: [`MembroPendente.dc.html`](MembroPendente.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

| | |
|---|---|
| Estados (`?state=`) | `valido`, `expirado`, `cancelar`, `corrigirNome` |
| Requisitos | RF-IDF-CONVITE-005 a -008; RF-IDF-MEMBRO-009 |
| Componentes do design system | [Button](../../../../design-system/componentes/2-em-revisao/Button/README.md), [IconButton](../../../../design-system/componentes/2-em-revisao/IconButton/README.md), [Field](../../../../design-system/componentes/2-em-revisao/Field/README.md), [Badge](../../../../design-system/componentes/2-em-revisao/Badge/README.md), [Avatar](../../../../design-system/componentes/2-em-revisao/Avatar/README.md), [Card](../../../../design-system/componentes/2-em-revisao/Card/README.md), [TopBar](../../../../design-system/componentes/2-em-revisao/TopBar/README.md), [Banner](../../../../design-system/componentes/2-em-revisao/Banner/README.md), [Sheet](../../../../design-system/componentes/2-em-revisao/Sheet/README.md) |
| Classes usadas | `mfp-card` + `mfp-avatar--lg` + `mfp-badge--warning`, `mfp-banner--warning`, `mfp-button--primary|outline|danger`, `mfp-dialog` |

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
- Os pontos "a confirmar" desta tela em `identidade-e-familia.md` foram decididos ou aceitos como estão.
