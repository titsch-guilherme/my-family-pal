---
id: TELA-IDF-CODIGOEMAIL
status: aprovado
modulo: identidade-e-familia
componentes: [Button, IconButton, Field, Banner]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha, 03-arquitetura/01-sistema/02-decisoes-adr/0071-login-por-email-e-senha-atras-de-toggle.md, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-14
aprovado_em: 2026-12-14
---

# 17. Código por e-mail (confirmar o e-mail ou criar nova senha)

Protótipo: [`CodigoEmail.dc.html`](CodigoEmail.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

Mesma tela para os dois códigos de 6 dígitos: confirmar o e-mail depois de criar a conta (24 h) e criar nova senha depois de "Esqueci minha senha" (1 h, com o campo de nova senha). "Reenviar código" fica indisponível por 60 s depois de cada envio. Confirmado o e-mail, o app entra **com a senha que a pessoa digitou no cadastro** (guardada só na memória da tela) e segue para Criar sua família (tela 2), ou o Início se a conta já tiver família; os termos já foram aceitos no cadastro. Se essa senha não entrar (o cadastro confirmado era de outra pessoa, criado com o mesmo e-mail), o app leva direto à tela 18 no estado `aposConfirmar`, para a dona do e-mail criar uma nova senha: assim ninguém fica com uma conta confirmada pela senha de outro (revisão dos PRs 130 e 131).

| | |
|---|---|
| Estados (`?state=`) | `padrao`, `preenchido`, `confirmando`, `senhaNaoConfere`, `codigoErrado`, `codigoVencido`, `reenviado`, `limite`, `novaSenha`, `novaSenhaComum`, `salvandoSenha` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` (`?size=`): mesmo layout de entrada da tela 1 (`proto-entry`), com a arte da capa ao lado a partir do foldable |
| Requisitos | RF-IDF-SENHA-002, -004, -005, -006 (C05); RN-IDF-SENHA-006, -013 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md) |
| Textos | grupo `password` do [catálogo de textos](../../../../../01-requisitos-funcionais/_artefatos/catalogo-de-textos/catalogo-de-textos.json) (en-US e pt-BR) |

Só aparece com o login por e-mail e senha ligado (toggle de servidor e de interface, RN-IDF-SENHA-011). Visão do módulo: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os cenários dos requisitos citados, nos temas claro e escuro.
