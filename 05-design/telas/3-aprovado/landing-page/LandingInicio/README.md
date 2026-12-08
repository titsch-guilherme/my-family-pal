---
id: TELA-LND-INICIO
status: aprovado
modulo: landing-page
componentes: [SiteHeader, SiteFooter, StoreBadge, Accordion, Button, IconButton, Badge, Avatar, Card, MealCard, ProgressBar, ListItem, Chip, Composer, ChatBubble, ConfirmCard, Banner, Field, Checkbox, ConsentBanner]
deriva_de: [01-requisitos-funcionais/06-landing-page, 00-visao/proposta-de-valor, 00-visao/roadmap, 05-design/marca, 05-design/telas/landing-page.md]
afeta: [landing-page]
atualizado: 2026-12-08
aprovado_em: 2026-12-08
---

# Página inicial (`/`)

Protótipo: [`LandingInicio.dc.html`](LandingInicio.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)). Página inteira e responsiva: redimensione a janela (celular, tablet, desktop largo). A barra "Protótipo" flutuante pode ser ocultada; `&dock=0` abre sem ela.

| | |
|---|---|
| Estados (`?state=`) | `padrao` (apps nas lojas), `pre-lancamento` (lista de espera no lugar dos selos; hipótese LND-P-01), `consentimento` (aviso de cookies aberto), `preferencias` (painel de preferências aberto pelo rodapé), `recusado` (medição recusada: página completa, sem GA4), `sugestao-idioma` (página en-US com a sugestão "Ver em português?"), `en-US` (textos em inglês) |
| Tema (`?theme=`) | `system`, `light`, `dark` |
| Requisitos | RF-LND-INICIO-001 a -011; RF-LND-ESPERA-001 a -003 (estado `pre-lancamento`); RF-LND-COOKIES-001, -002 (estado `consentimento`), RF-LND-COOKIES-003 e -006 (estado `recusado`), RF-LND-COOKIES-004 e -005 (estado `preferencias`); RF-LND-IDIOMA-001, -003, -006; RF-LND-IDIOMA-002 (estado `sugestao-idioma`), RF-LND-IDIOMA-004 e -005 (endereço por idioma e idioma levado ao app, nas notas da barra do protótipo) |
| Componentes do design system | [SiteHeader](../../../../design-system/componentes/3-aprovado/SiteHeader/README.md), [SiteFooter](../../../../design-system/componentes/3-aprovado/SiteFooter/README.md), [StoreBadge](../../../../design-system/componentes/3-aprovado/StoreBadge/README.md), [Accordion](../../../../design-system/componentes/3-aprovado/Accordion/README.md), [Button](../../../../design-system/componentes/2-em-revisao/Button/README.md), [IconButton](../../../../design-system/componentes/2-em-revisao/IconButton/README.md), [Badge](../../../../design-system/componentes/2-em-revisao/Badge/README.md), [Avatar](../../../../design-system/componentes/2-em-revisao/Avatar/README.md), [Card](../../../../design-system/componentes/2-em-revisao/Card/README.md), [MealCard](../../../../design-system/componentes/3-aprovado/MealCard/README.md), [ProgressBar](../../../../design-system/componentes/2-em-revisao/ProgressBar/README.md), [ListItem](../../../../design-system/componentes/2-em-revisao/ListItem/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [Composer](../../../../design-system/componentes/3-aprovado/Composer/README.md), [ChatBubble](../../../../design-system/componentes/3-aprovado/ChatBubble/README.md), [ConfirmCard](../../../../design-system/componentes/3-aprovado/ConfirmCard/README.md), [Banner](../../../../design-system/componentes/2-em-revisao/Banner/README.md), [Field](../../../../design-system/componentes/2-em-revisao/Field/README.md), [Checkbox](../../../../design-system/componentes/2-em-revisao/Checkbox/README.md), [ConsentBanner](../../../../design-system/componentes/3-aprovado/ConsentBanner/README.md) |
| Classes usadas | `mfp-site-header`, `mfp-brand-logo`, `mfp-store-badges` + `mfp-store-badge`, `mfp-button--primary|secondary --lg|--sm`, `mfp-meal-card` + `mfp-macro-bar`, `mfp-list--divided` + `mfp-list-item--compact`, `mfp-progress--saude`, `mfp-composer--entry` + `mfp-chip--suggestion`, `mfp-chat` + `mfp-chat-bubble--user|--assistant` + `mfp-chat-result`, `mfp-confirm-card`, `mfp-badge--info|success`, `mfp-accordion`, `mfp-field` (lista de espera), `mfp-banner--success|info` (inscrição; aviso e painel de cookies), `mfp-checkbox` (preferências), `mfp-icon-button` (fechar o painel), `mfp-site-footer` |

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
- **`pre-lancamento`:** selo "Em breve para Android e iPhone", campo de e-mail e "Quero ser avisado" (primária) no hero e na chamada final; "Entrar" continua no cabeçalho, para quem já foi convidado a testar (RF-LND-ESPERA-001). Enviar mostra Banner `--success` "Confira seu e-mail" (resposta igual para e-mail novo ou já inscrito; duplo opt-in, RN-LND-ESPERA-005/-009). A confirmação, o link vencido e a saída ficam em [LandingListaDeEspera](../LandingListaDeEspera/README.md); os e-mails, em [EmailListaDeEspera](../EmailListaDeEspera/README.md).
- **`consentimento`:** ConsentBanner fixo na base (compact: largura total; ≥ 600: cartão de até 560 px à esquerda). "Recusar" e "Aceitar" têm o **mesmo peso** (`--secondary`), "Personalizar" abre as categorias (Necessários, sempre ativo; Análise, desmarcado). Tocar em qualquer um fecha o aviso e grava a escolha (RN-LND-COOKIES-003).
- **`preferencias`:** painel de preferências, aberto por "Preferências de cookies" no rodapé de qualquer página (RF-LND-COOKIES-004). No mesmo lugar e com o mesmo Banner do aviso, não bloqueia a página (`role="dialog"`, `aria-modal="false"`). Mostra a **escolha atual com a data** ("análise aceita em 8 de dezembro de 2026"), as duas categorias com Análise marcada conforme a escolha, e a frase de validade: a escolha é lembrada por **12 meses** neste navegador e vale também no web-app em `/app` (RF-LND-COOKIES-005, [sugestão LND-P-10]); desligar a análise apaga os cookies dela. Ações: "Cancelar" (`--text`, nada muda) e "Salvar escolhas" (`--primary`); o X também fecha sem salvar. O protótipo abre com "aceito" para mostrar a retirada; em `recusado`, o mesmo painel mostra "análise recusada" e permite dar o consentimento depois.
- **`recusado`:** a página inteira, sem aviso e sem medição (RF-LND-COOKIES-003, -006): todas as seções, troca de idioma, perguntas frequentes, selos, "Usar no navegador", "Entrar" e a lista de espera funcionam do mesmo jeito. A diferença não aparece na página (não há punição nem lembrete); a nota "Medição" da barra do protótipo diz "desligada (recusado): nenhum script, cookie ou requisição do GA4". Sem escolha, a nota diz que nada do GA4 carrega antes da resposta; ao aceitar, que o GA4 passa a carregar a partir dali (eventos sem dado pessoal, `/invite/:token` normalizado, RN-LND-COOKIES-006).
- **`sugestao-idioma`:** visitante sem idioma escolhido, navegador em português, abrindo `my-family-pal.com/` (RF-LND-IDIOMA-002, [sugestão LND-P-02]). A página abre **em en-US**, sem redirecionar, e mostra logo abaixo do cabeçalho uma faixa discreta (`bg-subtle`, no fluxo da página, sem cobrir o hero) com "Ver em português?", "Ver em português" (`--secondary`) e "Continuar em inglês" (`--text`). A faixa fica em pt-BR (`lang="pt-BR"`). "Ver em português" troca a página para pt-BR e lembra a escolha; "Continuar em inglês" some com a faixa e lembra a dispensa (RN-LND-IDIOMA-005). Ignorada, a faixa continua visível.
- **`en-US`:** todos os textos em inglês; o botão de idioma também troca em qualquer estado.

### Notas da barra do protótipo (comportamento sem tela)

A barra "Protótipo" mostra, para o estado e o idioma atuais:

- **Endereço:** `my-family-pal.com/` (en-US, sem prefixo) ou `my-family-pal.com/pt-br/` (pt-BR); e `hreflang` en-US, pt-BR e `x-default` (en-US). É o RF-LND-IDIOMA-004 (endereço por idioma; rotas reservadas sem prefixo; sitemap com as duas versões).
- **Ao app:** "Entrar" e "Usar no navegador" abrem `/app/?lang=pt-BR` ou `?lang=en-US`, levando o idioma da página como idioma inicial do web-app; depois do login vale o idioma do perfil (RF-LND-IDIOMA-005, RN-LND-IDIOMA-007). No protótipo, o link leva à tela Login com `?lang=`.
- **Medição:** situação do GA4 conforme a escolha (sem escolha, aceito, recusado), para RF-LND-COOKIES-003 e -006.

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/` (SiteHeader, SiteFooter, StoreBadge e Accordion ainda estão em `1-rascunho`).
- Os estados cobrem os requisitos citados, nos temas claro e escuro, em 390, 768 e 1440 px.
- Os pontos "a confirmar" desta tela em `landing-page.md` foram decididos ou aceitos como estão.
