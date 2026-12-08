---
id: TELA-LND-LISTA-DE-ESPERA
status: aprovado
modulo: landing-page
componentes: [SiteHeader, SiteFooter, StoreBadge, Button, Badge, Banner, Field, ConsentBanner, Checkbox]
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera, 03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md, 03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-lista-de-espera.md, 05-design/marca, 05-design/telas/landing-page.md]
afeta: [landing-page]
atualizado: 2026-12-08
aprovado_em: 2026-12-08
---

# Lista de espera: confirmação e saída (`/waitlist/confirm`, `/waitlist/leave`)

Protótipo: [`LandingListaDeEspera.dc.html`](LandingListaDeEspera.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)). Página inteira e responsiva: redimensione a janela (celular, tablet, desktop largo). A barra "Protótipo" flutuante pode ser ocultada; `&dock=0` abre sem ela.

**Hipótese:** só existe se a PQ-009 escolher publicar a landing antes das lojas ([sugestão LND-P-01]). É a página que abre pelos links dos e-mails da lista ([EmailListaDeEspera](../EmailListaDeEspera/README.md)); a inscrição em si fica no estado `pre-lancamento` de [LandingInicio](../LandingInicio/README.md).

| | |
|---|---|
| Estados (`?state=`) | `confirmado` (link de confirmação aberto no prazo), `link-expirado` (link vencido; inscrever de novo), `erro` (inscrever de novo falhou), `saiu-da-lista` (saída pelo link do e-mail), `lancado` (link aberto depois do lançamento), `en-US` (`confirmado` em inglês) |
| Tema (`?theme=`) | `system`, `light`, `dark` |
| Requisitos | RF-LND-ESPERA-004 (estados `confirmado`, `link-expirado`), RF-LND-ESPERA-005 (estado `saiu-da-lista`); RF-LND-ESPERA-002 e -003 (formulário de nova inscrição em `link-expirado` e `erro`); RF-LND-ESPERA-006 (estado `lancado`, lista encerrada) |
| Componentes do design system | [SiteHeader](../../../../design-system/componentes/3-aprovado/SiteHeader/README.md), [SiteFooter](../../../../design-system/componentes/3-aprovado/SiteFooter/README.md), [StoreBadge](../../../../design-system/componentes/3-aprovado/StoreBadge/README.md), [Button](../../../../design-system/componentes/2-em-revisao/Button/README.md), [Badge](../../../../design-system/componentes/2-em-revisao/Badge/README.md), [Banner](../../../../design-system/componentes/2-em-revisao/Banner/README.md), [Field](../../../../design-system/componentes/2-em-revisao/Field/README.md), [ConsentBanner](../../../../design-system/componentes/3-aprovado/ConsentBanner/README.md), [Checkbox](../../../../design-system/componentes/2-em-revisao/Checkbox/README.md) |
| Classes usadas | `mfp-badge--lg --success|--warning`, `mfp-button--primary --lg` + `mfp-button--outline --lg`, `mfp-field` (+ `--error`), `mfp-banner--danger` (erro), `mfp-banner--success` (link reenviado), `mfp-store-badges`, `mfp-site-header`, `mfp-site-footer` |
| Contratos (propostos) | `CMD-ConfirmWaitlistEmail`, `CMD-LeaveWaitlist`, `CMD-JoinWaitlist` ([catálogo](../../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-lista-de-espera.md), [ADR-0037](../../../../../03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md)) |

Visão do módulo, rastreabilidade e pontos a confirmar: [`landing-page.md`](../../../landing-page.md).

## Como a página funciona

O link do e-mail traz o token no fragmento (`/waitlist/confirm#t=...` ou `/waitlist/leave#t=...`, ADR-0037, seção 7). A página lê o token depois de carregar e envia o command; a pré-visualização automática do link pelo cliente de e-mail não confirma nem exclui nada. Cabeçalho e rodapé completos da landing; a página não é indexada.

Layout igual ao do 404: texto à esquerda (selo, título, frase, ações) e, à direita (abaixo no celular), a parede de armários reduzida, decorativa (`aria-hidden`): com a bola rosé no lugar (confirmado, lançado), sem a bola (saiu da lista) ou com a porta tracejada (link vencido, erro).

## Estados

- **`confirmado`:** `CMD-ConfirmWaitlistEmail` aceito (ou repetido, que devolve o mesmo sucesso). Selo `--success` "E-mail confirmado", título "Pronto! Vamos avisar você quando o app for lançado." (texto do RF-LND-ESPERA-004), frase que reforça o uso único do e-mail e o idioma do aviso, "Conhecer os recursos" (`--primary`) e "Ir para o início" (`--outline`), e a lembrança de que todo e-mail tem "Sair da lista".
- **`link-expirado`:** resposta `422 waitlist-link-unavailable` (token vencido, desconhecido ou de inscrição já apagada; um só erro, sem revelar qual). Selo `--warning` "Link vencido" (latão: atenção), "Este link venceu." e o formulário de nova inscrição, igual ao da página inicial: só o e-mail, "Quero ser avisado" (`--primary`), o texto de uso do e-mail, "para pessoas adultas" e o link para a seção da política (RF-LND-ESPERA-003). E-mail inválido mostra "Digite um e-mail válido" no campo; enviado, Banner `--success` "Confira seu e-mail" com o mesmo texto para e-mail novo ou já inscrito.
- **`erro`:** a nova inscrição falhou (serviço fora, `429` do limite de tentativas): Banner `--danger` "Não foi possível fazer a inscrição agora." e o e-mail continua no campo (RF-LND-ESPERA-002, E2/E3 do `FL-LND-ESPERA-01`).
- **`saiu-da-lista`:** `CMD-LeaveWaitlist` aceito; abrir o link de novo, ou com token desconhecido, mostra a **mesma** mensagem, sem erro (RF-LND-ESPERA-005). Sem selo: "Você saiu da lista e seu e-mail foi apagado.", sem login e sem pedir confirmação. Ações "Ir para o início" e "Conhecer os recursos".
- **`lancado`:** link aberto depois do aviso de lançamento, com a lista encerrada (as rotas da lista respondem `422 waitlist-closed`, ADR-0037): "O My Family Pal já foi lançado.", selos das lojas e "Usar no navegador" (`--primary`). Mesma moldura do modo lançamento (RF-LND-ESPERA-006: a inscrição não aparece mais).
- **`en-US`:** o estado `confirmado` em inglês; o idioma da página segue o idioma da inscrição, e o botão de idioma troca em qualquer estado.

"Preferências de cookies" no rodapé reabre o aviso de cookies, como nas outras páginas; nada aqui depende do consentimento (RF-LND-COOKIES-006).

## Critério para aprovar

- A PQ-009 decidiu que há lista de espera; senão, a tela vai para o arquivo junto com a capacidade.
- Todos os componentes acima estão em `design-system/componentes/3-aprovado/` (SiteHeader, SiteFooter e StoreBadge ainda estão em `1-rascunho`).
- Os estados cobrem os requisitos citados, nos temas claro e escuro, em 390, 768 e 1440 px.
- Os pontos "a confirmar" desta tela em `landing-page.md` foram decididos ou aceitos como estão.
