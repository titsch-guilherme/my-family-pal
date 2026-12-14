---
id: TELA-IDF-CRIARCONTA
status: aprovado
modulo: identidade-e-familia
componentes: [Button, IconButton, Field, Checkbox, Banner]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha, 03-arquitetura/01-sistema/02-decisoes-adr/0071-login-por-email-e-senha-atras-de-toggle.md, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-14
aprovado_em: 2026-12-14
---

# 16. Criar conta com e-mail e senha

Protótipo: [`CriarConta.dc.html`](CriarConta.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

Só nome, e-mail e senha (Diretriz 4.8 da App Store, RN-IDF-SENHA-002), mais o aceite dos Termos de Uso e da Política de Privacidade: sem ele, "Criar conta" fica desabilitado. O aceite marcado aqui vale como o da tela 12, que não aparece de novo depois do código. E-mail que já tem conta segue para a tela 17 do mesmo jeito: a tela nunca diz se o e-mail tem conta.

| | |
|---|---|
| Estados (`?state=`) | `preenchido`, `vazio`, `semAceite`, `digitando`, `criando`, `emailInvalido`, `senhaCurta`, `senhaIgualEmail`, `senhaComum`, `limite`, `erroRede`, `devRestrito` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` (`?size=`): mesmo layout de entrada da tela 1 (`proto-entry`), com a arte da capa ao lado a partir do foldable |
| Requisitos | RF-IDF-SENHA-001, -005, -009; RN-IDF-SENHA-002, -003, -012 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md) |
| Textos | grupo `password` do [catálogo de textos](../../../../../01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json) (en-US e pt-BR) |

Só aparece com o login por e-mail e senha ligado (toggle de servidor e de interface, RN-IDF-SENHA-011). Visão do módulo: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os cenários dos requisitos citados, nos temas claro e escuro.
