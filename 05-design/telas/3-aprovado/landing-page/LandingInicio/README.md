---
id: TELA-LND-INICIO
status: aprovado
modulo: landing-page
componentes: [SiteHeader, SiteFooter, StoreBadge, Accordion, ActionDock, Button, IconButton, Badge, Avatar, Card, MealCard, ProgressBar, ListItem, Chip, Composer, ChatBubble, ConfirmCard, Banner, Field, Checkbox, ConsentBanner]
deriva_de: [01-requisitos-funcionais/06-landing-page, 00-visao/proposta-de-valor, 00-visao/roadmap, 05-design/marca, 05-design/telas/landing-page.md]
afeta: [landing-page]
atualizado: 2027-01-02
aprovado_em: 2027-01-02
---

# Página inicial (`/`)

Protótipo: [`LandingInicio.dc.html`](LandingInicio.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)). Página inteira e responsiva. A barra "Protótipo" flutuante troca estado, tema e tamanho e pode ser ocultada; `&dock=0` abre sem ela.

Endereço: `my-family-pal.com/` em en-US (idioma primário) e `my-family-pal.com/pt-br/` em pt-BR (secundário). Todas as URLs são em inglês; o pt-BR usa o prefixo `/pt-br/` com os mesmos caminhos (decisão do responsável na rodada r01 da landing, 2026-12-08).

| | |
|---|---|
| Estados (`?state=`) | `lista-de-espera` (**padrão**: modo lista de espera, o estado de lançamento da landing), `lojas` (depois do lançamento do app: selos das lojas), `consentimento` (aviso de cookies aberto), `preferencias` (painel de preferências aberto pelo rodapé), `recusado` (medição recusada: página completa, sem GA4), `sugestao-idioma` (página en-US com a sugestão "Ver em português?"), `en-US` (textos em inglês) |
| Tema (`?theme=`) | `system`, `light`, `dark` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`, moldura de 390, 673, 1024 e 1440 px): uma coluna e menu no celular e no foldable; hero em duas colunas, módulos em três e perguntas com a introdução fixa a partir do tablet; conteúdo limitado a `size-content-max` na web. ActionDock "Quero ser avisado" só no `compact` |
| Requisitos | RF-LND-INICIO-001 a -011; RF-LND-ESPERA-001 a -003 (estado `lista-de-espera`); RF-LND-COOKIES-001, -002 (estado `consentimento`), RF-LND-COOKIES-003 e -006 (estado `recusado`), RF-LND-COOKIES-004 e -005 (estado `preferencias`); RF-LND-IDIOMA-001, -003, -006; RF-LND-IDIOMA-002 (estado `sugestao-idioma`), RF-LND-IDIOMA-004 e -005 (endereço por idioma e idioma levado ao app, nas notas da barra do protótipo) |
| Componentes do design system | [SiteHeader](../../../../design-system/componentes/3-aprovado/SiteHeader/README.md), [SiteFooter](../../../../design-system/componentes/3-aprovado/SiteFooter/README.md), [StoreBadge](../../../../design-system/componentes/3-aprovado/StoreBadge/README.md), [Accordion](../../../../design-system/componentes/3-aprovado/Accordion/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [MealCard](../../../../design-system/componentes/3-aprovado/MealCard/README.md), [ProgressBar](../../../../design-system/componentes/3-aprovado/ProgressBar/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [Composer](../../../../design-system/componentes/3-aprovado/Composer/README.md), [ChatBubble](../../../../design-system/componentes/3-aprovado/ChatBubble/README.md), [ConfirmCard](../../../../design-system/componentes/3-aprovado/ConfirmCard/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [ConsentBanner](../../../../design-system/componentes/3-aprovado/ConsentBanner/README.md) |
| Classes usadas | `mfp-site-header`, `mfp-brand-logo`, `mfp-store-badges` + `mfp-store-badge`, `mfp-button--primary|secondary --lg|--sm`, `mfp-meal-card` + `mfp-macro-bar`, `mfp-list--divided` + `mfp-list-item--compact`, `mfp-progress--saude`, `mfp-composer--entry` + `mfp-chip--suggestion`, `mfp-chat` + `mfp-chat-bubble--user|--assistant` + `mfp-chat-result`, `mfp-confirm-card`, `mfp-badge--info|success`, `mfp-accordion`, `mfp-field` (lista de espera), `mfp-action-dock` (só `compact`, lista de espera), `mfp-banner--success|info` (inscrição; aviso e painel de cookies), `mfp-checkbox` (preferências), `mfp-icon-button` (fechar o painel), `mfp-site-footer` |

Visão do módulo, rastreabilidade e pontos a confirmar: [`landing-page.md`](../../../landing-page.md).

## Seções (de cima para baixo)

| Seção | Âncora | O que mostra |
|---|---|---|
| Cabeçalho | — | Logotipo oficial, Recursos (`/features/`), Privacidade (`/privacy/`), Perguntas (`/#faq`), troca de idioma, "Entrar" (`/app`). Abaixo de 840 px, menu |
| Hero | — | "A rotina da família, num só lugar." + proposta de valor; no modo lista de espera, e-mail + **"Quero ser avisado"** (ação primária, abeto); depois do lançamento do app, selos das lojas + **"Usar no navegador"**; à direita, a parede de armários (ilustração de marca) com um MealCard real |
| Como funciona | `#how-it-works` | Três passos numerados (é sequência de verdade): entrar com Google, convidar pelo link, planejar a semana |
| Módulos | `#modules` | Três "portas" nas cores de módulo (Alimentação, Saúde e exercícios, Assistente), cada uma com um pedaço real do app (lista da semana, barras de objetivo, Composer) |
| Assistente | `#assistant` | Faixa da marca com uma conversa: pedido do usuário, resposta com resultado e ConfirmCard ("Salvar cardápio" / "Agora não") |
| Privacidade e dependentes | `#privacy` | Perfil da Lia (Dependente, sem conta) e quatro compromissos; links para a política e para excluir a conta |
| Em breve | — | Calendário/tarefas/lembretes, Medicação, Plano de estudo, Finanças, sem ordem e sem data |
| Perguntas frequentes | `#faq` | Accordion; sem pergunta de preço (RN-LND-INICIO-009) |
| Chamada final | `#waitlist` (lista de espera) ou `#get-the-app` (lojas) | Mesmos destinos do hero: a inscrição na lista de espera ou, depois do lançamento do app, os selos e "Usar no navegador" |
| Rodapé | — | Produto, Legal (com "Preferências de cookies"), Idioma, linha legal |

**Rodada r07 (2027-01-02):** A seção e o cartão do assistente levam o selo "Em breve" até ele responder em produção (`DIV-2882`). "Calendário, tarefas e lembretes" diz que já dá para usar no navegador (`DIV-2883`). "Onde funciona?" muda com o modo: na lista de espera, os apps chegam em breve (`DIV-182`).

## Estados

A ordem dos estados segue a vida da landing: ela é o **primeiro artefato lançado** e entra no ar **antes do app**, no modo lista de espera; os selos das lojas só aparecem depois do lançamento do app.

- **`lista-de-espera` (padrão, lançamento inicial):** selo "Em breve para Android e iPhone", campo de e-mail e "Quero ser avisado" (primária) no hero e na chamada final (`#waitlist`); "Entrar" continua no cabeçalho, para quem já foi convidado a testar (RF-LND-ESPERA-001). Enviar mostra Banner `--success` "Confira seu e-mail" (resposta igual para e-mail novo ou já inscrito; duplo opt-in, RN-LND-ESPERA-005/-009). A inscrição confirmada **não tem data de vencimento**; o aviso de lançamento será definido por requisito futuro. A confirmação, o link vencido e a saída ficam em [LandingListaDeEspera](../LandingListaDeEspera/README.md); os e-mails, em [EmailListaDeEspera](../EmailListaDeEspera/README.md). Os estados `consentimento`, `preferencias`, `recusado`, `sugestao-idioma` e `en-US` mostram a página neste modo. `?state=padrao` e `?state=pre-lancamento` (nomes antigos) abrem este estado.
- **ActionDock no celular (regra 11, a confirmar):** no `compact`, "Quero ser avisado" fica num [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md) fixo no rodapé, que leva à inscrição da chamada final (`#waitlist`). Ele aparece quando o hero (que já tem o formulário) sai da tela e some quando a chamada final entra, para não repetir o botão ao lado do campo. A partir de `medium` não há dock: a página tem várias chamadas e o hero e a chamada final já seguram a inscrição.
- **`lojas` (depois do lançamento do app):** ordem dos destinos é a do computador (RN-LND-INICIO-005: dois selos e "Usar no navegador" como primária). No Android/iPhone a loja da plataforma vem em destaque; o protótipo não desenha essa variação (ver pontos a confirmar no índice). Sem ActionDock: a ação são os selos, que não são botão.
- **`consentimento`:** ConsentBanner que não cobre a chamada principal (`DEC-1040`): abaixo de 840 px, no topo da página, acima do cabeçalho, empurrando o conteúdo; a partir de 840 px, cartão fixo no canto inferior direito (até 560 px e 38% da janela). "Recusar" e "Aceitar" têm o **mesmo peso** (`--secondary`), "Personalizar" abre as categorias (Necessários, sempre ativo; Análise, desmarcado). Tocar em qualquer um fecha o aviso e grava a escolha (RN-LND-COOKIES-003).
- **`preferencias`:** painel de preferências, aberto por "Preferências de cookies" no rodapé de qualquer página (RF-LND-COOKIES-004). Fixo na base (compact: largura total; ≥ 600: cartão de até 560 px à esquerda) e com o mesmo Banner do aviso, não bloqueia a página (`role="dialog"`, `aria-modal="false"`). Mostra a **escolha atual com a data** ("análise aceita em 8 de dezembro de 2026"), as duas categorias com Análise marcada conforme a escolha, e a frase de validade: a escolha é lembrada por **12 meses** neste navegador e vale também no web-app em `/app` (RF-LND-COOKIES-005, [sugestão LND-P-10]); desligar a análise apaga os cookies dela. Ações: "Cancelar" (`--text`, nada muda) e "Salvar escolhas" (`--primary`); o X também fecha sem salvar. O protótipo abre com "aceito" para mostrar a retirada; em `recusado`, o mesmo painel mostra "análise recusada" e permite dar o consentimento depois.
- **`recusado`:** a página inteira, sem aviso e sem medição (RF-LND-COOKIES-003, -006): todas as seções, troca de idioma, perguntas frequentes, selos, "Usar no navegador", "Entrar" e a lista de espera funcionam do mesmo jeito. A diferença não aparece na página (não há punição nem lembrete); a nota "Medição" da barra do protótipo diz "desligada (recusado): nenhum script, cookie ou requisição do GA4". Sem escolha, a nota diz que nada do GA4 carrega antes da resposta; ao aceitar, que o GA4 passa a carregar a partir dali (eventos sem dado pessoal, `/invite/:token` normalizado, RN-LND-COOKIES-006).
- **`sugestao-idioma`:** visitante sem idioma escolhido, navegador em português, abrindo `my-family-pal.com/` (RF-LND-IDIOMA-002, [sugestão LND-P-02]). A página abre **em en-US**, sem redirecionar, e mostra logo abaixo do cabeçalho uma faixa discreta (`bg-subtle`, no fluxo da página, sem cobrir o hero) com "Ver em português?", "Ver em português" (`--secondary`) e "Continuar em inglês" (`--text`). A faixa fica em pt-BR (`lang="pt-BR"`). "Ver em português" troca a página para pt-BR e lembra a escolha; "Continuar em inglês" some com a faixa e lembra a dispensa (RN-LND-IDIOMA-005). Ignorada, a faixa continua visível.
- **`en-US`:** todos os textos em inglês; o botão de idioma também troca em qualquer estado.

### Notas da barra do protótipo (comportamento sem tela)

A barra "Protótipo" mostra, para o estado e o idioma atuais:

- **Endereço:** `my-family-pal.com/` (en-US, sem prefixo) ou `my-family-pal.com/pt-br/` (pt-BR); e `hreflang` en-US, pt-BR e `x-default` (en-US). É o RF-LND-IDIOMA-004 (endereço por idioma; rotas reservadas sem prefixo; sitemap com as duas versões).
- **Ao app:** "Entrar" e "Usar no navegador" abrem `/app/?lang=pt-BR` ou `?lang=en-US`, levando o idioma da página como idioma inicial do web-app; depois do login vale o idioma do perfil (RF-LND-IDIOMA-005, RN-LND-IDIOMA-007). No protótipo, o link leva à tela Login com `?lang=`.
- **Medição:** situação do GA4 conforme a escolha (sem escolha, aceito, recusado), para RF-LND-COOKIES-003 e -006.

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro, nos quatro tamanhos (`compact`, `medium`, `expanded`, `large`).
- Os pontos "a confirmar" desta tela em `landing-page.md` foram decididos ou aceitos como estão.
