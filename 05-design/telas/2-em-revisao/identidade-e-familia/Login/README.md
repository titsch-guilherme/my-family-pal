---
id: TELA-IDF-LOGIN
status: proposto
modulo: identidade-e-familia
componentes: [Button, Avatar, ProgressBar, Banner]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-08
---

# 1. Introdução e login Google

Protótipo: [`Login.dc.html`](Login.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

| | |
|---|---|
| Estados (`?state=`) | `primeiro` (→ Criar sua família), `comFamilia` (→ Início), `carregando`, `erro`, `sessao`, `bloqueada` |
| Requisitos | RF-IDF-AUTH-002 a -007, -009 |
| Componentes do design system | [Button](../../../../design-system/componentes/2-em-revisao/Button/README.md), [Avatar](../../../../design-system/componentes/2-em-revisao/Avatar/README.md), [ProgressBar](../../../../design-system/componentes/2-em-revisao/ProgressBar/README.md), [Banner](../../../../design-system/componentes/2-em-revisao/Banner/README.md) |
| Classes usadas | `mfp-button--google --lg --block` (+ `aria-busy` e `mfp-spinner`), `mfp-avatar-stack` + `mfp-avatar--tone-1..4`, `mfp-text-display`, `mfp-banner--danger|info|warning`, `mfp-link` |

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
- Os pontos "a confirmar" desta tela em `identidade-e-familia.md` foram decididos ou aceitos como estão.
