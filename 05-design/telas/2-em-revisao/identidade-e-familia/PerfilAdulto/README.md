---
id: TELA-IDF-PERFILADULTO
status: proposto
modulo: identidade-e-familia
componentes: [Button, IconButton, Field, Badge, Avatar, Card, TopBar, Banner, Sheet]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-08
---

# 7. Perfil de adulto (de outro e o próprio)

Protótipo: [`PerfilAdulto.dc.html`](PerfilAdulto.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

| | |
|---|---|
| Estados (`?state=`) | `adminVeMembro`, `adminVeAdmin`, `membroVeOutro`, `proprioAdmin`, `proprioUltimoAdmin`, `proprioUnicoAdulto`, `proprioMembro`, `semFamilia`, `confirmarPromover`, `confirmarRebaixar`, `confirmarRemover`, `confirmarSair`, `sairBloqueado`, `confirmarSairUnico`, `confirmarSairConta`, `confirmarExcluirConta` (**novo**), `editarNome` |
| Requisitos | RF-IDF-FAMILIA-004 a -006, -008; RF-IDF-MEMBRO-008 a -010; RF-IDF-AUTH-008, RF-IDF-AUTH-010; PQ-030 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Field](../../../../design-system/componentes/2-em-revisao/Field/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md) |
| Classes usadas | `mfp-card`, `mfp-badge--success`, `mfp-banner--info`, `mfp-button--secondary|outline|danger|text` (inclui "Excluir conta"), `mfp-dialog` (simples e reforçado) |

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
- Os pontos "a confirmar" desta tela em `identidade-e-familia.md` foram decididos ou aceitos como estão.
