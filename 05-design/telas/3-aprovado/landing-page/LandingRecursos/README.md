---
id: TELA-LND-RECURSOS
status: aprovado
modulo: landing-page
componentes: [SiteHeader, SiteFooter, StoreBadge, Button, IconButton, Chip, Badge, Avatar, Card, MealCard, ProgressBar, ListItem, ChatBubble, ConsentBanner, Banner, Field, ActionDock]
deriva_de: [01-requisitos-funcionais/06-landing-page, 00-visao/proposta-de-valor, 00-visao/roadmap, 05-design/marca, 05-design/telas/landing-page.md]
afeta: [landing-page]
atualizado: 2027-01-02
aprovado_em: 2027-01-02
---

# Recursos (`/features/`)

Protótipo: [`LandingRecursos.dc.html`](LandingRecursos.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)). Página inteira e responsiva. A barra "Protótipo" flutuante troca estado, tema e tamanho e pode ser ocultada; `&dock=0` abre sem ela.

| | |
|---|---|
| Estados (`?state=`) | `lista-de-espera` (**padrão**: modo lista de espera, o estado de lançamento da landing; `padrao` abre este estado), `lojas` (depois do lançamento do app), `consentimento`, `en-US` |
| Tema (`?theme=`) | `system`, `light`, `dark` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`, moldura de 390, 673, 1024 e 1440 px): amostra do app abaixo do texto até o foldable e ao lado a partir do tablet; plataformas em três colunas a partir do foldable. ActionDock "Quero ser avisado" só no `compact`, no modo lista de espera |
| Requisitos | RF-LND-RECURSOS-001 a -006; RF-LND-ESPERA-001 e -002 (chamada final no modo lista de espera); RF-LND-INICIO-001, -011 (cabeçalho e rodapé) |
| Componentes do design system | [SiteHeader](../../../../design-system/componentes/3-aprovado/SiteHeader/README.md), [SiteFooter](../../../../design-system/componentes/3-aprovado/SiteFooter/README.md), [StoreBadge](../../../../design-system/componentes/3-aprovado/StoreBadge/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [MealCard](../../../../design-system/componentes/3-aprovado/MealCard/README.md), [ProgressBar](../../../../design-system/componentes/3-aprovado/ProgressBar/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [ChatBubble](../../../../design-system/componentes/3-aprovado/ChatBubble/README.md), [ConsentBanner](../../../../design-system/componentes/3-aprovado/ConsentBanner/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md) |
| Classes usadas | `mfp-chip` (atalhos "Nesta página"), `mfp-meal-card` + `mfp-macro-legend`, `mfp-progress--saude`, `mfp-chat-bubble--user|--assistant`, `mfp-list--divided` + `mfp-badge--success|warning|info`, `mfp-store-badge`, `mfp-button--primary --lg`, `mfp-field` (lista de espera), `mfp-action-dock` (só `compact`) |

Visão do módulo, rastreabilidade e pontos a confirmar: [`landing-page.md`](../../../landing-page.md).

## Estrutura

Título e atalhos (chips que levam às âncoras `#nutrition`, `#health-and-fitness`, `#assistant`, `#family`, em inglês e iguais nos dois idiomas). Endereço: `/features/` em en-US e `/pt-br/features/` em pt-BR. Cada módulo é uma seção com texto e lista de definições à esquerda e, à direita (abaixo, no celular), uma amostra real do app sobre a cor do módulo. Fecha com "Em todas as telas que você usa" e os mesmos destinos da página inicial.

Família e convites aparece aqui (e não só na inicial) porque é o que destrava o resto: convite por link de 7 dias e uso único, dependentes sem conta, papéis.

**Rodada r07 (2027-01-02):** O assistente leva o selo "Em breve" até responder em produção (`DIV-2882`) e mostra quatro pedidos com o resultado (`DIV-180`). "Entrada com Google" abre a seção da família (`DIV-179`).

## Estados

- **`lista-de-espera` (padrão) / `en-US`:** como acima; a chamada final (`#waitlist`) tem a inscrição na lista de espera (só o e-mail e "Quero ser avisado", resposta "Confira seu e-mail"), como na [LandingInicio](../LandingInicio/README.md). No `compact`, "Quero ser avisado" fica num [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md) fixo que leva à inscrição; ele aparece depois do topo da página e some quando a chamada final entra (a confirmar em `landing-page.md`).
- **`lojas`:** depois do lançamento do app, a chamada final (`#get-the-app`) mostra os selos das lojas e "Usar no navegador"; sem ActionDock.
- **`consentimento`:** o mesmo aviso da página inicial.

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro, nos quatro tamanhos (`compact`, `medium`, `expanded`, `large`).
- Os pontos "a confirmar" desta tela em `landing-page.md` foram decididos ou aceitos como estão.
