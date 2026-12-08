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
| Estados (`?state=`) | `vazio`, `adulto`, `dependente` (com **aviso de dados de dependentes**), `enviando`, `erroAdulto`, `erroMenor` |
| Requisitos | RF-IDF-CONVITE-001, -002; RF-IDF-MEMBRO-001; PQ-051 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Field](../../../../design-system/componentes/2-em-revisao/Field/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [ProgressBar](../../../../design-system/componentes/3-aprovado/ProgressBar/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md) |
| Classes usadas | `mfp-top-bar` + `mfp-icon-button--outline`, `mfp-screen__body--form`, `mfp-field`, `mfp-checkbox--card` (input nativo), `mfp-banner--info|warning|danger` (warning = aviso de dependente), `mfp-link`, `mfp-button--primary --lg --block` |

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
- Os pontos "a confirmar" desta tela em `identidade-e-familia.md` foram decididos ou aceitos como estão.
