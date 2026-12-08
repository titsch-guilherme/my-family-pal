---
id: TELA-LND-RECURSOS
status: aprovado
modulo: landing-page
componentes: [SiteHeader, SiteFooter, StoreBadge, Button, IconButton, Chip, Badge, Avatar, Card, MealCard, ProgressBar, ListItem, ChatBubble, ConsentBanner, Banner]
deriva_de: [01-requisitos-funcionais/06-landing-page, 00-visao/proposta-de-valor, 00-visao/roadmap, 05-design/marca, 05-design/telas/landing-page.md]
afeta: [landing-page]
atualizado: 2026-12-08
aprovado_em: 2026-12-08
---

# Recursos (`/recursos/`)

Protótipo: [`LandingRecursos.dc.html`](LandingRecursos.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)). Página inteira e responsiva: redimensione a janela (celular, tablet, desktop largo). A barra "Protótipo" flutuante pode ser ocultada; `&dock=0` abre sem ela.

| | |
|---|---|
| Estados (`?state=`) | `padrao`, `consentimento`, `en-US` |
| Tema (`?theme=`) | `system`, `light`, `dark` |
| Requisitos | RF-LND-RECURSOS-001 a -006; RF-LND-INICIO-001, -011 (cabeçalho e rodapé) |
| Componentes do design system | [SiteHeader](../../../../design-system/componentes/3-aprovado/SiteHeader/README.md), [SiteFooter](../../../../design-system/componentes/3-aprovado/SiteFooter/README.md), [StoreBadge](../../../../design-system/componentes/3-aprovado/StoreBadge/README.md), [Button](../../../../design-system/componentes/2-em-revisao/Button/README.md), [IconButton](../../../../design-system/componentes/2-em-revisao/IconButton/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [Badge](../../../../design-system/componentes/2-em-revisao/Badge/README.md), [Avatar](../../../../design-system/componentes/2-em-revisao/Avatar/README.md), [Card](../../../../design-system/componentes/2-em-revisao/Card/README.md), [MealCard](../../../../design-system/componentes/3-aprovado/MealCard/README.md), [ProgressBar](../../../../design-system/componentes/2-em-revisao/ProgressBar/README.md), [ListItem](../../../../design-system/componentes/2-em-revisao/ListItem/README.md), [ChatBubble](../../../../design-system/componentes/3-aprovado/ChatBubble/README.md), [ConsentBanner](../../../../design-system/componentes/3-aprovado/ConsentBanner/README.md), [Banner](../../../../design-system/componentes/2-em-revisao/Banner/README.md) |
| Classes usadas | `mfp-chip` (atalhos "Nesta página"), `mfp-meal-card` + `mfp-macro-legend`, `mfp-progress--saude`, `mfp-chat-bubble--user|--assistant`, `mfp-list--divided` + `mfp-badge--success|warning|info`, `mfp-store-badge`, `mfp-button--primary --lg` |

Visão do módulo, rastreabilidade e pontos a confirmar: [`landing-page.md`](../../../landing-page.md).

## Estrutura

Título e atalhos (chips que levam às âncoras `#alimentacao`, `#saude`, `#assistente`, `#familia`; em inglês `#meals`, `#health`, `#assistant`, `#family`, a confirmar com LND-P-02). Cada módulo é uma seção com texto e lista de definições à esquerda e, à direita (abaixo, no celular), uma amostra real do app sobre a cor do módulo. Fecha com "Em todas as telas que você usa" e os mesmos destinos da página inicial.

Família e convites aparece aqui (e não só na inicial) porque é o que destrava o resto: convite por link de 7 dias e uso único, menores sem conta, papéis.

## Estados

- **`padrao` / `en-US`:** como acima.
- **`consentimento`:** o mesmo aviso da página inicial.
- No modo lista de espera (RN-LND-ESPERA-001, modos exclusivos em todas as páginas), a chamada final troca selos e "Usar no navegador" pela inscrição, como na `LandingInicio` `pre-lancamento`. Não desenhado de novo aqui.

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/` (SiteHeader, SiteFooter, StoreBadge e Accordion ainda estão em `1-rascunho`).
- Os estados cobrem os requisitos citados, nos temas claro e escuro, em 390, 768 e 1440 px.
- Os pontos "a confirmar" desta tela em `landing-page.md` foram decididos ou aceitos como estão.
