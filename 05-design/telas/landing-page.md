---
id: TELAS-LND
status: rascunho
deriva_de: [01-requisitos-funcionais/06-landing-page, 00-visao/proposta-de-valor, 00-visao/personas-e-jornadas, 00-visao/roadmap, 05-design/marca, 05-design/design-system, 05-design/design-system/componentes, 05-design/design-system/internacionalizacao.md]
afeta: [landing-page]
atualizado: 2026-12-08
---

# Telas da landing-page (`my-family-pal.com`)

Protótipo navegável do site comercial do módulo [`06-landing-page`](../../01-requisitos-funcionais/06-landing-page/README.md): página inicial, recursos, textos legais, exclusão de conta, 404 e a lista de espera (página de confirmação e saída e os e-mails da lista). A landing é o **primeiro artefato lançado**: entra no ar **antes do app**, no **modo lista de espera**, que é o estado de lançamento de todas as páginas; os selos das lojas só aparecem depois do lançamento do app (decisão do responsável na rodada r01 da landing, 2026-12-08). Desenhado com os tokens (`--mfp-*`), as classes `mfp-*` do [design system](../design-system/README.md) e o logotipo oficial K3 de [`marca/logotipo/`](../marca/logotipo/), em tema claro e escuro e nos quatro tamanhos de referência do design system (regra 12: `compact` 390, `medium` 673, `expanded` 1024, `large` 1440).

Design é nível 4: o protótipo **não cria requisitos**. Onde o requisito está marcado como **[sugestão LND-P-NN]**, a tela desenha a sugestão e o item aparece abaixo como **a confirmar**. As telas, os fluxos e os componentes da landing foram aprovados na rodada [`2026-12-08-r01`](../../10-revisoes-de-requisitos/06-landing-page/revisoes/2026-12-08-r01/resumo.md) e estão em `3-aprovado`. Depois dela, a pedido do responsável, foram ajustados (URLs em inglês, contato `support@`, lista de espera como estado de lançamento, "dependente" no lugar de "menor", quatro tamanhos e ActionDock) e voltam na próxima rodada.

## Como abrir

```sh
cd 05-design                      # a partir da raiz do repositório
python3 -I -m http.server 8000
```

Abra `http://localhost:8000/telas/3-aprovado/landing-page/LandingInicio/LandingInicio.dc.html`. Os links entre as páginas são relativos; "Entrar" e "Usar no navegador" levam à tela [`Login`](3-aprovado/identidade-e-familia/Login/README.md) do web-app.

- **Parâmetros de URL:** `?state=<id>&theme=system|light|dark&size=compact|medium|expanded|large`; `&dock=0` esconde a barra do protótipo (para capturas). Ex.: `LandingInicio.dc.html?state=lojas&theme=dark&size=expanded`.
- **Tamanhos (`?size=`, regra 12):** as páginas são fluidas. Numa janela da largura do tamanho (ou menor), como a página de revisão, a página ocupa a janela; numa janela maior, abre numa moldura de 390 × 844, 673 × 841, 1024 × 768 ou 1440 × 900 com o seletor "Tamanho" em cima (script de protótipo [`_compartilhado/landing-size.js`](_compartilhado/landing-size.js), fora do design system). Sem `?size=`, a página ocupa a janela inteira.
- **Barra "Protótipo"** flutuante no canto: estado, tema, tamanho e o selo "A confirmar" do estado. Tem "Ocultar", porque cobre a página no celular. Com o aviso de cookies aberto ou com um ActionDock no rodapé, ela sobe para não cobrir os dois.
- **Idioma:** o botão do cabeçalho e os links do rodapé trocam en-US ⇄ pt-BR em qualquer estado; o estado `en-US` abre já em inglês.
- Prévia estática e autocontida da página inicial (tokens e CSS embutidos), para quem não tem o repositório: `landing-inicio-previa.html`, entregue fora do repositório junto com as capturas.

## Endereços e âncoras

Decisão do responsável na rodada r01 da landing: **todas as URLs em inglês**; en-US é o idioma primário (sem prefixo) e pt-BR o secundário, com o prefixo `/pt-br/` e os **mesmos caminhos**. As âncoras também são em inglês e iguais nos dois idiomas, para a troca de idioma manter a posição (RN-LND-LEGAL-007).

| Página | en-US | pt-BR |
|---|---|---|
| Início | `/` | `/pt-br/` |
| Recursos | `/features/` | `/pt-br/features/` |
| Política de privacidade | `/privacy/` | `/pt-br/privacy/` |
| Termos de uso | `/terms/` | `/pt-br/terms/` |
| Excluir conta | `/delete-account/` | `/pt-br/delete-account/` |
| Lista de espera | `/waitlist/confirm`, `/waitlist/leave` | iguais (o idioma vem da inscrição) |
| Convite e web-app (reservadas, sem prefixo) | `/invite/{token}`, `/app` | iguais |

| Página | Âncoras |
|---|---|
| Início | `#main-content` (pular para o conteúdo, todas as páginas), `#how-it-works`, `#modules`, `#assistant`, `#privacy`, `#faq`, `#waitlist` (chamada final no modo lista de espera) ou `#get-the-app` (chamada final com as lojas) |
| Recursos | `#nutrition`, `#health-and-fitness`, `#assistant`, `#family`, `#waitlist` ou `#get-the-app` |
| Política de privacidade | `#who-we-are`, `#data-we-collect`, `#how-we-use-data`, `#dependents`, `#health-data`, `#sharing`, `#cookies`, `#waitlist`, `#your-rights`, `#account-deletion`, `#contact` |
| Termos de uso | `#acceptance`, `#your-account`, `#assistant`, `#what-the-app-is-not`, `#your-content`, `#ending-use`, `#contact` |

Os nomes das pastas das telas (`LandingPrivacidade`, `LandingRecursos` etc.) continuam em português; são nomes de protótipo, não endereços.

**Contato público:** `support@my-family-pal.com` em todas as páginas e e-mails (FAQ, política, termos, exclusão de conta, resposta dos e-mails da lista). O remetente dos e-mails da lista continua a confirmar (PQ-232).

## Direção visual

A marca nasceu de uma cozinha (armários verde-sálvia ripados, bancada de nogueira) e de uma árvore de abeto com bolas rosé. A landing usa isso **num só lugar**: a "parede de armários" do hero, desenhada com os mesmos blocos e discos da [capa da marca](../marca/capa.html) (porta sálvia ripada, porta abeto com bolas rosé, bancada de nogueira, uma bola rosé grande), com um **MealCard real** pousado na bancada: o jantar de quinta com a porção de cada pessoa. O resto é quieto e editorial: Fraunces grande nos títulos, alinhamento à esquerda, réguas de 2 px separando passos e seções, nada de cartões iguais com sombra.

- **Ações** em abeto (`action-primary-*`); ação primária de tarefa no [ActionDock](../design-system/componentes/3-aprovado/ActionDock/README.md) (regra 11, ver "Decisões"); "Entrar" e as ações de mesmo peso do aviso de cookies em `--secondary` (abeto claro).
- **Rosé só como acento de marca:** bolas da ilustração e os três pontos da chamada final. Nunca em botão, aviso ou erro.
- **Latão só para atenção:** Banner `--warning` ("Texto provisório", "Se você é o único administrador").
- **Sucesso em sálvia:** confirmação da lista de espera (Banner `--success`) e selo "Sobra".
- **Cores de módulo** nas três "portas" (Alimentação sálvia, Saúde porcelana, Assistente abeto).
- **Faixa da marca** (`bg-brand`) em dois lugares: o bloco do assistente e o rodapé.
- **Escala tipográfica de página** (proposta): títulos de 40 a 76 px e de seção de 30 a 46 px com `clamp()`, além do `display` de 38 px dos tokens. Pode virar token `type.display-hero` se aprovado.

## Telas

| # | Tela (pasta) | Rota | Estados (`?state=`) | Requisitos |
|---|---|---|---|---|
| 1 | [LandingInicio](2-em-revisao/landing-page/LandingInicio/README.md) | `/` (`/pt-br/`) | `lista-de-espera` (padrão, lançamento inicial), `lojas` (depois do app), `consentimento`, `preferencias`, `recusado`, `sugestao-idioma`, `en-US` | RF-LND-INICIO-001 a -011; RF-LND-ESPERA-001 a -003; RF-LND-COOKIES-001 a -006; RF-LND-IDIOMA-001 a -006 |
| 2 | [LandingRecursos](2-em-revisao/landing-page/LandingRecursos/README.md) | `/features/` | `lista-de-espera` (padrão), `lojas`, `consentimento`, `en-US` | RF-LND-RECURSOS-001 a -006; RF-LND-ESPERA-001, -002 |
| 3 | [LandingPrivacidade](2-em-revisao/landing-page/LandingPrivacidade/README.md) | `/privacy/` e `/terms/` | `privacidade`, `termos`, `consentimento`, `en-US` | RF-LND-LEGAL-001 a -003, -005 |
| 4 | [LandingExcluirConta](2-em-revisao/landing-page/LandingExcluirConta/README.md) | `/delete-account/` | `padrao`, `consentimento`, `en-US` | RF-LND-LEGAL-004, -005 |
| 5 | [Landing404](2-em-revisao/landing-page/Landing404/README.md) | qualquer endereço não reservado | `padrao`, `en-US`, `rotas-reservadas` | RF-LND-INEXISTENTE-001, -002 |
| 6 | [LandingListaDeEspera](2-em-revisao/landing-page/LandingListaDeEspera/README.md) | `/waitlist/confirm`, `/waitlist/leave` | `confirmado`, `link-expirado`, `erro`, `saiu-da-lista`, `lancado`, `en-US` | RF-LND-ESPERA-004, -005; -002, -003, -006 |
| 7 | [EmailListaDeEspera](2-em-revisao/landing-page/EmailListaDeEspera/README.md) | e-mail (fora do site) | `confirmacao`, `aviso-lancamento` (a definir por requisito futuro), `en-US` | RF-LND-ESPERA-004 a -006 |

A página `/invite/{token}` é da landing na infraestrutura, mas o desenho é a tela [ConviteWeb](3-aprovado/identidade-e-familia/ConviteWeb/README.md) de identidade e família (`RF-IDF-CONVITE-004`). Não foi redesenhada aqui; quando ela for revisada, vale trocar a marca provisória dela (`proto-brand`) pelo logotipo oficial e pelo [SiteFooter](../design-system/componentes/2-em-revisao/SiteFooter/README.md).

Todas as telas respondem a `?size=` e têm a linha "Tamanhos de tela" no README.

## Fluxos

- [`01-visitante-ate-o-app`](../fluxos/2-em-revisao/landing-page/01-visitante-ate-o-app/README.md): visitante chega, lê, baixa o app ou entra em `/app`; o caminho do convite só é referenciado.
- [`02-cookies-e-idioma`](../fluxos/2-em-revisao/landing-page/02-cookies-e-idioma/README.md): primeira escolha e revisão dos cookies, recusa, validade; sugestão, troca e endereços por idioma, idioma levado ao app; endereços legais estáveis, 404 e rotas reservadas.
- [`03-lista-de-espera`](../fluxos/2-em-revisao/landing-page/03-lista-de-espera/README.md): inscrição, e-mail de confirmação, confirmação ou link vencido, saída da lista; o aviso de lançamento fica como referência, a definir por requisito futuro.

## Rastreabilidade (requisito → tela e estado)

| Requisito | Onde |
|---|---|
| RF-LND-INICIO-001 Cabeçalho | Todas as telas (SiteHeader); menu abaixo de 840 px |
| RF-LND-INICIO-002 Proposta de valor e chamada principal | 1, hero |
| RF-LND-INICIO-003 Obter o app conforme o dispositivo | 1 `lojas` (ordem do computador); variação por dispositivo **não desenhada** (ver a confirmar) |
| RF-LND-INICIO-004 Como funciona | 1 `#how-it-works` |
| RF-LND-INICIO-005 Módulos | 1 `#modules`; detalhe em 2 |
| RF-LND-INICIO-006 Destaque do assistente | 1 `#assistant` (conversa + ConfirmCard) |
| RF-LND-INICIO-007 Privacidade e dependentes | 1 `#privacy` |
| RF-LND-INICIO-008 Em breve | 1, seção "O que vem depois" (sem ordem, sem data) |
| RF-LND-INICIO-009 Perguntas frequentes | 1 `#faq` (sem preço, RN-LND-INICIO-009) |
| RF-LND-INICIO-010 Chamada final | 1 `#waitlist` / `#get-the-app` (e fim de 2) |
| RF-LND-INICIO-011 Rodapé | Todas as telas (SiteFooter) |
| RF-LND-RECURSOS-001 a -006 | 2 (seções Alimentação, Saúde e exercícios, Assistente, Família e convites; chamada no fim) |
| RF-LND-LEGAL-001 Política de privacidade | 3 `privacidade`, `en-US` |
| RF-LND-LEGAL-002 Termos de uso | 3 `termos` |
| RF-LND-LEGAL-003 Versão e vigência | 3, linha abaixo do título |
| RF-LND-LEGAL-004 Exclusão de conta | 4 |
| RF-LND-LEGAL-005 Endereços estáveis | Rotas da tabela acima; âncoras iguais nos dois idiomas; redirecionamento permanente na anotação de 5 `rotas-reservadas`; fluxo 02 |
| RF-LND-COOKIES-001, -002 Aviso e mesmo esforço | `consentimento` em 1 a 4 |
| RF-LND-COOKIES-003, -006 Medição só com consentimento; landing completa sem ele | 1 `recusado` (página completa, sem aviso) e nota "Medição" da barra do protótipo (o protótipo não carrega GA4) |
| RF-LND-COOKIES-005 Escolha lembrada e renovada | 1 `preferencias` (escolha atual com a data, validade de 12 meses, vale também em `/app`) |
| RF-LND-COOKIES-004 Rever pelo rodapé | "Preferências de cookies" no rodapé de todas as telas; painel em 1 `preferencias` |
| RF-LND-IDIOMA-001, -003 | Botão de idioma no cabeçalho e no rodapé; estado `en-US` |
| RF-LND-IDIOMA-002 Idioma da primeira visita | 1 `sugestao-idioma` (en-US com a faixa "Ver em português?", sem redirecionar) |
| RF-LND-IDIOMA-004 Endereço por idioma | 1, nota "Endereço" e `hreflang` da barra do protótipo (`/` e `/pt-br/`); rotas reservadas sem prefixo em 5 `rotas-reservadas` |
| RF-LND-IDIOMA-005 Idioma levado ao app | 1, "Entrar" e "Usar no navegador" abrem `/app/?lang=` com o idioma da página (nota "Ao app") |
| RF-LND-IDIOMA-006 Selos por idioma | StoreBadge com texto do idioma ("Disponível no" / "Get it on") |
| RF-LND-ESPERA-001 a -003 | 1 `lista-de-espera` (padrão: formulário e resposta no hero e na chamada final; ActionDock no `compact`); 2 `lista-de-espera` (chamada final) |
| RF-LND-ESPERA-004 Confirmar o e-mail | 7 `confirmacao`; 6 `confirmado`, `link-expirado` (`erro` ao inscrever de novo) |
| RF-LND-ESPERA-005 Sair da lista | "Sair da lista" e saída em um clique em 7; 6 `saiu-da-lista` |
| RF-LND-ESPERA-006 Aviso de lançamento | **A definir por requisito futuro.** Referência: 7 `aviso-lancamento`; 6 `lancado` |
| RF-LND-INEXISTENTE-001 | 5 |
| RF-LND-INEXISTENTE-002 Rotas reservadas sem 404 | 5 `rotas-reservadas` (anotação do protótipo: `/invite/`, `/app`, `/api`, `/agent`, `/.well-known/`, endereços legais) |

## Componentes usados

| Tela | Componentes |
|---|---|
| 1 LandingInicio | SiteHeader, SiteFooter, StoreBadge, Accordion, ActionDock (`compact`); Button, IconButton, Badge, Avatar, Card, MealCard (com MacroBar), ProgressBar, ListItem, Chip, Composer, ChatBubble, ConfirmCard, Banner, Field, Checkbox, ConsentBanner |
| 2 LandingRecursos | SiteHeader, SiteFooter, StoreBadge, ActionDock (`compact`); Field, Button, IconButton, Chip, Badge, Avatar, Card, MealCard, ProgressBar, ListItem, ChatBubble, ConsentBanner, Banner |
| 3 LandingPrivacidade | SiteHeader, SiteFooter, Accordion; Banner, ConsentBanner, Button, Checkbox |
| 4 LandingExcluirConta | SiteHeader, SiteFooter, ActionDock; Button, Banner, Card, ConsentBanner, Checkbox |
| 5 Landing404 | SiteHeader, SiteFooter, ActionDock; Button, ConsentBanner, Banner, Checkbox |
| 6 LandingListaDeEspera | SiteHeader, SiteFooter, StoreBadge, ActionDock; Button, Badge, Banner, Field, ConsentBanner, Checkbox |
| 7 EmailListaDeEspera | SiteHeader (só o logotipo), StoreBadge; Button, Badge |

Componentes criados para a landing, hoje em [`design-system/componentes/3-aprovado/`](../design-system/componentes/3-aprovado/README.md), com classes na seção "Site público" de [`mfp-components.css`](../design-system/componentes/mfp-components.css): [SiteHeader](../design-system/componentes/2-em-revisao/SiteHeader/README.md) (inclui `mfp-brand-logo`, o logotipo oficial com troca por tema), [SiteFooter](../design-system/componentes/2-em-revisao/SiteFooter/README.md), [StoreBadge](../design-system/componentes/2-em-revisao/StoreBadge/README.md) (promove o `proto-store-badge` do protótipo de convite) e [Accordion](../design-system/componentes/2-em-revisao/Accordion/README.md).

## Decisões de design desta versão

1. **Um elemento memorável:** a parede de armários do hero, com primitivos de marca (como a capa) e um componente real por cima. Nenhuma outra ilustração na página inicial além dos três pontos da chamada final.
2. **Mostrar o produto com componentes reais** (MealCard, barras de objetivo, Composer, conversa com ConfirmCard, perfil da Lia), não capturas de tela nem desenhos de celular: muda junto com o design system e não tem texto em imagem.
3. **No modo lista de espera (lançamento), "Quero ser avisado" é a ação primária**; depois do lançamento do app, **"Usar no navegador"** (abeto) na ordem do computador, com os selos ao lado (RN-LND-INICIO-005). "Entrar" no cabeçalho fica `--secondary` para não competir.
4. **Numeração só no "Como funciona"** (é sequência) e nos passos da exclusão de conta. "Em breve" não é numerado nem ordenado (a ordem do roadmap é hipótese).
5. **Sem rótulos em caixa alta acima dos títulos**, sem prova social e sem preço.
6. **Aviso de cookies com "Recusar" e "Aceitar" do mesmo peso** (`--secondary` nos dois), como pede o ConsentBanner e RF-LND-COOKIES-002. A prévia do ConsentBanner usa `--outline`/`--primary`; ela precisa ser alinhada na revisão do componente.
7. **Texto longo:** coluna de 68 caracteres, corpo 17 px, sumário fixo no desktop e Accordion no celular; âncoras em inglês, iguais em pt-BR e en-US.
8. **Exclusão de conta é informativa** e aponta para o fluxo autenticado (`PerfilAdulto` `confirmarExcluirConta`).
9. **Personas no conteúdo:** os nomes do protótipo de família (Guilherme, Marina, Lia) e os exemplos do assistente vêm da jornada do Guilherme (cardápio com sobras, sem fritura para a criança).
10. **ActionDock (regra 11 do design system):** nas páginas com **uma ação de tarefa** a ação primária vai para o ActionDock, fixo no rodapé da página, em todos os tamanhos (largura total no `compact`, alinhado ao fim da coluna a partir do `medium`): **LandingListaDeEspera** ("Ver recursos" + "Ir para o início" em `confirmado`; o envio "Quero ser avisado" do formulário em `link-expirado`/`erro`; "Ir para o início" + "Ver recursos" em `saiu-da-lista`; `lancado` sem dock, porque a ação são os selos), **LandingExcluirConta** ("Abrir no navegador") e **Landing404** ("Ir para o início" + "Ver recursos"). Nas páginas de marketing (**LandingInicio** e **LandingRecursos**), com várias chamadas, o ActionDock aparece **só no `compact` e só no modo lista de espera**, com "Quero ser avisado", que leva à inscrição da chamada final (`#waitlist`); ele surge depois que o hero sai da tela e some quando a chamada final entra (animação ligada à rolagem). Sem dock em `medium`+ e no modo `lojas`. **LandingPrivacidade** e **EmailListaDeEspera** não têm ação primária de botão (o e-mail não tem rodapé fixo). A confirmar abaixo.
11. **Quatro tamanhos (regra 12):** cada página responde a `?size=` e o README diz o que muda em cada tamanho (linha "Tamanhos de tela").

## A confirmar (decisões pendentes do responsável)

| Pergunta | O que o protótipo desenha | Telas |
|---|---|---|
| ActionDock nas páginas de marketing (regra 11) | Só no `compact` e só no modo lista de espera: "Quero ser avisado" fixo leva à chamada final (`#waitlist`), aparece depois do hero e some na chamada final. Alternativas: dock sempre visível no celular, dock também em `medium`+, ou nenhum dock nessas páginas | 1, 2 |
| ActionDock no formulário da lista de espera | Em `link-expirado`/`erro`, o botão de envio fica no dock (`form="wl-form"`); a partir do `medium` ele fica alinhado ao fim da coluna, longe do campo. Alternativa: manter o botão ao lado do campo e não usar dock nesse estado | 6 |
| Aviso de lançamento (requisito futuro) | E-mail `aviso-lancamento` (7) e página `lancado` (6) mantidos como referência e sinalizados; nenhum prazo de exclusão da lista no texto | 6, 7 |
| PQ-232 Lista de espera | Link de confirmação de 7 dias; inscrição confirmada sem data de vencimento; remetente `lista@my-family-pal.com` (a confirmar), resposta para `support@` | 6, 7 |
| LND-P-02 Idioma | Decidido: URLs e âncoras em inglês, en-US primário em `/`, pt-BR em `/pt-br/` com os mesmos caminhos. Falta confirmar: troca por botão na mesma página, faixa "Ver em português?" sem redirecionar, `/app/?lang=` | Todas; 1 `sugestao-idioma` |
| LND-P-05 Preço | Nenhuma menção a preço | 1 |
| LND-P-06 Em breve | Quatro módulos do roadmap, sem ordem, com a frase "A ordem ainda está em definição" | 1 |
| LND-P-07 Destino por dispositivo | Só a ordem do computador; no Android/iPhone, a loja da plataforma em destaque e "Usar no navegador" como secundária ainda não desenhados | 1, 2 |
| LND-P-08 Textos | Todos os textos são provisórios, nos dois idiomas | Todas |
| LND-P-09 Ids das lojas | Selos são marcadores (`href="#"`) | 1, 2 |
| LND-P-10 Consentimento | Categorias Necessários e Análise; no painel (1 `preferencias`), escolha atual com a data, validade de 12 meses e a mesma escolha no web-app em `/app` | Todas; 1 `preferencias` |
| — (backlog) | "A janta de hoje vira o almoço de amanhã" e o exemplo de sobras no assistente: aproveitamento de sobras é feature de backlog (proposta de valor, seção 1). Pela fidelidade à fase (RN-LND-INICIO-003), sai do texto se não estiver liberada | 1 |
| — (fase) | A página inicial mostra Alimentação e Saúde como disponíveis (estado-alvo). Até as fases 1 e 2 irem para produção, essas seções viram "Em breve" (RN-LND-INICIO-003) | 1, 2 |
| — (texto) | Tradução da assinatura ("The family routine, all in one place.") e do título do hero | 1, rodapé |
| — (exclusão) | Único administrador ao excluir a conta; prazos de retenção | 4 |
| — (escala) | Tamanhos de título de página maiores que o `display` dos tokens | Todas |

## Perguntas em aberto

1. A página `/invite/{token}` (tela ConviteWeb) passa a usar o SiteHeader/SiteFooter da landing, ou continua com a moldura mínima atual?
2. O web-app (`/app`) reaproveita o SiteFooter na tela de Login (links legais e preferências de cookies) ou tem rodapé próprio?
