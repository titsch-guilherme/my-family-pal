---
id: FLUXO-IDF-01
status: aprovado
modulo: identidade-e-familia
telas: [identidade-e-familia/Login, identidade-e-familia/LoginComSenha, identidade-e-familia/ContaBloqueada, identidade-e-familia/Termos, identidade-e-familia/CriarFamilia]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app, landing-page]
atualizado: 2026-12-25
aprovado_em: 2026-12-08
---

# Fluxo 01. Entrada: splash, introdução, Google e início

| | |
|---|---|
| Módulo | Identidade e família |
| Telas | [Login](../../../../telas/3-aprovado/identidade-e-familia/Login/README.md), [LoginComSenha](../../../../telas/3-aprovado/identidade-e-familia/LoginComSenha/README.md), [ContaBloqueada](../../../../telas/3-aprovado/identidade-e-familia/ContaBloqueada/README.md), [Termos](../../../../telas/3-aprovado/identidade-e-familia/Termos/README.md), [CriarFamilia](../../../../telas/3-aprovado/identidade-e-familia/CriarFamilia/README.md) |
| Requisitos | RF-IDF-AUTH-001 a 009, RF-IDF-AUTH-011, RF-IDF-AUTH-012, RF-IDF-SENHA-003, RF-IDF-SENHA-009, RF-IDF-FAMILIA-001 |


```
[Splash do sistema]──(sem sessão)──▶[Introdução]──"Continuar com Google"──▶[Conta Google do sistema]
        │                                                                        │
        │(sessão válida)                                   (cancelou / falhou)◀──┤
        ▼                                                         │              │(ok)
     [Início]◀────────────(já tem família)───────────────────────────────────────┤
                                                                                 │(primeiro acesso)
                                                                                 ▼
                                                    [Termos]──"Aceitar e criar conta"──▶[Criar sua família]──▶[Início]
                                                        └──"Não aceito"──▶[Introdução]
```

| # | Tela | O que mostra | Componentes | Requisito |
|---|---|---|---|---|
| 1.0 | **Splash** | Padrão do sistema: fundo `bg-app`, ícone do app. Nada desenhado pelo app. | — (ver [`plataformas.md`](../../../../design-system/plataformas.md#51-splash-abertura)) | `RF-IDF-AUTH-001` |
| 1.1 | **Introdução** | Padrão da capa da marca (`05-design/marca/capa.html`): blocos de cor da capa, logotipo oficial e nome "My Family Pal"; um único botão **"Continuar com Google"**; dica curta "Tem um convite? Abra o link recebido."; texto legal com links para Termos e Privacidade. Sem tagline e sem prévia ilustrativa (revisão r01, 2026-12-08). No ambiente dev, conta não convidada vê o estado `devRestrito` (`RF-IDF-AUTH-009`). | Button `--google --lg --block`, Banner | `RF-IDF-AUTH-002`, `003`, `009` |
| 1.2 | **Conta Google** | Seletor de contas **do sistema** (Credential Manager no Android; `ASWebAuthenticationSession` do Cognito no iOS; redirecionamento na web). Aceito: **Cognito managed login numa aba do navegador** (PQ-060). Não é desenhado pelo app. | — | `RF-IDF-AUTH-003` |
| 1.3 | **Falha/cancelamento** | Volta para 1.1 com [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md) `--danger` ("Não foi possível entrar. Tente de novo.") ou sem mensagem, se a pessoa cancelou. Botão em estado *carregando* enquanto espera. | Banner, Button `aria-busy` | `RF-IDF-AUTH-007` |
| 1.3a | **Conta bloqueada** | Quem entra, ou já está usando o app, com a conta bloqueada vê "Sua conta está bloqueada", com o contato do suporte e "Voltar para o login". | EmptyState, Button | `RF-IDF-AUTH-012` |
| 1.3b | **Termos** | No primeiro acesso, antes de criar a conta: Termos de Uso e Política de Privacidade (um item por documento, com a versão) e **"Aceitar e criar conta"**; "Não aceito" volta à introdução sem criar a conta. Nova versão dos termos pede novo aceite ao abrir o app. Textos a definir (PQ-051). | ListItem, Button `--primary --lg --block`, Button `--text`, Banner `--warning` | `RF-IDF-AUTH-011` |
| 1.4 | **Criar sua família** | Para quem entrou sem convite e sem família: nome da família (padrão "Família de {nome}") + orientação para quem tem convite abrir o link. Prototipada em `CriarFamilia` (protótipo `1-auth-e-convite`). | TopBar, Field, Banner `--info`, Button `--primary` | `RF-IDF-FAMILIA-001`, `003` |
| 1.5 | **Início** | Área principal. | TopBar (data + saudação + Avatar), Card `--brand`, ListItem, Composer `--entry`, TabBar | `RF-IDF-AUTH-005` |

Regras de forma:
- **Um único botão primário** na introdução (o do Google, na variante neutra exigida pela marca Google). Com o login por e-mail e senha ligado, a introdução é a `LoginComSenha`, que acrescenta os campos de e-mail e senha e "Criar conta com e-mail" abaixo do botão do Google (`RF-IDF-SENHA-009`).
- Sessão válida pula a introdução (splash → Início direto). No web-app, abrir direto um endereço (link, aba nova ou recarga) mostra a tela desse endereço, sem passar pelo login (`RF-IDF-AUTH-006`).
- A partir do foldable (`medium`), a introdução, os termos e o criar família ficam em duas colunas: arte da capa à esquerda, texto e botão à direita (`proto-entry`).

## Telas grandes

| Tela | `compact` | `expanded`+ |
|---|---|---|
| Introdução, Termos, Criar sua família | Coluna única | Duas colunas (arte da capa · texto + ação); protótipos com `?size=compact|medium|expanded|large` |

## Critério para aprovar

- Todas as telas acima estão em `telas/3-aprovado/` (o script `design_status.py` confere).
- A sequência, os desvios e os estados de erro batem com os requisitos citados.
