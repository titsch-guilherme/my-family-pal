---
id: MOD-LND
status: aprovado
deriva_de: [00-visao/proposta-de-valor, 00-visao/personas-e-jornadas, 00-visao/roadmap, 00-visao/glossario, 04-componentes/landing-page, 02-requisitos-nao-funcionais/02-por-componente/landing-page, 03-arquitetura/02-por-componente/landing-page, 08-governanca/backlog]
afeta: [landing-page, web-app, app-android, app-ios]
atualizado: 2026-12-08
---

# 06-landing-page

> **Módulo aprovado** na rodada `2026-12-08-r01` de `10-revisoes-de-requisitos/06-landing-page` (MOD-LND, 6 de 7 capacidades, 13 perguntas, ADRs, componentes, telas e fluxos). A capacidade `conteudo-legal` e o `RF-LND-LEGAL-004` foram rejeitados (URLs em inglês) e retrabalhados; o `RF-LND-LEGAL-001` foi ajustado a pedido do responsável (agnóstico de ambiente). Voltam na próxima rodada.

Página comercial pública do My Family Pal em `https://my-family-pal.com/` (e `https://dev.my-family-pal.com/` em `dev`). Fase do roadmap: **VIS-FASE-0** ("página comercial em `my-family-pal.com`", [`roadmap`](../../00-visao/roadmap/README.md#vis-fase-0--fundação-identidade-família-e-assistente)). **URLs em inglês:** todas as rotas, slugs e âncoras são em inglês; en-US é o idioma primário e pt-BR o secundário, servido sob `/pt-br/` com os mesmos slugs (decisão do responsável na r01, regra HARD do [`AGENTS.md`](../../AGENTS.md) e `RNF-I18N-010`).

## Visão do módulo

A landing é a etapa de **descoberta** da jornada `VIS-JOR-01`: quem ouve falar do produto ou encontra `my-family-pal.com` entende em poucos segundos o que é o hub da casa, para quem ele serve e como começar, e segue para a loja do celular ou para a versão web. Ela também é a casa pública dos textos legais (privacidade, termos e exclusão de conta) que os apps e as lojas exigem. A promessa feita aqui não pode ser maior do que a fase vigente entrega (risco registrado em `VIS-JOR-01`, etapa 1).

## Escopo

| Entra | Não entra (nesta fase) |
|---|---|
| Página inicial: cabeçalho, proposta de valor, chamada para obter o app, "como funciona", módulos, assistente, privacidade e dependentes, "em breve", perguntas frequentes, chamada final e rodapé | Login, sessão ou área de usuário na landing (o "Entrar" leva ao `web-app` em `/app`) |
| Página de recursos com o detalhe dos módulos e do assistente | Preços, planos ou checkout (modelo de negócio em aberto, PQ-003) |
| Política de privacidade, termos de uso e página pública de exclusão de conta | Executar a exclusão de conta na landing (o ato acontece no app ou no `web-app`, `RF-IDF-AUTH-010`) |
| Consentimento de cookies e medição (GA4) só após consentimento | Publicidade, remarketing ou qualquer script de terceiros além do GA4 consentido |
| en-US e pt-BR, troca de idioma e endereços por idioma | Outros idiomas (PQ-202) |
| Lista de espera por e-mail: a landing é lançada **antes** do app, no modo lista de espera (PQ-009, LND-P-01) | Blog, central de ajuda, chat de suporte, newsletter; o aviso de lançamento para a lista (requisito futuro, PQ-238) |
| Página própria para endereço inexistente (404) | Depoimentos, avaliações ou números de uso enquanto não houver fonte real (PQ-235) |
| Referência à página de convite `/invite/{token}` | O comportamento da página de convite, que é casa de [`01-identidade-e-familia/convites`](../01-identidade-e-familia/capacidades/convites/README.md) (`RF-IDF-CONVITE-004`) e do ADR-0023 |

Tecnologia (pré-renderização, S3 e CloudFront, GA4 com Consent Mode, rotas reservadas) fica em [`03-arquitetura/02-por-componente/landing-page`](../../03-arquitetura/02-por-componente/landing-page/README.md). Metas de desempenho, SEO, acessibilidade, privacidade e idioma ficam em [`RNF-LANDING-*`](../../02-requisitos-nao-funcionais/02-por-componente/landing-page/README.md). Este módulo descreve só o comportamento.

## Atores

| Ator | Quem é | O que faz neste módulo |
|---|---|---|
| Visitante | Pessoa sem sessão que chega à landing (busca, indicação, ficha da loja). Em geral um adulto que organiza a casa (`VIS-PER-01`) ou participa dela (`VIS-PER-02`) | Lê a proposta, troca o idioma, escolhe cookies, segue para a loja, para o navegador ou para a lista de espera |
| Usuário existente | Pessoa que já tem conta e quer entrar ou excluir a conta | Usa "Entrar" (vai a `/app`) ou lê a página de exclusão de conta e segue para o app |
| Convidado | Pessoa que abriu um link de convite | Atendida pela página `/invite/{token}` (`RF-IDF-CONVITE-004`); pode chegar à landing pelo logotipo ou pelos links legais |
| Pessoa na lista de espera | Visitante que deixou o e-mail no modo lista de espera | Confirma o e-mail, sai da lista; o aviso de lançamento é requisito futuro (PQ-238) |
| Lojas e buscadores | Google Play, App Store e mecanismos de busca | Leem os endereços públicos de privacidade e exclusão de conta e as versões por idioma |
| Equipe do produto | Responsável pelo produto e quem mantém o conteúdo | Define e publica textos, liga ou desliga o modo lista de espera |
| Assistente | Assistente de IA do app | **Não atua na landing** (ver "Uso via assistente" de cada capacidade) |

## Capacidades

| Capacidade | Resumo | Requisitos |
|---|---|---|
| [pagina-inicial](capacidades/pagina-inicial/README.md) | Rota `/`: cabeçalho, proposta de valor, obter o app, como funciona, módulos, assistente, privacidade e dependentes, em breve, perguntas frequentes, chamada final e rodapé | `RF-LND-INICIO-001` a `RF-LND-INICIO-011` |
| [recursos](capacidades/recursos/README.md) | Rota `/features/`: detalhe de família, alimentação, saúde e exercícios e assistente | `RF-LND-RECURSOS-001` a `RF-LND-RECURSOS-006` |
| [conteudo-legal](capacidades/conteudo-legal/README.md) | `/privacy/`, `/terms/` e página pública `/delete-account/` (exigida pelas lojas, PQ-180) | `RF-LND-LEGAL-001` a `RF-LND-LEGAL-005` |
| [consentimento-de-cookies](capacidades/consentimento-de-cookies/README.md) | Aviso de cookies, GA4 só após consentimento, rever a escolha pelo rodapé | `RF-LND-COOKIES-001` a `RF-LND-COOKIES-006` |
| [idioma-e-regiao](capacidades/idioma-e-regiao/README.md) | en-US e pt-BR, idioma da primeira visita, troca manual, endereço por idioma e `hreflang` | `RF-LND-IDIOMA-001` a `RF-LND-IDIOMA-006` |
| [lista-de-espera](capacidades/lista-de-espera/README.md) | Captura de e-mail no lugar dos selos das lojas enquanto o app não está publicado; modo em que a landing é lançada | `RF-LND-ESPERA-001` a `RF-LND-ESPERA-006` |
| [pagina-nao-encontrada](capacidades/pagina-nao-encontrada/README.md) | Página 404 própria, com caminho de volta | `RF-LND-INEXISTENTE-001` e `RF-LND-INEXISTENTE-002` |

Mapa de rotas (en-US sem prefixo; pt-BR com o prefixo `/pt-br/` e os **mesmos** slugs em inglês, LND-P-02; ex.: `/pt-br/features/`):

| Rota | Conteúdo | Capacidade | Tela (design) |
|---|---|---|---|
| `/` | Página inicial | `pagina-inicial` | `05-design/telas/3-aprovado/landing-page/LandingInicio/` |
| `/features/` | Recursos | `recursos` | `05-design/telas/3-aprovado/landing-page/LandingRecursos/` |
| `/privacy/` | Política de privacidade | `conteudo-legal` | `05-design/telas/3-aprovado/landing-page/LandingPrivacidade/` |
| `/terms/` | Termos de uso | `conteudo-legal` | `LandingPrivacidade` (mesmo modelo de página) |
| `/delete-account/` | Exclusão de conta (página pública) | `conteudo-legal` | `05-design/telas/3-aprovado/landing-page/LandingExcluirConta/` |
| qualquer outro endereço não reservado | 404 | `pagina-nao-encontrada` | `05-design/telas/3-aprovado/landing-page/Landing404/` |
| `/waitlist/confirm`, `/waitlist/leave` | Confirmação e saída da lista de espera | `lista-de-espera` | `05-design/telas/3-aprovado/landing-page/LandingListaDeEspera/` |
| `/invite/{token}` | Página de convite | casa em `01-identidade-e-familia/convites` (`RF-IDF-CONVITE-004`, ADR-0023) | telas de `identidade-e-familia` |
| `/app`, `/api`, `/agent`, `/.well-known/` | Reservados a outros componentes (ADR-0003) | fora deste módulo | nenhuma |

Fluxo de design do módulo: `05-design/fluxos/3-aprovado/landing-page/01-visitante-ate-o-app/` (`FL-LND-INICIO-01`).

## Restrições de design aplicáveis

O módulo não define visual; cita só as restrições do design system que afetam o comportamento ou a marca:

- **Ação primária na cor de ação** do design system (abeto, `abeto-600` no claro e `abeto-300` no escuro). Rosé é **apenas acento** (destaques, ilustração da marca) e nunca aparece em botão, erro ou aviso ([`05-design/marca`](../../05-design/marca/README.md)).
- **Logotipo oficial K3** ("F na bola rosé": F escuro em Fraunces dentro de um disco rosé), usado a partir dos SVGs de [`05-design/marca/logotipo`](../../05-design/marca/logotipo/), sem redesenho, distorção ou troca de fonte.
- Selos das lojas seguem as regras de marca do Google Play e da App Store (selo oficial, no idioma da página), não os botões do design system.
- Só telas e fluxos em `05-design/**/3-aprovado/` podem ser implementados (`AGENTS.md`, seção 4).

## Estados e termos do módulo

| Termo | Definição curta | Casa da definição |
|---|---|---|
| Visitante | Pessoa sem sessão na landing | Este README (consolidar no glossário) |
| Modo lançamento | A landing oferece as lojas e "Usar no navegador" | `RN-LND-ESPERA-001` |
| Modo lista de espera | A landing oferece a inscrição por e-mail no lugar das lojas; é o modo do primeiro lançamento (LND-P-01) | `RN-LND-ESPERA-001` |
| Módulo disponível / em breve | Disponível: liberado em produção para as famílias. Em breve: parte da visão, sem data | `RN-LND-INICIO-003` |
| Consentimento de cookies | Escolha do visitante sobre a medição; estados "sem escolha", "aceito", "recusado" | `RN-LND-COOKIES-001` |

## Dependências

- Visão: `VIS-JOR-01` (descoberta), `VIS-PRI-03` (AI Native), `VIS-PRI-04` (entrada sem atrito), `VIS-PRI-05` (cuidado com o que é sensível), fora de escopo (não prescreve) em [`proposta-de-valor`](../../00-visao/proposta-de-valor/README.md).
- Módulos: [`01-identidade-e-familia`](../01-identidade-e-familia/README.md) (login com Google, `RF-IDF-AUTH-010` excluir conta, `RF-IDF-AUTH-011` aceite dos termos, `RF-IDF-CONVITE-001` aviso de dependente com link para a política, `RF-IDF-CONVITE-004` página de convite); [`04-assistente-ia`](../04-assistente-ia/README.md) (o que o assistente faz, para não prometer além); módulos 02 e 03 (o que existe para ser apresentado).
- RNF: [`RNF-LANDING-*`](../../02-requisitos-nao-funcionais/02-por-componente/landing-page/README.md); `RNF-PRIV-011`, `RNF-PRIV-014` e `RNF-PRIV-016` em [`privacidade-e-conformidade`](../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md); `RNF-OBS-009`; `RNF-I18N-001` a `RNF-I18N-003` e `RNF-I18N-010` (URLs em inglês); `RNF-MANUT-015` (código em inglês).
- Arquitetura: ADR-0003 (domínio e roteamento por path), ADR-0004 (frontends estáticos), ADR-0012 e ADR-0014 (monitoramento e telemetria), ADR-0023 (convites), ADR-0032 (frontends web), [`03-arquitetura/02-por-componente/landing-page`](../../03-arquitetura/02-por-componente/landing-page/README.md).
- Backlog: [EP-08](../../08-governanca/backlog/README.md#ep-08--landing-page-comercial).

## Dados sensíveis

A landing **não** trata dados de saúde, de dependentes nem financeiros: é pública e sem login. Os únicos dados pessoais possíveis são a escolha de cookies (sem identificação), a medição consentida (sem PII, `RNF-OBS-009`) e o **e-mail** de quem se inscreve na lista de espera. A seção "Privacidade e dependentes" e as páginas legais **descrevem** como o produto trata dados sensíveis; o que elas afirmam deriva de [`02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`](../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), cuja validação jurídica está adiada (PQ-050, `ADI-009`).

## Perguntas em aberto

Todas as perguntas do módulo foram decididas pelo responsável na rodada de revisão r01 de 2026-12-08 (`10-revisoes-de-requisitos/06-landing-page`, [ata](../../08-governanca/atas-e-decisoes/2026-12-08-revisao-r01-landing-page.md)). A coluna "Decisão" registra a decisão; quando o responsável escreveu um texto próprio (LND-P-01 e LND-P-03), ele vence a sugestão. As marcas de sugestão foram retiradas dos requisitos, e a decisão também está na PQ consolidada de [`08-governanca/backlog/perguntas-em-aberto.md`](../../08-governanca/backlog/perguntas-em-aberto.md).

| # | Pergunta | Sugestão registrada | Afeta | Decisão |
|---|---|---|---|---|
| LND-P-01 | A landing entra no lançamento ou antes, com lista de espera? Se houver lista, o que ela coleta, onde guarda, por quanto tempo e como avisa o lançamento? | Lista de espera só se as lojas não estiverem prontas quando a landing for ao ar; só e-mail, com confirmação por link, uso único para o aviso de lançamento e exclusão depois (PQ-009, PQ-232) | `CAP-LND-ESPERA`, `RF-LND-INICIO-003` | **Decidido em 2026-12-08 (PQ-009, PQ-232):** a landing entra **antes** do lançamento, no modo lista de espera, e é o primeiro artefato lançado. Armazenamento conforme a arquitetura vigente (ADR-0037); inscrição **sem data de vencimento**; o aviso de lançamento será definido por requisito futuro (PQ-238) |
| LND-P-02 | Como ficam os endereços por idioma (prefixo, slugs traduzidos) e como se escolhe o idioma da primeira visita? | en-US sem prefixo e pt-BR sob `/pt-br/`; sem redirecionamento automático, com sugestão discreta de trocar quando o navegador prefere o outro idioma; escolha manual lembrada (PQ-233) | `CAP-LND-IDIOMA`, rotas de todas as capacidades | **Decidido em 2026-12-08 (PQ-233):** sugestão aceita, com URLs em inglês: en-US sem prefixo e pt-BR sob `/pt-br/` com os mesmos slugs (`/features/`, `/privacy/`, `/terms/`, `/delete-account/`); sem redirecionamento automático; escolha manual lembrada |
| LND-P-03 | Que contato público a landing oferece (suporte, privacidade, quem não consegue entrar para excluir a conta)? | Um endereço de e-mail de suporte no rodapé e na página de exclusão de conta; o canal do titular de dados segue PQ-050 (PQ-234) | `RF-LND-INICIO-011`, `RF-LND-LEGAL-004` | **Decidido em 2026-12-08 (PQ-234):** contato público `support@my-family-pal.com`, no rodapé e na página de exclusão de conta |
| LND-P-04 | Há prova social (depoimentos, avaliações, número de famílias) antes de haver usuários? | Não: a seção só existe quando houver fonte real e autorização de quem aparece (PQ-235) | `RN-LND-INICIO-008` | **Decidido em 2026-12-08 (PQ-235):** sugestão aceita |
| LND-P-05 | A landing fala de preço ou de plano gratuito? | Não até o modelo de negócio ser decidido (PQ-003); a pergunta frequente sobre preço fica fora | `RN-LND-INICIO-009`, `RF-LND-INICIO-009` | **Decidido em 2026-12-08 (PQ-003, parte da landing):** sugestão aceita |
| LND-P-06 | A seção "Em breve" mostra quais módulos futuros e com que linguagem, já que a ordem depois da fase 2 é hipótese (`VIS-PQ-09`)? | Mostrar os módulos de longo prazo do roadmap como "em breve", sem data e sem ordem (PQ-236) | `RF-LND-INICIO-008` | **Decidido em 2026-12-08 (PQ-236):** sugestão aceita |
| LND-P-07 | Quais destinos a chamada principal oferece em cada dispositivo? "Usar no navegador" aparece no celular? | Android: Google Play em destaque; iPhone e iPad: App Store; computador: os dois selos e "Usar no navegador"; "Usar no navegador" disponível em todos como opção secundária (PQ-237) | `RF-LND-INICIO-003`, `RN-LND-INICIO-005` | **Decidido em 2026-12-08 (PQ-237):** sugestão aceita |
| LND-P-08 | Textos finais de marketing, perguntas frequentes, privacidade e termos; publicar em `prod` só a versão final? | Textos a definir pelo responsável; `prod` só recebe a versão final aprovada, o provisório fica em `dev` (PQ-179, PQ-205) | `CAP-LND-LEGAL`, `RF-LND-INICIO-009` | **Decidido em 2026-12-08 (PQ-179, PQ-205):** sugestão aceita; as páginas legais funcionam igual em todos os ambientes, com a versão provisória identificada (`RF-LND-LEGAL-001`) |
| LND-P-09 | Ids reais das fichas na Google Play e na App Store | Sem ids, os selos não aparecem e vale o modo lista de espera ou "Usar no navegador" (PQ-178) | `RF-LND-INICIO-003` | **Decidido em 2026-12-08 (PQ-178, parte da landing):** sugestão aceita |
| LND-P-10 | Ferramenta de consentimento, validade da escolha e se a escolha vale também para o `web-app` na mesma origem | Aviso próprio, escolha válida por 12 meses, compartilhada com o `web-app` em `my-family-pal.com` (PQ-201) | `CAP-LND-COOKIES` | **Decidido em 2026-12-08 (PQ-201):** sugestão aceita |
| LND-P-11 | Conteúdo em CMS ou versionado no repositório? | Repositório (PQ-077) | Todas | **Decidido em 2026-12-08 (PQ-077):** sugestão aceita |
| LND-P-12 | Idioma padrão da landing e nome "My Family Pal" em outros mercados | en-US padrão; nome e logotipo não traduzidos (PQ-004) | `CAP-LND-IDIOMA` | **Decidido em 2026-12-08 (PQ-004):** sugestão aceita; en-US é o idioma primário |
| LND-P-13 | Página pública de exclusão de conta exigida pelas lojas | Página informativa que leva ao fluxo autenticado de `RF-IDF-AUTH-010` (PQ-180) | `RF-LND-LEGAL-004` | **Decidido em 2026-12-08 (PQ-180):** sugestão aceita; endereço `/delete-account/` |
