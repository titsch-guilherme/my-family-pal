---
id: TELA-IDF-CONTABLOQUEADA
status: proposto
modulo: identidade-e-familia
componentes: [Button, IconButton, EmptyState, Snackbar]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# 21. Conta bloqueada

Protótipo: [`ContaBloqueada.dc.html`](ContaBloqueada.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

| | |
|---|---|
| Estados (`?state=`) | `padrao` (conta ou família bloqueada, a mesma tela), `copiado` (endereço do suporte copiado) |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): coluna única no celular, com as ações no rodapé; coluna centrada no foldable; no tablet e no web, a arte da capa ao lado (`proto-entry`) |
| Requisitos | RF-IDF-AUTH-012 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md) |
| Classes usadas | `proto-entry`, `mfp-empty-state` (ilustração neutra, sem a cor de perigo: não é um erro da pessoa), `mfp-icon-button`, `mfp-button--primary --lg --block`, `mfp-button--text --block`, `mfp-snackbar` |

Ocupa o app inteiro, sem TopBar, TabBar nem NavigationRail, nas três plataformas. Ao abrir, o foco do leitor de tela vai para o título.

Substitui o estado `bloqueada` da [Login](../../../3-aprovado/identidade-e-familia/Login/README.md), que mostra só um aviso e é anterior à BKO-P-23. O estado sai da Login quando esta tela for aprovada (DIV-1660).

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem o requisito citado, nos temas claro e escuro.
- As perguntas IDF-P-33 e IDF-P-34 foram decididas ou aceitas como estão.
