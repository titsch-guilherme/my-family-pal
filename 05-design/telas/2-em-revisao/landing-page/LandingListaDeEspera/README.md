---
id: TELA-LND-LISTA-DE-ESPERA
status: proposto
modulo: landing-page
componentes: [SiteHeader, SiteFooter, StoreBadge, ActionDock, Button, Badge, Banner, Field, ConsentBanner, Checkbox]
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera, 03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md, 03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-lista-de-espera.md, 05-design/marca, 05-design/telas/landing-page.md]
afeta: [landing-page]
atualizado: 2026-12-11
---

# Lista de espera: confirmação e saída (`/waitlist/confirm`, `/waitlist/leave`)

Protótipo: [`LandingListaDeEspera.dc.html`](LandingListaDeEspera.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)). Página inteira e responsiva. A barra "Protótipo" flutuante troca estado, tema e tamanho e pode ser ocultada; `&dock=0` abre sem ela.

A landing é o primeiro artefato lançado e entra no ar antes do app, no modo lista de espera (decisão do responsável na rodada r01 da landing, 2026-12-08). Esta é a página que abre pelos links dos e-mails da lista ([EmailListaDeEspera](../../../3-aprovado/landing-page/EmailListaDeEspera/README.md)); a inscrição em si fica no estado `lista-de-espera` (padrão) de [LandingInicio](../LandingInicio/README.md) e na chamada final de [LandingRecursos](../LandingRecursos/README.md). A inscrição confirmada não tem data de vencimento; o aviso de lançamento será definido por requisito futuro.

| | |
|---|---|
| Estados (`?state=`) | `confirmado` (link de confirmação aberto no prazo), `link-expirado` (link vencido; inscrever de novo), `erro` (inscrever de novo falhou), `saiu-da-lista` (saída pelo link do e-mail), `lancado` (link aberto depois do lançamento; a definir por requisito futuro), `en-US` (`confirmado` em inglês) |
| Tema (`?theme=`) | `system`, `light`, `dark` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`, moldura de 390, 673, 1024 e 1440 px): uma coluna com a ilustração abaixo do texto até o foldable; texto e ilustração lado a lado a partir do tablet. A ação do estado fica no ActionDock em todos os tamanhos (largura total no `compact`, alinhada ao fim da coluna a partir do `medium`) |
| Requisitos | RF-LND-ESPERA-004 (estados `confirmado`, `link-expirado`), RF-LND-ESPERA-005 (estado `saiu-da-lista`); RF-LND-ESPERA-002 e -003 (formulário de nova inscrição em `link-expirado` e `erro`); RF-LND-ESPERA-006 (estado `lancado`, lista encerrada) |
| Componentes do design system | [SiteHeader](../../../../design-system/componentes/3-aprovado/SiteHeader/README.md), [SiteFooter](../../../../design-system/componentes/3-aprovado/SiteFooter/README.md), [StoreBadge](../../../../design-system/componentes/3-aprovado/StoreBadge/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [ConsentBanner](../../../../design-system/componentes/3-aprovado/ConsentBanner/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md) |
| Classes usadas | `mfp-badge--lg --success|--warning`, `mfp-action-dock` com `mfp-button--primary --lg` (+ `mfp-button--outline --lg`), `mfp-field` (+ `--error`), `mfp-banner--danger` (erro), `mfp-banner--success` (link reenviado), `mfp-store-badges`, `mfp-site-header`, `mfp-site-footer` |
| Contratos (propostos) | `CMD-ConfirmWaitlistEmail`, `CMD-LeaveWaitlist`, `CMD-JoinWaitlist` ([catálogo](../../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-lista-de-espera.md), [ADR-0037](../../../../../03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md)) |

Visão do módulo, rastreabilidade e pontos a confirmar: [`landing-page.md`](../../../landing-page.md).

## Como a página funciona

O link do e-mail traz o token no fragmento (`/waitlist/confirm#t=...` ou `/waitlist/leave#t=...`, ADR-0037, seção 7). A página lê o token depois de carregar e envia o command; a pré-visualização automática do link pelo cliente de e-mail não confirma nem exclui nada. Cabeçalho e rodapé completos da landing; a página não é indexada.

Layout igual ao do 404: texto à esquerda (selo, título, frase) e, à direita (abaixo no celular), a parede de armários reduzida, decorativa (`aria-hidden`): com a bola rosé no lugar (confirmado, lançado), sem a bola (saiu da lista) ou com a porta tracejada (link vencido, erro).

**Ação primária no ActionDock (regra 11 do design system):** a ação de cada estado fica numa faixa fixa no rodapé da página, sempre visível: "Ver recursos" (`--primary`) com "Ir para o início" (`--outline`) ao lado em `confirmado`; o envio "Quero ser avisado" do formulário em `link-expirado` e `erro` (o botão do dock envia o formulário do campo de e-mail, `form="wl-form"`); "Ir para o início" (`--primary`) com "Ver recursos" em `saiu-da-lista`. No `compact` os botões ocupam a largura toda; a partir do `medium` alinham ao fim da coluna de conteúdo. `lancado` não tem dock: a ação são os selos das lojas, que não são botão. Depois de enviar ("Confira seu e-mail"), o dock some.

## Estados

- **`confirmado`:** `CMD-ConfirmWaitlistEmail` aceito (ou repetido, que devolve o mesmo sucesso). Selo `--success` "E-mail confirmado", título "Pronto! Vamos avisar você quando o app for lançado." (texto do RF-LND-ESPERA-004), frase que reforça o uso único do e-mail, o idioma do aviso e que a inscrição não vence (fica na lista até a pessoa sair), "Ver recursos" (`--primary`) e "Ir para o início" (`--outline`) no ActionDock, e a lembrança de que todo e-mail tem "Sair da lista".
- **`link-expirado`:** resposta `422 waitlist-link-unavailable` (token vencido, desconhecido ou de inscrição já apagada; um só erro, sem revelar qual). Selo `--warning` "Link vencido" (latão: atenção), "Este link venceu." e o formulário de nova inscrição, igual ao da página inicial: só o e-mail, "Quero ser avisado" (`--primary`, no ActionDock), o texto de uso do e-mail, "para pessoas adultas" e o link para a seção da política (RF-LND-ESPERA-003). E-mail inválido mostra "Digite um e-mail válido" no campo; enviado, Banner `--success` "Confira seu e-mail" com o mesmo texto para e-mail novo ou já inscrito.
- **`erro`:** a nova inscrição falhou (serviço fora, `429` do limite de tentativas): Banner `--danger` "Não foi possível fazer a inscrição agora." e o e-mail continua no campo (RF-LND-ESPERA-002, E2/E3 do `FL-LND-ESPERA-01`).
- **`saiu-da-lista`:** `CMD-LeaveWaitlist` aceito; abrir o link de novo, ou com token desconhecido, mostra a **mesma** mensagem, sem erro (RF-LND-ESPERA-005). Sem selo: "Você saiu da lista e seu e-mail foi apagado.", sem login e sem pedir confirmação. Ações "Ir para o início" e "Ver recursos" no ActionDock.
- **`lancado` (a definir por requisito futuro):** link aberto depois do aviso de lançamento, com a lista encerrada (as rotas da lista respondem `422 waitlist-closed`, ADR-0037): "O My Family Pal já foi lançado.", selos das lojas e "Usar no navegador" (`--primary`). Mesma moldura do modo lançamento (RF-LND-ESPERA-006: a inscrição não aparece mais). Como a lista é avisada e encerrada será definido por requisito futuro; o estado fica como referência.
- **`en-US`:** o estado `confirmado` em inglês; o idioma da página segue o idioma da inscrição, e o botão de idioma troca em qualquer estado.

"Preferências de cookies" no rodapé reabre o aviso de cookies, como nas outras páginas; nada aqui depende do consentimento (RF-LND-COOKIES-006).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro, nos quatro tamanhos (`compact`, `medium`, `expanded`, `large`).
- Os pontos "a confirmar" desta tela em `landing-page.md` foram decididos ou aceitos como estão.
