---
id: REV-LND-2026-12-08-r01
status: registrado
deriva_de: [10-revisoes-de-requisitos/06-landing-page/revisoes/2026-12-08-r01/decisoes.json]
afeta: [01-requisitos-funcionais/06-landing-page]
atualizado: 2026-12-08
---

# Rodada 2026-12-08-r01 — 06-landing-page

Revisor: **—** · exportado em 2026-12-08T21:48:56.801Z · registrado em 2026-12-08T22:08:05

Resultado: **102 aprovados**, **2 rejeitados (retrabalho)**, 0 sem decisão, de 104 itens.

## Retrabalho (rejeitados)

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Capacidade | CAP-LND-LEGAL | conteudo-legal | todas as URLS devem ser em inglês, fazer ripple effect dessa decisao por todos os requisitos |
| Requisito | RF-LND-LEGAL-004 | Página pública de exclusão de conta | URLs são em ingles, portugues é apenas um dos idiomas de apresentação e o secundário na app, revisar guides de requisitos e design para garantir isso, EUA é o target primario Definir como requisito HARD para o codigo, todo o código deve ser gerado em ingles |

## Aprovados

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Módulo | MOD-LND | 06-landing-page | — |
| Capacidade | CAP-LND-COOKIES | consentimento-de-cookies | — |
| Requisito | RF-LND-COOKIES-001 | Aviso de cookies na primeira visita | — |
| Requisito | RF-LND-COOKIES-002 | Aceitar ou recusar com o mesmo esforço | — |
| Requisito | RF-LND-COOKIES-003 | Medição só depois do consentimento | — |
| Requisito | RF-LND-COOKIES-004 | Rever a escolha pelo rodapé | — |
| Requisito | RF-LND-COOKIES-005 | Escolha lembrada e renovada [sugestão LND-P-10] | — |
| Requisito | RF-LND-COOKIES-006 | Landing completa sem consentimento | — |
| Requisito | RF-LND-LEGAL-001 | Política de privacidade pública | O requisito deve ser agnostico a ambiente e deve funcionar no ambiente de dev. tambem |
| Requisito | RF-LND-LEGAL-002 | Termos de uso públicos | — |
| Requisito | RF-LND-LEGAL-003 | Versão e data de vigência dos textos legais | — |
| Requisito | RF-LND-LEGAL-005 | Endereços legais estáveis para apps e lojas | — |
| Capacidade | CAP-LND-IDIOMA | idioma-e-regiao | — |
| Requisito | RF-LND-IDIOMA-001 | Todo o conteúdo em en-US e pt-BR | — |
| Requisito | RF-LND-IDIOMA-002 | Idioma da primeira visita [sugestão LND-P-02] | — |
| Requisito | RF-LND-IDIOMA-003 | Trocar o idioma na mesma página | — |
| Requisito | RF-LND-IDIOMA-004 | Endereço por idioma e indicação aos buscadores [sugestão LND-P-02] | — |
| Requisito | RF-LND-IDIOMA-005 | Idioma levado ao app [sugestão LND-P-02] | — |
| Requisito | RF-LND-IDIOMA-006 | Selos das lojas e formatos por idioma | — |
| Capacidade | CAP-LND-ESPERA | lista-de-espera | — |
| Requisito | RF-LND-ESPERA-001 | Modo lista de espera no lugar dos selos das lojas [sugestão LND-P-01] | — |
| Requisito | RF-LND-ESPERA-002 | Inscrever o e-mail [sugestão LND-P-01] | — |
| Requisito | RF-LND-ESPERA-003 | Informar o uso do e-mail e registrar o consentimento [sugestão LND-P-01] | — |
| Requisito | RF-LND-ESPERA-004 | Confirmar o e-mail [sugestão LND-P-01] | — |
| Requisito | RF-LND-ESPERA-005 | Sair da lista [sugestão LND-P-01] | — |
| Requisito | RF-LND-ESPERA-006 | Aviso de lançamento e fim do modo lista de espera [sugestão LND-P-01] | — |
| Capacidade | CAP-LND-INICIO | pagina-inicial | — |
| Requisito | RF-LND-INICIO-001 | Cabeçalho: logotipo, navegação, idioma e "Entrar" | — |
| Requisito | RF-LND-INICIO-002 | Proposta de valor e chamada principal (hero) | — |
| Requisito | RF-LND-INICIO-003 | Obter o app conforme o dispositivo [sugestão LND-P-07] | — |
| Requisito | RF-LND-INICIO-004 | Como funciona em 3 passos | — |
| Requisito | RF-LND-INICIO-005 | Módulos do produto | — |
| Requisito | RF-LND-INICIO-006 | Destaque do assistente AI Native | — |
| Requisito | RF-LND-INICIO-007 | Privacidade e menores | — |
| Requisito | RF-LND-INICIO-008 | Em breve: módulos futuros [sugestão LND-P-06] | — |
| Requisito | RF-LND-INICIO-009 | Perguntas frequentes | — |
| Requisito | RF-LND-INICIO-010 | Chamada final | — |
| Requisito | RF-LND-INICIO-011 | Rodapé | — |
| Capacidade | CAP-LND-INEXISTENTE | pagina-nao-encontrada | — |
| Requisito | RF-LND-INEXISTENTE-001 | Página 404 própria com caminhos de volta | — |
| Requisito | RF-LND-INEXISTENTE-002 | Endereços reservados não usam o 404 da landing | — |
| Capacidade | CAP-LND-RECURSOS | recursos | — |
| Requisito | RF-LND-RECURSOS-001 | Página de recursos com seções por módulo | — |
| Requisito | RF-LND-RECURSOS-002 | Seção Família e convites | — |
| Requisito | RF-LND-RECURSOS-003 | Seção Alimentação | — |
| Requisito | RF-LND-RECURSOS-004 | Seção Saúde e exercícios | — |
| Requisito | RF-LND-RECURSOS-005 | Seção Assistente | — |
| Requisito | RF-LND-RECURSOS-006 | Chamada para obter o app no fim da página | — |
| Pergunta em aberto | LND-P-01 | A landing entra no lançamento ou antes, com lista de espera? Se houver lista, o que ela coleta, onde guarda, por quanto tempo e como avisa o lançamento? | ela entra antes no modo lista de espera, ela será o primeiro artefato a ser lançado  Definir modo de storage, seguindo as definicoes atuais de arquitetura, sem data de vencimento, e aviso de lançamento a ser definido por requisito futuro |
| Pergunta em aberto | LND-P-02 | Como ficam os endereços por idioma (prefixo, slugs traduzidos) e como se escolhe o idioma da primeira visita? | seguir sugestao |
| Pergunta em aberto | LND-P-03 | Que contato público a landing oferece (suporte, privacidade, quem não consegue entrar para excluir a conta)? | definir email como support@my-family-pal.com |
| Pergunta em aberto | LND-P-04 | Há prova social (depoimentos, avaliações, número de famílias) antes de haver usuários? | seguir sugestão |
| Pergunta em aberto | LND-P-05 | A landing fala de preço ou de plano gratuito? | — |
| Pergunta em aberto | LND-P-06 | A seção "Em breve" mostra quais módulos futuros e com que linguagem, já que a ordem depois da fase 2 é hipótese (`VIS-PQ-09`)? | — |
| Pergunta em aberto | LND-P-07 | Quais destinos a chamada principal oferece em cada dispositivo? "Usar no navegador" aparece no celular? | — |
| Pergunta em aberto | LND-P-08 | Textos finais de marketing, perguntas frequentes, privacidade e termos; publicar em `prod` só a versão final? | — |
| Pergunta em aberto | LND-P-09 | Ids reais das fichas na Google Play e na App Store | — |
| Pergunta em aberto | LND-P-10 | Ferramenta de consentimento, validade da escolha e se a escolha vale também para o `web-app` na mesma origem | — |
| Pergunta em aberto | LND-P-11 | Conteúdo em CMS ou versionado no repositório? | — |
| Pergunta em aberto | LND-P-12 | Idioma padrão da landing e nome "My Family Pal" em outros mercados | — |
| Pergunta em aberto | LND-P-13 | Página pública de exclusão de conta exigida pelas lojas | — |
| ADR | ADR-0003 | Domínio `my-family-pal.com` e roteamento por path no CloudFront | — |
| ADR | ADR-0004 | Frontends web estáticos em S3 privado + CloudFront | — |
| ADR | ADR-0012 | Monitoramento de mobile e frontends web | — |
| ADR | ADR-0013 | Feature toggles | — |
| ADR | ADR-0014 | Privacidade, retenção e amostragem da telemetria | — |
| ADR | ADR-0015 | Identidade com Amazon Cognito, Google federado e claims de família | — |
| ADR | ADR-0017 | O assistente age com as capacidades do usuário (repasse do token no MVP) | — |
| ADR | ADR-0023 | Convites por link universal, share nativo e deferred deep link sem terceiros | — |
| ADR | ADR-0027 | Paleta da marca (sem cor dinâmica) e Liquid Glass só na moldura do iOS 26 | — |
| ADR | ADR-0032 | Frontends web: React 19.3.1 em Node 26.14.0, arquitetura hexagonal; `web-app` em microfrontends com webpack 5 + Module Federation 2 | — |
| ADR | ADR-0037 | Lista de espera da landing: serviço próprio e temporário (`servico-lista-de-espera`), duplo opt-in com Amazon SES e retenção curta | — |
| Componente | Accordion | Accordion | — |
| Componente | Avatar | Avatar | — |
| Componente | Badge | Badge | — |
| Componente | Banner | Banner | — |
| Componente | Button | Button | — |
| Componente | Card | Card | — |
| Componente | ChatBubble | ChatBubble | — |
| Componente | Checkbox | Checkbox | — |
| Componente | Chip | Chip | — |
| Componente | Composer | Composer | — |
| Componente | ConfirmCard | ConfirmCard | — |
| Componente | ConsentBanner | ConsentBanner | — |
| Componente | Field | Field | — |
| Componente | IconButton | IconButton | — |
| Componente | ListItem | ListItem (e MemberRow) | — |
| Componente | MealCard | MealCard | — |
| Componente | ProgressBar | ProgressBar (MacroBar e Spinner) | — |
| Componente | SiteFooter | SiteFooter | — |
| Componente | SiteHeader | SiteHeader | — |
| Componente | StoreBadge | StoreBadge | — |
| Tela | landing-page/EmailListaDeEspera | E-mails da lista de espera (confirmação e aviso de lançamento) | — |
| Tela | landing-page/Landing404 | Página não encontrada (404) | — |
| Tela | landing-page/LandingExcluirConta | Excluir conta (`/excluir-conta/`) | — |
| Tela | landing-page/LandingInicio | Página inicial (`/`) | — |
| Tela | landing-page/LandingListaDeEspera | Lista de espera: confirmação e saída (`/waitlist/confirm`, `/waitlist/leave`) | — |
| Tela | landing-page/LandingPrivacidade | Política de privacidade (`/privacidade/`) e modelo dos Termos de uso (`/termos/`) | — |
| Tela | landing-page/LandingRecursos | Recursos (`/recursos/`) | — |
| Fluxo | landing-page/01-visitante-ate-o-app | Fluxo 01. Visitante até o app | — |
| Fluxo | landing-page/02-cookies-e-idioma | Fluxo 02. Cookies, idioma e endereços | — |
| Fluxo | landing-page/03-lista-de-espera | Fluxo 03. Lista de espera | — |

## Atenção

Estes itens mudaram entre a geração da página e o registro; a decisão vale para a versão revisada e a próxima auditoria os marca como alterados:

- MOD:06-landing-page
- CAP:consentimento-de-cookies
- CAP:conteudo-legal
- CAP:idioma-e-regiao
- CAP:lista-de-espera
- CAP:pagina-inicial
- RF:RF-LND-INICIO-002
- RF:RF-LND-INICIO-005
- RF:RF-LND-INICIO-006
- RF:RF-LND-INICIO-008
- CAP:pagina-nao-encontrada
- CAP:recursos
- RF:RF-LND-RECURSOS-003
- RF:RF-LND-RECURSOS-004
- RF:RF-LND-RECURSOS-005
- ADR:ADR-0014
- ADR:ADR-0015
- ADR:ADR-0023
- ADR:ADR-0027
- ADR:ADR-0032
- ADR:ADR-0037
- COMP:Accordion
- COMP:Avatar
- COMP:Badge
- COMP:Banner
- COMP:Button
- COMP:Card
- COMP:ChatBubble
- COMP:Checkbox
- COMP:Chip
- COMP:Composer
- COMP:ConfirmCard
- COMP:ConsentBanner
- COMP:Field
- COMP:IconButton
- COMP:ListItem
- COMP:MealCard
- COMP:ProgressBar
- COMP:SiteFooter
- COMP:SiteHeader
- COMP:StoreBadge
- TELA:landing-page/EmailListaDeEspera
- TELA:landing-page/Landing404
- TELA:landing-page/LandingExcluirConta
- TELA:landing-page/LandingInicio
- TELA:landing-page/LandingListaDeEspera
- TELA:landing-page/LandingPrivacidade
- TELA:landing-page/LandingRecursos
- FLUXO:landing-page/01-visitante-ate-o-app
- FLUXO:landing-page/02-cookies-e-idioma
- FLUXO:landing-page/03-lista-de-espera

