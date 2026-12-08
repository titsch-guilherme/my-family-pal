---
id: FLUXO-IDF-01
status: proposto
modulo: identidade-e-familia
telas: [identidade-e-familia/Login, identidade-e-familia/CriarFamilia]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app, landing-page]
atualizado: 2026-12-08
---

# Fluxo 01. Entrada: splash, introdução, Google e início

| | |
|---|---|
| Módulo | Identidade e família |
| Telas | [Login](../../../../telas/2-em-revisao/identidade-e-familia/Login/README.md), [CriarFamilia](../../../../telas/2-em-revisao/identidade-e-familia/CriarFamilia/README.md) |
| Requisitos | RF-IDF-AUTH-001 a 009, RF-IDF-FAMILIA-001 |


```
[Splash do sistema]──(sem sessão)──▶[Introdução]──"Continuar com Google"──▶[Conta Google do sistema]
        │                                                                        │
        │(sessão válida)                                   (cancelou / falhou)◀──┤
        ▼                                                         │              │(ok)
     [Início]◀────────────(já tem família)───────────────────────────────────────┤
                                                                                 │(sem família, sem convite)
                                                                                 ▼
                                                                       [Criar sua família]──▶[Início]
```

| # | Tela | O que mostra | Componentes | Requisito |
|---|---|---|---|---|
| 1.0 | **Splash** | Padrão do sistema: fundo `bg-app`, ícone do app. Nada desenhado pelo app. | — (ver [`plataformas.md`](../../../../design-system/plataformas.md#51-splash-abertura)) | `RF-IDF-AUTH-001` |
| 1.1 | **Introdução** | Marca (símbolo + "My Family Pal" em Fraunces), ilustração com cartões de exemplo (refeição, metas, treino) e avatares da família, título "A rotina da família, num só lugar.", subtítulo, botão **"Continuar com Google"**, ajuda "Recebeu um convite? Abra o link que a pessoa enviou…", texto legal com links para Termos e Privacidade. | Button `--google --lg --block`, Avatar stack, Card (ilustração), `mfp-text-display` | `RF-IDF-AUTH-002`, `003` |
| 1.2 | **Conta Google** | Seletor de contas **do sistema** (Credential Manager no Android; `ASWebAuthenticationSession` do Cognito no iOS; redirecionamento na web). Aceito: **Cognito managed login numa aba do navegador** (PQ-060). Não é desenhado pelo app. | — | `RF-IDF-AUTH-003` |
| 1.3 | **Falha/cancelamento** | Volta para 1.1 com [Banner](../../../../design-system/componentes/2-em-revisao/Banner/README.md) `--danger` ("Não foi possível entrar. Tente de novo.") ou sem mensagem, se a pessoa cancelou. Botão em estado *carregando* enquanto espera. | Banner, Button `aria-busy` | `RF-IDF-AUTH-007` |
| 1.4 | **Criar sua família** | Para quem entrou sem convite e sem família: nome da família (padrão "Família de {nome}") + orientação para quem tem convite abrir o link. Prototipada em `CriarFamilia` (protótipo `1-auth-e-convite`). | TopBar, Field, Banner `--info`, Button `--primary` | `RF-IDF-FAMILIA-001`, `003` |
| 1.5 | **Início** | Área principal. | TopBar (data + saudação + Avatar), Card `--brand`, ListItem, Composer `--entry`, TabBar | `RF-IDF-AUTH-005` |

Regras de forma:
- **Um único botão primário** na introdução (o do Google, na variante neutra exigida pela marca Google). Não existe "Criar conta" nem e-mail/senha.
- Sessão válida pula a introdução (splash → Início direto).
- Em `medium`+, a introdução fica em duas colunas: ilustração à esquerda, texto e botão à direita; largura máxima do bloco de texto `size-form-max`.

## Telas grandes

| Tela | `compact` | `expanded`+ |
|---|---|---|
| Introdução / Aceitar convite | Coluna única | Duas colunas (ilustração · texto + ação), centradas, máx. 1040 |
| Introdução / Aceitar convite | Coluna única | Duas colunas (ilustração · texto + ação), centradas, máx. 1040 |

## Critério para aprovar

- Todas as telas acima estão em `telas/3-aprovado/` (o script `design_status.py` confere).
- A sequência, os desvios e os estados de erro batem com os requisitos citados.
