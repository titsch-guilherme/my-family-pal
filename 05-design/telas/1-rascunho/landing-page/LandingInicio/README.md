---
id: TELA-LND-INICIO
status: rascunho
modulo: landing-page
componentes: [SiteHeader, SiteFooter, StoreBadge, Accordion, Button, IconButton, Badge, Avatar, Card, MealCard, ProgressBar, ListItem, Chip, Composer, ChatBubble, ConfirmCard, Banner, Field, Checkbox, ConsentBanner]
deriva_de: [01-requisitos-funcionais/06-landing-page, 00-visao/proposta-de-valor, 00-visao/roadmap, 05-design/marca, 05-design/telas/landing-page.md]
afeta: [landing-page]
atualizado: 2026-12-08
---

# Página inicial (`/`)

Protótipo: [`LandingInicio.dc.html`](LandingInicio.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)). Página inteira e responsiva: redimensione a janela (celular, tablet, desktop largo). A barra "Protótipo" flutuante pode ser ocultada; `&dock=0` abre sem ela.

| | |
|---|---|
| Estados (`?state=`) | `padrao` (apps nas lojas), `pre-lancamento` (lista de espera no lugar dos selos; hipótese LND-P-01), `consentimento` (aviso de cookies aberto), `en-US` (textos em inglês) |
| Tema (`?theme=`) | `system`, `light`, `dark` |
| Requisitos | RF-LND-INICIO-001 a -011; RF-LND-ESPERA-001 a -003 (estado `pre-lancamento`); RF-LND-COOKIES-001, -002, -004; RF-LND-IDIOMA-001, -003, -006 |
| Componentes do design system | [SiteHeader](../../../../design-system/componentes/1-rascunho/SiteHeader/README.md), [SiteFooter](../../../../design-system/componentes/1-rascunho/SiteFooter/README.md), [StoreBadge](../../../../design-system/componentes/1-rascunho/StoreBadge/README.md), [Accordion](../../../../design-system/componentes/1-rascunho/Accordion/README.md), [Button](../../../../design-system/componentes/2-em-revisao/Button/README.md), [IconButton](../../../../design-system/componentes/2-em-revisao/IconButton/README.md), [Badge](../../../../design-system/componentes/2-em-revisao/Badge/README.md), [Avatar](../../../../design-system/componentes/2-em-revisao/Avatar/README.md), [Card](../../../../design-system/componentes/2-em-revisao/Card/README.md), [MealCard](../../../../design-system/componentes/2-em-revisao/MealCard/README.md), [ProgressBar](../../../../design-system/componentes/2-em-revisao/ProgressBar/README.md), [ListItem](../../../../design-system/componentes/2-em-revisao/ListItem/README.md), [Chip](../../../../design-system/componentes/2-em-revisao/Chip/README.md), [Composer](../../../../design-system/componentes/2-em-revisao/Composer/README.md), [ChatBubble](../../../../design-system/componentes/2-em-revisao/ChatBubble/README.md), [ConfirmCard](../../../../design-system/componentes/2-em-revisao/ConfirmCard/README.md), [Banner](../../../../design-system/componentes/2-em-revisao/Banner/README.md), [Field](../../../../design-system/componentes/2-em-revisao/Field/README.md), [Checkbox](../../../../design-system/componentes/2-em-revisao/Checkbox/README.md), [ConsentBanner](../../../../design-system/componentes/2-em-revisao/ConsentBanner/README.md) |
| Classes usadas | `mfp-site-header`, `mfp-brand-logo`, `mfp-store-badges` + `mfp-store-badge`, `mfp-button--primary|secondary --lg|--sm`, `mfp-meal-card` + `mfp-macro-bar`, `mfp-list--divided` + `mfp-list-item--compact`, `mfp-progress--saude`, `mfp-composer--entry` + `mfp-chip--suggestion`, `mfp-chat` + `mfp-chat-bubble--user|--assistant` + `mfp-chat-result`, `mfp-confirm-card`, `mfp-badge--info|success`, `mfp-accordion`, `mfp-field` (lista de espera), `mfp-banner--success|info` (inscrição; aviso de cookies), `mfp-checkbox` (preferências), `mfp-site-footer` |

Visão do módulo, rastreabilidade e pontos a confirmar: [`landing-page.md`](../../../landing-page.md).

## Seções (de cima para baixo)

| Seção | Âncora | O que mostra |
|---|---|---|
| Cabeçalho | — | Logotipo oficial, Recursos, Privacidade, Perguntas, troca de idioma, "Entrar" (`/app`). Abaixo de 840 px, menu |
| Hero | — | "A rotina da família, num só lugar." + proposta de valor; selos das lojas + **"Usar no navegador"** (ação primária, abeto); à direita, a parede de armários (ilustração de marca) com um MealCard real |
| Como funciona | `#como-funciona` | Três passos numerados (é sequência de verdade): entrar com Google, convidar pelo link, planejar a semana |
| Módulos | `#modulos` | Três "portas" nas cores de módulo (Alimentação, Saúde e exercícios, Assistente), cada uma com um pedaço real do app (lista da semana, barras de objetivo, Composer) |
| Assistente | `#assistente` | Faixa da marca com uma conversa: pedido do usuário, resposta com resultado e ConfirmCard ("Salvar cardápio" / "Agora não") |
| Privacidade e menores | `#privacidade` | Perfil da Lia (Menor, sem conta) e quatro compromissos; links para a política e para excluir a conta |
| Em breve | — | Calendário/tarefas/lembretes, Medicação, Plano de estudo, Finanças, sem ordem e sem data |
| Perguntas frequentes | `#perguntas-frequentes` | Accordion; sem pergunta de preço (RN-LND-INICIO-009) |
| Chamada final | — | Mesmos destinos do hero (ou a lista de espera no pré-lançamento) |
| Rodapé | — | Produto, Legal (com "Preferências de cookies"), Idioma, linha legal |

## Estados

- **`padrao`:** modo lançamento. Ordem dos destinos é a do computador (RN-LND-INICIO-005: dois selos e "Usar no navegador" como primária). No Android/iPhone a loja da plataforma vem em destaque; o protótipo não desenha essa variação (ver pontos a confirmar no índice).
- **`pre-lancamento`:** selo "Em breve para Android e iPhone", campo de e-mail e "Entrar na lista de espera" (primária) no hero e na chamada final; "Entrar" sai do cabeçalho. Enviar mostra Banner `--success` "Confira seu e-mail" (resposta igual para e-mail novo ou já inscrito; duplo opt-in, RN-LND-ESPERA-005/-009).
- **`consentimento`:** ConsentBanner fixo na base (compact: largura total; ≥ 600: cartão de até 560 px à esquerda). "Recusar" e "Aceitar" têm o **mesmo peso** (`--secondary`), "Preferências" abre as categorias (Necessários, sempre ativo; Análise, desmarcado). "Preferências de cookies" no rodapé reabre o aviso em qualquer estado.
- **`en-US`:** todos os textos em inglês; o botão de idioma também troca em qualquer estado.

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/` (SiteHeader, SiteFooter, StoreBadge e Accordion ainda estão em `1-rascunho`).
- Os estados cobrem os requisitos citados, nos temas claro e escuro, em 390, 768 e 1440 px.
- Os pontos "a confirmar" desta tela em `landing-page.md` foram decididos ou aceitos como estão.
