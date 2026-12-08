---
id: TELA-LND-EMAIL-LISTA-DE-ESPERA
status: aprovado
modulo: landing-page
componentes: [SiteHeader, Button, Badge, StoreBadge]
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera, 03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md, 03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-lista-de-espera.md, 05-design/marca, 05-design/telas/landing-page.md]
afeta: [landing-page, servico-lista-de-espera]
atualizado: 2026-12-08
aprovado_em: 2026-12-08
---

# E-mails da lista de espera (confirmação e aviso de lançamento)

Protótipo: [`EmailListaDeEspera.dc.html`](EmailListaDeEspera.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)). Mostra o corpo do e-mail numa coluna de até 600 px sobre o fundo `bg-subtle`, com o cabeçalho da mensagem (remetente, assunto, prévia, cabeçalhos de saída e gatilho do envio) num quadro tracejado acima: o quadro é anotação do protótipo, não faz parte do corpo. A barra "Protótipo" troca estado, idioma e tema; `&dock=0` abre sem ela, `&lang=en` abre em inglês.

**Hipótese:** só existe se a PQ-009 escolher a lista de espera ([sugestão LND-P-01]). São os dois únicos modelos de e-mail da lista, cada um em pt-BR e en-US (RN-LND-ESPERA-006, ADR-0037, seção 2); nenhum outro uso do endereço.

| | |
|---|---|
| Estados (`?state=`) | `confirmacao` (duplo opt-in, logo após a inscrição), `aviso-lancamento` (único aviso, quando o app é lançado), `en-US` (`confirmacao` em inglês); `&lang=en` vale para os dois |
| Tema (`?theme=`) | `system`, `light`, `dark` (o modo escuro do cliente de e-mail) |
| Requisitos | RF-LND-ESPERA-004 (estado `confirmacao`), RF-LND-ESPERA-005 (link "Sair da lista" e saída em um clique nos dois modelos), RF-LND-ESPERA-006 (estado `aviso-lancamento`); RF-LND-ESPERA-003 (idioma da inscrição e uso único do e-mail no texto) |
| Componentes do design system | [SiteHeader](../../../../design-system/componentes/3-aprovado/SiteHeader/README.md) (só a classe `mfp-brand-logo` do logotipo), [Button](../../../../design-system/componentes/2-em-revisao/Button/README.md), [Badge](../../../../design-system/componentes/2-em-revisao/Badge/README.md), [StoreBadge](../../../../design-system/componentes/3-aprovado/StoreBadge/README.md) |
| Classes usadas | `mfp-brand-logo` (logotipo horizontal K3, claro e escuro), `mfp-button--primary --lg`, `mfp-badge--success`, `mfp-store-badges` + `mfp-store-badge` |
| Contratos (propostos) | `EVT-WaitlistSignupRequested` dispara a confirmação; `EVT-WaitlistLaunchNoticeStarted` dispara o aviso, um por inscrição confirmada (`EVT-WaitlistLaunchNoticeSent`); `CMD-ConfirmWaitlistEmail` e `CMD-LeaveWaitlist` pelos links ([catálogo](../../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-lista-de-espera.md), [ADR-0037](../../../../../03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md)) |

Visão do módulo, rastreabilidade e pontos a confirmar: [`landing-page.md`](../../../landing-page.md).

## Estrutura comum

1. Logotipo oficial K3 (`logotipo-horizontal.svg`; versão escura no tema escuro), 32 px de altura, com link para o início.
2. Título em Fraunces (28 px no celular, 32 px a partir de 600 px) e corpo em DM Sans 16 px.
3. Uma única ação primária em abeto (`mfp-button--primary --lg`). Nada em rosé; o latão não aparece.
4. Textos de apoio em 14 px (`text-secondary`).
5. Rodapé depois de uma régua: por que a pessoa recebeu o e-mail e para que o endereço é usado; **"Sair da lista"** (em negrito, sempre presente, RN-LND-ESPERA-007) e o link para a seção "Lista de espera" da Política de privacidade; nome e domínio.
6. Cabeçalhos `List-Unsubscribe` e `List-Unsubscribe-Post: List-Unsubscribe=One-Click` (RFC 8058): o cliente de e-mail oferece "Cancelar inscrição", que executa `CMD-LeaveWaitlist` sem abrir página. O link "Sair da lista" do corpo abre [LandingListaDeEspera](../LandingListaDeEspera/README.md) `saiu-da-lista`.

O idioma do e-mail é o da página em que a pessoa se inscreveu (guardado como `locale`), não o do navegador de quem abre.

## Estados

- **`confirmacao`:** assunto "Confirme seu e-mail na lista de espera do My Family Pal", prévia "Um toque e avisamos você quando o app for lançado.". Título "Confirme seu e-mail", uma frase, botão **"Confirmar meu e-mail"** e, abaixo, o endereço que o botão abre (`https://my-family-pal.com/waitlist/confirm#t=...`, token no fragmento) para quem não vê botões. Apoio: o link vale **7 dias** e, sem confirmação, a inscrição é descartada e nada mais chega (RN-LND-ESPERA-005); "Não foi você? Ignore este e-mail." O botão leva a LandingListaDeEspera `confirmado`.
- **`aviso-lancamento`:** assunto "O My Family Pal chegou", prévia "Já no Google Play e na App Store, e também no navegador.". Selo `--success` "Já disponível", título "O My Family Pal chegou às lojas.", duas frases (o aviso e o que o app faz), os dois selos das lojas no idioma do e-mail e **"Usar no navegador"** (primária, leva ao web-app com o idioma do e-mail). Apoio: login com Google, crianças sem conta, e que este é o **único** e-mail da lista e o endereço é apagado em até 30 dias (RN-LND-ESPERA-008, prazo da PQ-232).
- **`en-US`:** a confirmação em inglês ("Confirm your email", "Confirm my email", "Leave the list"); o seletor "Idioma" da barra (ou `&lang=en`) mostra também o aviso em inglês.

## Notas para a implementação

- O e-mail real é HTML de tabela com estilos em linha e largura fixa de 600 px (fluida abaixo disso); os valores vêm dos tokens (`bg-surface`, `text-primary`, `text-secondary`, `action-primary-*`, `border-default`), resolvidos em hex no build do modelo.
- O logotipo vai como imagem PNG gerada dos SVGs de `marca/logotipo/` (clientes de e-mail não exibem SVG), com `alt="My Family Pal"`. Os selos das lojas usam as imagens oficiais de cada loja no idioma do e-mail.
- Versão em texto puro com o mesmo conteúdo e os dois links por extenso.
- Nenhum rastreador: sem pixel de abertura e sem links reescritos para contagem de cliques (a landing não mede nada sem consentimento, RN-LND-COOKIES-002).

## A confirmar

| Pergunta | O que o protótipo desenha |
|---|---|
| PQ-232 remetente | `lista@my-family-pal.com`, nome "My Family Pal" |
| PQ-232 prazo depois do aviso | "em até 30 dias" no aviso de lançamento |
| LND-P-08 textos | Assuntos, prévias e corpos nos dois idiomas são provisórios |
| LND-P-09 ids das lojas | Selos com `href="#"` |

## Critério para aprovar

- A PQ-009 decidiu que há lista de espera; senão, a tela vai para o arquivo junto com a capacidade.
- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os dois modelos estão nos dois idiomas, nos temas claro e escuro, em 390 e 600 px ou mais.
- Os pontos "a confirmar" acima foram decididos ou aceitos como estão.
