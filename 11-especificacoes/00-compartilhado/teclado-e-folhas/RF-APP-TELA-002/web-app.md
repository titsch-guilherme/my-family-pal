---
id: ESP-RF-APP-TELA-002-web-app
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-APP-TELA-002
componente: web-app
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/teclado-e-folhas/historias-de-usuario, 10-revisoes-de-requisitos/00-compartilhado]
afeta: [web-app]
base: 37e16adc1f210083
atualizado: 2026-12-17
---

# RF-APP-TELA-002 · web-app — Folha que fecha ao arrastar e acompanha o teclado

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-APP-TELA-002](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/teclado-e-folhas/historias-de-usuario/README.md#rf-app-tela-002--folha-que-fecha-ao-arrastar-e-acompanha-o-teclado) · capacidade `teclado-e-folhas` · visão do RF: [README](README.md) · fila: [_por-componente/web-app.md](../../_por-componente/web-app.md)

> Como membro, quero fechar uma folha arrastando para baixo e continuar vendo o que digito nela, para usar o app como os outros do meu celular.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-17-r15 (2026-12-17) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | TecladoEFolhas |
| Componentes do design system em `3-aprovado` | ✅ | 13 componentes |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: APP-P-12, APP-P-17 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `@mfp/web-app-teclado-e-folhas` (remote) em `codigo/apps/web-app/modules/teclado-e-folhas/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/web-app](../../../../03-arquitetura/02-por-componente/web-app/README.md) · ficha [04-componentes/web-app](../../../../04-componentes/web-app/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: —.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [TecladoEFolhas](../../../../05-design/telas/3-aprovado/compartilhado/TecladoEFolhas/README.md) | `formulario`, `formularioTeclado`, `treinoTeclado`, `treinoTecladoIphone`, `folha`, `folhaArrastando`, `folhaTeclado` | compact, medium, expanded, large | [TecladoEFolhas.dc.html](../../../../05-design/telas/3-aprovado/compartilhado/TecladoEFolhas/TecladoEFolhas.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| TecladoEFolhas | compact | sem navegação | 1 | 3 colunas | botão de largura total | o próprio |
| TecladoEFolhas | medium | NavigationRail | 1 | 3 colunas | botão alinhado ao fim | o próprio |
| TecladoEFolhas | expanded | NavigationRail (2 estado(s) diferem) | 1 | 3 colunas | botão alinhado ao fim | o próprio |
| TecladoEFolhas | large | rail expandido (gaveta) (2 estado(s) diferem) | 1 | — | botão alinhado ao fim | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/web-app.md](../../../00-design-system/ActionDock/web-app.md) | 3-aprovado |
| Avatar | [Avatar/web-app.md](../../../00-design-system/Avatar/web-app.md) | 3-aprovado |
| Banner | [Banner/web-app.md](../../../00-design-system/Banner/web-app.md) | 3-aprovado |
| Button | [Button/web-app.md](../../../00-design-system/Button/web-app.md) | 3-aprovado |
| Checkbox | [Checkbox/web-app.md](../../../00-design-system/Checkbox/web-app.md) | 3-aprovado |
| Field | [Field/web-app.md](../../../00-design-system/Field/web-app.md) | 3-aprovado |
| IconButton | [IconButton/web-app.md](../../../00-design-system/IconButton/web-app.md) | 3-aprovado |
| ListItem | [ListItem/web-app.md](../../../00-design-system/ListItem/web-app.md) | 3-aprovado |
| NavigationRail | [NavigationRail/web-app.md](../../../00-design-system/NavigationRail/web-app.md) | 3-aprovado |
| RestTimer | [RestTimer/web-app.md](../../../00-design-system/RestTimer/web-app.md) | 3-aprovado |
| SetRow | [SetRow/web-app.md](../../../00-design-system/SetRow/web-app.md) | 3-aprovado |
| Sheet | [Sheet/web-app.md](../../../00-design-system/Sheet/web-app.md) | 3-aprovado |
| TopBar | [TopBar/web-app.md](../../../00-design-system/TopBar/web-app.md) | 3-aprovado |

**Mapa da tela para React (@mfp/ui)** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; px; as classes mfp-* de @mfp/ui já trazem as medidas):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| TecladoEFolhas | `mfp-action-dock` | — | `ActionDock` | ✓ |
| TecladoEFolhas | `mfp-avatar` | `tone-` | `Avatar` | ✓ |
| TecladoEFolhas | `mfp-banner` | `info`, `warning` | `Banner` | ✓ |
| TecladoEFolhas | `mfp-button` | `lg`, `primary`, `text` | `Button` | ✓ |
| TecladoEFolhas | `mfp-checkbox` | `card` | `Checkbox` | ✓ |
| TecladoEFolhas | `mfp-field` | — | `Field` | ✓ |
| TecladoEFolhas | `mfp-icon-button` | `outline` | `IconButton` | ✓ |
| TecladoEFolhas | `mfp-list-item` | `interactive` | `ListItem` | ✓ |
| TecladoEFolhas | `mfp-macro-split` | — | `MacroSplit` | ✓ |
| TecladoEFolhas | `mfp-nav-rail` | `expanded` | `NavigationRail` | ✓ |
| TecladoEFolhas | `mfp-nutrition-facts` | — | `NutritionFacts` | ✓ |
| TecladoEFolhas | `mfp-rest-timer` | — | `RestTimer` | ✓ |
| TecladoEFolhas | `mfp-set-row` | `current`, `done` | `SetRow` | ✓ |
| TecladoEFolhas | `mfp-set-table` | — | `SetTable` | ✓ |
| TecladoEFolhas | `mfp-sheet` | — | `Sheet` | ✓ |
| TecladoEFolhas | `mfp-top-bar` | `large` | `TopBar` | ✓ |

Variante no código: prop `variant`/`size` (mesmos nomes das classes `mfp-<bloco>--<variante>`). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- TecladoEFolhas: `.kb`: gap 8px 6px · height 291px · padding 12px 6px 0
- TecladoEFolhas: `.kb span`: height 42px · border-radius 6px
- TecladoEFolhas: `.kb--num span`: height 46px
- TecladoEFolhas: `.kf-sheet-wrap .mfp-sheet`: width 100%
- TecladoEFolhas: `.kf-rest`: padding 8px 16px · border-radius 0
- TecladoEFolhas: `.kf-rest .mfp-rest-timer__center`: gap 12px
- TecladoEFolhas: `.kf-rest .mfp-rest-timer__time`: font-size 24px
- TecladoEFolhas: `.kf-rest .mfp-rest-timer__adjust`: min-height 44px
- TecladoEFolhas: `.kf-set`: font 400 14px/1.5 "DM Sans" · margin 0
- TecladoEFolhas: `.kf-sheet-wrap` (min-width: 840px): width 400px
- TecladoEFolhas: `.kf-sheet-wrap .mfp-sheet` (min-width: 840px): min-height 0 · max-height none · border-radius 28px 0 0 0
- TecladoEFolhas: `.kf-sheet-wrap .kb` (min-width: 840px): width var(--proto-w)
- TecladoEFolhas: `.kf-sheet-wrap .mfp-sheet:has(+ .kb)` (min-width: 840px): margin-bottom 291px
- TecladoEFolhas: `.sx-stack`: gap 12px · min-width 0
- TecladoEFolhas: `.sx-split`: gap 16px
- TecladoEFolhas: `.sx-dock`: gap 10px · width 100%
- TecladoEFolhas: `.sx-dock .mfp-button--primary` (min-width: 600px): min-width 280px
- TecladoEFolhas: `.sx-panel`: gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- TecladoEFolhas: `.sx-panel h2, .sx-panel h3`: margin 0 · font 700 16px/1.3 "DM Sans"
- TecladoEFolhas: `.sx-note`: margin 0 · font 400 13px/1.4 "DM Sans"
- TecladoEFolhas: `.sx-big`: margin 0 · font 600 34px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- TecladoEFolhas: `.sx-big small`: font 500 14px/1 "DM Sans"
- TecladoEFolhas: `.sx-row`: gap 12px
- TecladoEFolhas: `.kf-next`: padding 0 8px
- TecladoEFolhas: `.kf-next + .kb`: padding-top 4px · height 247px

**Capturas esperadas** (capturar-web.cjs (quatro tamanhos); arquivo `web-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/00-compartilhado/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `tela-folha` | TecladoEFolhas `folha` | compact | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-036** (2026-12-12): Selo e capturas do `00-compartilhado`. (1) O selo de Família (RF-APP-NAV-006) conta os convites expirados, que o administrador precisa gerar de novo; a tela Família publica o selo quando os dados chegam (guardados ou atualizados), então ele aparece depois da primeira abertura de Família na sessão. (2) Personas dos a…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-220** (2026-12-13): (DEC-201 a DEC-219 são de outras threads.) **Maestro e Playwright são testes E2E e usam tudo real, sem nenhum mock: 100% caixa preta**, contra a API de dev. Testes automatizados nativos do Android e do iOS (JVM/Roborazzi, swift-snapshot-testing) podem ter dados simulados
- **DEC-224** (2026-12-13): Regra do Playwright e do Maestro: **otimizar os fluxos para cobrir o máximo de cenários possíveis numa única iteração** (jornadas longas e encadeadas, não um fluxo por tela)
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-239** (2026-12-13): `codigo/e2e-web` é um pacote do workspace pnpm (`@mfp/e2e-web`) com `@playwright/test` fixado como dependência de desenvolvimento: a suíte é código do produto e precisa da mesma versão em qualquer máquina, diferente das ferramentas de apoio de `~/projects/.mfp-tools`. As jornadas contra dev só rodam pelo script `e2e…
- **DEC-243** (2026-12-13): No web, o que é só local mora num arquivo `*.local.ts(x)` com um gêmeo `*.release.ts(x)` (que exporta `undefined` ou o vazio). O build de produção troca um pelo outro (`NormalModuleReplacementPlugin` no webpack do web-app; plugin `releaseTwins` em `codigo/apps/scripts/vite-release.ts` na landing e no backoffice), e… _(vigente (aprovada pelo responsável em 2026-12-13 com o ADR-0067: "Aprovado" no chat do projeto, rodada 2026-12-13-revisao-adr-0067))_
- **DEC-244** (2026-12-13): A flag `dev.fakeAdapters` só existe dentro do build local (escolhe entre os perfis memória e completo do `pnpm local:up`): a leitura dela fica no arquivo `*.local` (gancho `useLocalAdapters`), para que o nome nem entre nos bundles. O `@mfp/web-config` recusa `auth.mode "dev"` e qualquer flag `dev.*` em dev e prod. _(vigente (aprovada pelo responsável em 2026-12-13 com o ADR-0067: "Aprovado" no chat do projeto, rodada 2026-12-13-revisao-adr-0067))_
- **DEC-245** (2026-12-13): Módulos web sem serviço recebem em dev e prod um adaptador vazio ou indisponível, nunca o simulado: no web-app, `home`, `foods`, `recipes`, `menu` e `assistant` listam vazio; no backoffice, catálogo e monitoramento do assistente mostram o estado de erro, e o diretório de usuários e famílias fica sem dados até o serv… _(vigente (aprovada pelo responsável em 2026-12-13, cartão de decisão no chat do projeto: "Vazios em dev"))_
- **DEC-300** (2026-12-14): **Aprovado pelo Guilherme em 2026-12-14 (PQ-062, "Aceito as sugestões" na thread):** o web-app guarda a sessão entre cargas da página com o *token handler* da seção de sessão da arquitetura de segurança: o refresh token fica num cookie `mfp_rt` `HttpOnly; Secure; SameSite=Strict; Path=/api/auth` (30 dias, a validade…
- **DEC-304** (2026-12-14): O token handler é uma Lambda do lado query do `servico-identidade-familia` (`mfp-<env>-identidade-familia-tokenhandler`), sem autorizador JWT e **sem nenhuma permissão AWS** (só chama os endpoints públicos do Cognito para um cliente sem segredo). O `config.json` do web-app ganha `auth.tokenHandlerPath: "/api/auth/v1…
- **DEC-305** (2026-12-14): O login web não depende do token handler: se `/api/auth/v1/token` não existe, falha (5xx) ou não responde, o callback troca o código direto no Cognito e essa sessão renova com o refresh token em memória (como antes do handler, sem sobreviver a uma nova carga da página). Um código recusado pelo Cognito (400) não é te…
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-370** (2026-12-14): (Faixa DEC-370 a DEC-389 para o E2E caixa preta; a DEC-220 a DEC-239 está cheia.) **Jornada 03 do iOS com o aceite pelo web.** O app do iOS de dev não recebe o link do convite: ele só chega ao app como link universal, que pede o `apple-app-site-association` publicado e o Team ID de uma conta paga da Apple (PQ-182, P…
- **DEC-374** (2026-12-14): **Web: voltar a um destino retoma a rolagem (RF-APP-NAV-003 C01).** O shell guarda a posição de rolagem por destino e endereço e a devolve quando o destino é retomado, tentando por até 2 s enquanto o conteúdo carrega. Antes a tela voltava ao topo
- **DEC-376** (2026-12-14): **Jornada do módulo 00 (navegação e dados): o que ela não promete.** (1) Os apps de dev não têm os cinco destinos; a jornada confere a ordem dos que existem e a matriz marca `modulo-escondido` nos casos de Alimentação. (2) No celular a barra some nas telas internas: retomar destino e tocar no destino atual (RF-APP-N…
- **DEC-377** (2026-12-14): **Web: retomar um destino guarda a rolagem do elemento que rolou, seja qual for.** A lista de classes que rolam (`.mfp-screen__body`, `.mfp-pane`) deixava de fora o painel de Família em tela larga (`.mfp-family-wide__panes`): depois do deploy do PR 140, a jornada do módulo 00 contra dev voltou ao destino no topo. A…
- **DEC-378** (2026-12-14): **Web: exercício adicionado ao treino entra com alvo em cada série.** O web criava as 3 séries sem repetições nem duração, e o serviço recusa série sem alvo (`set-target-required`, `RN-SAU-TREINO-003`): contra dev, um treino recém-montado não salvava e a tela não dizia nada. As séries passam a entrar com 12 repetiçõ…
- **DEC-379** (2026-12-14): **Web, Treinos: a tela espera a leitura alcançar o comando.** A leitura de Saúde é eventual. Contra dev: (1) a lista dizia "Nenhum treino ainda" logo depois de salvar o treino; (2) o exercício recém-criado abria com "Não foi possível carregar" (404). Agora todo comando do módulo relê os dados na hora e de novo em 0,…
- **DEC-380** (2026-12-14): **Web, Treinos: a tela confia no que acabou de salvar até a leitura mostrar o mesmo.** No detalhe do treino, a leitura logo depois de um comando ainda trazia os exercícios antigos; a tela voltava a eles e a alteração seguinte era montada em cima, desfazendo a anterior (contra dev: a carga recém-posta sumia ao fazer…
- **DEC-381** (2026-12-14): **Web, Treinos: o que o serviço recusava ou a tela escondia.** (1) Adicionar folga ao plano era recusado com 400: a tela mandava o plano como leu, com `planId` e outros campos que o contrato não tem; o adaptador HTTP passa a mandar só nome, modelo e dias ou ciclo. (2) Dois filtros da biblioteca escolhidos em seguida…
- **DEC-382** (2026-12-14): **Jornada 05 (exercícios e treinos) no web: o que ela não promete.** (1) Os cenários do plano (`RF-SAU-TREINO-006` e `-010`) não são dados como cobertos: a jornada monta um plano por estrutura com um treino e uma folga, e os cenários são escritos para arranjos que ela ainda não monta. (2) Treinos de outro adulto, de…
- **DEC-383** (2026-12-14): **Web-app, Treinos: o rascunho do treino novo é de um membro só.** O rascunho que guarda as séries ajustadas durante a ida à biblioteca (DEC-380) era um só para o módulo: ao trocar de membro ou de conta na mesma aba, as séries montadas para um apareciam no treino novo do outro. O rascunho passa a levar o membro e só…
- **DEC-384** (2026-12-14): **Recuo com confirmação no web e no Android (DEC-372 levada aos outros apps).** Saem as esperas fixas da DEC-379 (0,8 s e 3 s), a espera única de 3 s do Android e os 6 s do rascunho do treino. (1) Depois de um comando aceito, a tela lê de novo com esperas de 1, 2, 4 e 8 s e para na primeira leitura diferente do que…
- **DEC-385** (2026-12-14): **Duas alterações seguidas no mesmo treino: o serviço respondia 500 e a tela mostrava a alteração como salva.** Depois do deploy do PR 146, a jornada 05 inteira passou contra dev em 4 de 5 rodadas; na que falhou, a troca de exercício não tinha sido salva, e numa das que passaram o superset também não (log do serviço…
- **DEC-386** (2026-12-14): **Regressão do recuo do PR 147 no web: a lista aberta logo depois de criar a família ficava em "Você não tem acesso a esta família".** Com o PR 147 em dev, a jornada 03 falhou 2 de 2: "Criar família" escreve a família no contexto da tela na hora, o recuo entendia essa escrita como a leitura que confirma e parava, e…
- **DEC-387** (2026-12-14): **Depois de salvar ou descartar a sessão, a lista de treinos ainda dizia "Treino em andamento".** Achado pela jornada 06 no web contra dev: o comando responde antes de o modelo de leitura sair da sessão, e a lista aberta em seguida lia a sessão como ativa, com "Continuar" para um treino já salvo. Correção, com teste…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-466** (2026-12-14): **Web: o perfil do membro segue a regra do app para leitura que falha.** A leitura do perfil (`QRY-GetMemberProfile`) era a única do app com `retry: false`, sem motivo registrado, desde a primeira versão do módulo. Em dev com a cota de Lambda em 5, uma resposta 5xx do serviço ocupado deixava "Não foi possível carreg…
- **DEC-467** (2026-12-14): **Web, tela do treino: a leitura que confirma uma alteração tem de ser mais nova que a do começo.** Achado da jornada 05 contra dev depois do PR 173 (1 falha em 3 execuções): superset feito e desfeito em seguida, e a troca de exercício seguinte foi salva com o superset de volta. A tela guarda o que salvou até a leit…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-577** (2026-12-17): **PR 256: as 23 diferenças visuais do web não são aceitas.** Os protótipos do 00 são atualizados e voltam para aprovação antes do merge, e as três diferenças pequenas (fundo da seção atual na gaveta, largura do botão principal, lugar do membro recém-criado na lista) são corrigidas antes do merge
- **DEC-635** (2026-12-17): **Rodada r15 do módulo 00 aprovada, com a pergunta de descarte "Descartar o que você mudou?"** em todas as folhas, para texto digitado e para escolha trocada. Os botões continuam "Continuar editando" e "Descartar". Substitui só a pergunta da DEC-575

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-APP-TELA-004` | **Arrastar fecha a folha:** a folha inferior acompanha o dedo a partir da alça, do cabeçalho e do conteúdo quando ele está no topo. Solta depois do ponto de fechar do sistema, ou com um gesto rápido para baixo, ela fecha; antes disso, volta. No meio de um conteúdo rolado, arrastar rola o conteúdo. |
| `RN-APP-TELA-005` | **Comportamento do sistema:** o arrastar é o do componente do sistema (folha do Material 3 no Android, folha do SwiftUI no iOS), sem alça, limite ou animação próprios que mudem o gesto. No web em tela de toque, o componente Sheet segue a mesma regra. Folha lateral e diálogo não são arrastados. |
| `RN-APP-TELA-006` | **Quando a folha não fecha:** enquanto uma ação confirmada está sendo enviada, arrastar, tocar fora e voltar não fecham a folha. Com algo mudado e não salvo, fechar pede confirmação antes de descartar (decidido em 2026-12-17, APP-P-12). Vale para o que foi digitado e também para uma escolha trocada (opção, caixa de seleção, data) (decidido em 2026-12-17, PQ-368). Se a pessoa voltar ao valor de antes, nada mudou e a folha fecha direto. Folha em que tocar na opção já faz a ação não tem o que descartar. |
| `RN-APP-TELA-007` | **Folha com teclado:** a folha inteira sobe com o teclado, o campo e a ação dela continuam visíveis, e o que não couber rola por dentro. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/teclado-e-folhas/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-USAB-013](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md), [RNF-USAB-006](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0026](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0026-componentes-nativos-tematizados-por-plataforma.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Arrastar para fechar | cobre | Mockado, E2E | `codigo/apps/web-app/modules/teclado-e-folhas/tests/rf-app-tela-002.test.tsx` |
| C02 Desistir de arrastar | cobre | Mockado | `codigo/apps/web-app/modules/teclado-e-folhas/tests/rf-app-tela-002.test.tsx` |
| C03 Folha com conteúdo rolado | cobre | Mockado | `codigo/apps/web-app/modules/teclado-e-folhas/tests/rf-app-tela-002.test.tsx` |
| C04 Campo dentro da folha | cobre | Mockado | `codigo/apps/web-app/modules/teclado-e-folhas/tests/rf-app-tela-002.test.tsx` |
| C05 Enviando | cobre | Mockado | `codigo/apps/web-app/modules/teclado-e-folhas/tests/rf-app-tela-002.test.tsx` |
| C06 Alteração não salva | cobre | Mockado | `codigo/apps/web-app/modules/teclado-e-folhas/tests/rf-app-tela-002.test.tsx` |
| C07 Fechar sem arrastar | cobre | Mockado | `codigo/apps/web-app/modules/teclado-e-folhas/tests/rf-app-tela-002.test.tsx` |
| C08 Só uma escolha mudou | cobre | Mockado | `codigo/apps/web-app/modules/teclado-e-folhas/tests/rf-app-tela-002.test.tsx` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-APP-TELA-002] <título do cenário>`, para `grep -r RF-APP-TELA-002 codigo/` achar todos.

- **Níveis:** unidade e componente (Vitest + Testing Library) em `tests/`. Onde roda: CI ci-web-app ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter "./apps/web-app/**" run "/^(typecheck|test|lint)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-APP-TELA-002.md](../../../../06-qualidade/validacoes/00-compartilhado/teclado-e-folhas/RF-APP-TELA-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-APP-TELA-002 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `web`), acrescenta a execução e, no fim, `revalidar` e `indice 00-compartilhado --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/web-app.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-APP-TELA-002` | `8ca19abf7a5601f0` |
| Cenário | `Alteração não salva` | `e63ee4f74ccfb900` |
| Cenário | `Arrastar para fechar` | `727820a1770bd73c` |
| Cenário | `Campo dentro da folha` | `ad0738aebf23e815` |
| Cenário | `Desistir de arrastar` | `f8c38f55e657be8e` |
| Cenário | `Enviando` | `59f66da9c85cb140` |
| Cenário | `Fechar sem arrastar` | `1761a293049fafa7` |
| Cenário | `Folha com conteúdo rolado` | `63fecb2c76f88901` |
| Cenário | `Só uma escolha mudou` | `cc1bd0ffa6f76c77` |
| RN | `RN-APP-TELA-004` | `6fca334e0ab01e3c` |
| RN | `RN-APP-TELA-005` | `3454b726c8d26229` |
| RN | `RN-APP-TELA-006` | `b44c2e2af0ef3569` |
| RN | `RN-APP-TELA-007` | `1576c09961fa6275` |
| Tela | `compartilhado/TecladoEFolhas` | `f256488a366ea20c` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `RestTimer` | `863e1849bde4e57a` |
| Componente | `SetRow` | `7ca14cadeb36cf5c` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-16 | criada | gerada a partir do RF aprovado |
| 2026-12-16 | status a fazer → em implementação |  |
| 2026-12-17 | base alterada; status em implementação → a atualizar | Cenário `Só uma escolha mudou` (novo); Componente `Banner` (novo); Componente `Checkbox` (novo); RN `RN-APP-TELA-006` (7fc1cea9→b44c2e2a); Tela `compartilhado/TecladoEFolhas` (dbe1f52b→f256488a) |
| 2026-12-17 | base alterada | Componente `NavigationRail` (4feab192→6018bfc4) |
| 2026-12-17 | base alterada | Componente `RestTimer` (14d6d037→863e1849); Componente `SetRow` (9b27b89f→7ca14cad) |
