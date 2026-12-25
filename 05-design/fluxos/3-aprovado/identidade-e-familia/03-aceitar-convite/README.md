---
id: FLUXO-IDF-03
status: aprovado
modulo: identidade-e-familia
telas: [identidade-e-familia/ConviteWeb, identidade-e-familia/AceitarConvite]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app, landing-page]
atualizado: 2026-12-25
aprovado_em: 2026-12-08
---

# Fluxo 03. Aceitar convite pelo link

| | |
|---|---|
| Módulo | Identidade e família |
| Telas | [ConviteWeb](../../../../telas/3-aprovado/identidade-e-familia/ConviteWeb/README.md), [AceitarConvite](../../../../telas/3-aprovado/identidade-e-familia/AceitarConvite/README.md) |
| Requisitos | RF-IDF-CONVITE-004, 009 a 014 |


```
Convidado toca em https://my-family-pal.com/invite/{token}
   ├─ app instalado ──(App Links / Universal Links)──▶ [Aceitar convite]
   └─ sem app ──▶ página web /invite/{token} (landing) ──▶ lojas ou "Continuar no navegador" (web-app)
                                                       └─(após instalar, se a plataforma permitir, o convite é recuperado)

[Aceitar convite]
   ├─ válido ──"Entrar com Google e aceitar"──▶[Conta Google]──▶[Início já dentro da família] + Snackbar
   ├─ expirado / usado / cancelado / inexistente ──▶ estado "Este convite não está mais disponível" ──"Ir para o início do app"
   ├─ já é membro desta família ──▶ "Você já faz parte desta família" ──"Ir para o início"
   └─ já é membro de outra família ──▶ explicação + "Sair da família atual e aceitar" (com Dialog de confirmação)
```

| # | Estado | O que mostra | Componentes | Requisito |
|---|---|---|---|---|
| 3.1 | **Válido** | Marca; avatar de quem convidou + avatar "?" (placeholder) do convidado; overline "Convite de Guilherme"; título "Entre na família de Guilherme"; texto "Você aparecerá como **Pedro**…"; botão **"Entrar com Google e aceitar"**; texto legal. | Avatar (`--xl`, `--placeholder`), Button `--google --lg --block` | `RF-IDF-CONVITE-009`, `010` |
| 3.2 | **Indisponível** | [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md) em tela cheia com ícone de alerta em `danger`: "Este convite não está mais disponível — Ele expirou ou já foi usado. Peça a quem enviou o link para compartilhar um novo convite." Sem nome de pessoa ou família, igual em todos os casos (`RN-IDF-CONVITE-015`). Ação: "Ir para o início do app" (Button `--outline`) quando o link abre no app, ou "Conhecer o My Family Pal" na página web do convite. | EmptyState, Button | `RF-IDF-CONVITE-011` |
| 3.3 | **Já é membro desta família** | EmptyState com ícone de sucesso: "Você já faz parte desta família"; ação "Ir para o início". O convite não é consumido. | EmptyState | `RF-IDF-CONVITE-012` |
| 3.4 | **Membro de outra família** | Banner `--warning` explicando a regra de uma família por conta; ação secundária "Sair da família atual e aceitar" que abre Dialog de confirmação (ação destrutiva). | Banner, Button `--danger`, Sheet/Dialog | `RF-IDF-CONVITE-013` |
| 3.5 | **Carregando** | Enquanto valida o token: ProgressBar indeterminada no topo; nada de conteúdo falso. | ProgressBar `--indeterminate` | `RF-IDF-CONVITE-004` |
| 3.6 | **Vínculo de dependente** | Variante de 3.1: "Vincule sua conta ao perfil de Lia na família de Guilherme"; deixa claro que o perfil continua gerenciado pelo responsável. | igual a 3.1 | `RF-IDF-CONVITE-014` |

Quem chega por convite **não** passa pela introdução (1.1): a tela 3 substitui a 1.1. O convite vale 7 dias e é de uso único; a conta já em outra família vê a oferta de sair da atual (uma família por conta, PQ-023).

## Telas grandes

| Tela | `compact` | `expanded`+ |
|---|---|---|
| Introdução / Aceitar convite | Coluna única | Duas colunas (ilustração · texto + ação), centradas, máx. 1040 |
| Introdução / Aceitar convite | Coluna única | Duas colunas (ilustração · texto + ação), centradas, máx. 1040 |

## Critério para aprovar

- Todas as telas acima estão em `telas/3-aprovado/` (o script `design_status.py` confere).
- A sequência, os desvios e os estados de erro batem com os requisitos citados.
