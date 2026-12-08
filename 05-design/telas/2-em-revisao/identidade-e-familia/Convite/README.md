---
id: TELA-IDF-CONVITE
status: proposto
modulo: identidade-e-familia
componentes: [Button, IconButton, Field, Checkbox, ProgressBar, TopBar, Banner]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-08
---

# 4. Adicionar membro (Nome + "É menor de idade")

Protótipo: [`Convite.dc.html`](Convite.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

| | |
|---|---|
| Estados (`?state=`) | `vazio`, `adulto`, `menor` (com **aviso de dados de menores**), `enviando`, `erroAdulto`, `erroMenor` |
| Requisitos | RF-IDF-CONVITE-001, -002; RF-IDF-MEMBRO-001; PQ-051 |
| Componentes do design system | [Button](../../../../design-system/componentes/2-em-revisao/Button/README.md), [IconButton](../../../../design-system/componentes/2-em-revisao/IconButton/README.md), [Field](../../../../design-system/componentes/2-em-revisao/Field/README.md), [Checkbox](../../../../design-system/componentes/2-em-revisao/Checkbox/README.md), [ProgressBar](../../../../design-system/componentes/2-em-revisao/ProgressBar/README.md), [TopBar](../../../../design-system/componentes/2-em-revisao/TopBar/README.md), [Banner](../../../../design-system/componentes/2-em-revisao/Banner/README.md) |
| Classes usadas | `mfp-top-bar` + `mfp-icon-button--outline`, `mfp-screen__body--form`, `mfp-field`, `mfp-checkbox--card` (input nativo), `mfp-banner--info|warning|danger` (warning = aviso de menor), `mfp-link`, `mfp-button--primary --lg --block` |

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
- Os pontos "a confirmar" desta tela em `identidade-e-familia.md` foram decididos ou aceitos como estão.
