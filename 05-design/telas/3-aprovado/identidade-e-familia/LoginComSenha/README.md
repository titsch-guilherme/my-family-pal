---
id: TELA-IDF-LOGINCOMSENHA
status: aprovado
modulo: identidade-e-familia
componentes: [Button, Field, Banner]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha, 03-arquitetura/01-sistema/02-decisoes-adr/0071-login-por-email-e-senha-atras-de-toggle.md, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-14
aprovado_em: 2026-12-14
---

# 15. Introdução e login, com e-mail e senha ligado

Protótipo: [`LoginComSenha.dc.html`](LoginComSenha.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

É a tela 1 com o login por e-mail e senha ligado (RF-IDF-SENHA-009). Com o toggle desligado, ou sem conseguir lê-lo, vale a tela 1 como está. "Continuar com Google" fica no topo; abaixo de "ou", os campos e "Entrar com e-mail". "Esqueci minha senha" leva à tela 18 e "Criar conta com e-mail" à tela 16. Conta não confirmada vai para a tela 17 com um código novo. Depois de entrar, o destino é o mesmo do login com Google (RF-IDF-AUTH-005).

| | |
|---|---|
| Estados (`?state=`) | `padrao`, `preenchido`, `senhaVisivel`, `vazio`, `entrando`, `incorretos`, `bloqueio`, `naoConfirmada`, `senhaCriada`, `erroRede`, `devRestrito`, `convite` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` (`?size=`): mesmo layout de entrada da tela 1 (`proto-entry`), com a arte da capa ao lado a partir do foldable |
| Requisitos | RF-IDF-SENHA-003, -006, -002, -004, -009; RF-IDF-AUTH-002, -005, -007 (com o toggle); RF-IDF-TESTE-002 (a conta de teste entra por aqui) |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md) |
| Textos | grupo `password` do [catálogo de textos](../../../../../01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json) (en-US e pt-BR) |

Só aparece com o login por e-mail e senha ligado (toggle de servidor e de interface, RN-IDF-SENHA-011). Visão do módulo: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os cenários dos requisitos citados, nos temas claro e escuro.
