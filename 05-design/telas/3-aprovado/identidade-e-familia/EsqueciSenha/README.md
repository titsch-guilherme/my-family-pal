---
id: TELA-IDF-ESQUECISENHA
status: aprovado
modulo: identidade-e-familia
componentes: [Button, IconButton, Field, Banner]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha, 03-arquitetura/01-sistema/02-decisoes-adr/0071-login-por-email-e-senha-atras-de-toggle.md, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-14
aprovado_em: 2026-12-14
---

# 18. Esqueci minha senha

Protótipo: [`EsqueciSenha.dc.html`](EsqueciSenha.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

Pede o código de nova senha. A resposta é a mesma exista ou não conta de senha com o e-mail (RN-IDF-SENHA-007): o app sempre segue para a tela 17, que diz "Se houver uma conta com este e-mail, enviamos um código" no lugar do texto do cadastro.

| | |
|---|---|
| Estados (`?state=`) | `preenchido`, `enviando`, `emailInvalido`, `limite`, `erroRede`, `aposConfirmar` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` (`?size=`): mesmo layout de entrada da tela 1 (`proto-entry`), com a arte da capa ao lado a partir do foldable |
| Requisitos | RF-IDF-SENHA-004; RN-IDF-SENHA-007, -008 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md) |
| Textos | grupo `password` do [catálogo de textos](../../../../../01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json) (en-US e pt-BR) |

Só aparece com o login por e-mail e senha ligado (toggle de servidor e de interface, RN-IDF-SENHA-011). Visão do módulo: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os cenários dos requisitos citados, nos temas claro e escuro.
