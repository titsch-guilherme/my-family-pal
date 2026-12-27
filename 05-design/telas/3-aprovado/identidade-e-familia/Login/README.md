---
id: TELA-IDF-LOGIN
status: aprovado
modulo: identidade-e-familia
componentes: [Button, Banner]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-08
aprovado_em: 2026-12-08
---

# 1. Introdução e login Google

Protótipo: [`Login.dc.html`](Login.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

| | |
|---|---|
| Estados (`?state=`) | `primeiro` (→ Termos → Criar sua família), `comFamilia` (→ Início), `carregando`, `erro`, `sessao`, `devRestrito` (ambiente dev, conta não convidada) |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): coluna única no celular; a partir do foldable, a arte da capa ocupa um painel ao lado (layout de entrada, `proto-entry`) |
| Requisitos | RF-IDF-AUTH-002 a -007, -009; RF-IDF-SENHA-001, -003, -004, -006, -009; RF-IDF-TESTE-002 (o login com e-mail e senha está desenhado em `LoginComSenha`) |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md) |
| Classes usadas | `proto-entry` (arte da capa ao lado a partir de 600 px), logotipo oficial (`marca/logotipo/simbolo.svg`) + nome, `mfp-button--google --lg --block` (+ `aria-busy` e `mfp-spinner`), `mfp-banner--danger|info|warning`, `mfp-link`; dica curta "Tem um convite? Abra o link recebido." |

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
- Os pontos "a confirmar" desta tela em `identidade-e-familia.md` foram decididos ou aceitos como estão.
