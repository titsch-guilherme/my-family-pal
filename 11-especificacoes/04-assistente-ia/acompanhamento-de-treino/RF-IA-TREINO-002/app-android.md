---
id: ESP-RF-IA-TREINO-002-app-android
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Levar os RFs novos da alimentação ao Android
rf: RF-IA-TREINO-002
componente: app-android
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [app-android]
base: 3e81343254096282
atualizado: 2027-01-02
---

# RF-IA-TREINO-002 · app-android — Painel do treino em andamento

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-TREINO-002](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/historias-de-usuario/README.md#rf-ia-treino-002--painel-do-treino-em-andamento) · capacidade `acompanhamento-de-treino` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro no meio do treino, quero ver de relance o que fazer agora e registrar com um toque, para usar o celular por dois segundos entre uma série e outra.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2027-01-02-r31 (2027-01-02) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | Assistente |
| Componentes do design system em `3-aprovado` | ✅ | 20 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:acompanhamento-de-treino` em `codigo/apps/app-android/feature/acompanhamento-de-treino/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/acompanhamento-de-treino/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetAssistantStart` | consulta (`GET`); respeita a consistência eventual | [GetAssistantStart.v1.json](../../../../codigo/contratos/agent/queries/GetAssistantStart.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [Assistente](../../../../05-design/telas/3-aprovado/assistente-ia/Assistente/README.md) | `inicio`, `inicio-membro`, `inicio-dependente`, `pensando`, `respondendo`, `interrompida`, `resultado`, `desfeito`, `escolha`, `confirmacao`, `reforcada`, `confirmada`, `cancelada`, `expirada`, `lote`, `so-na-tela`, `sem-permissao`, `convite`, `leitor`, `erro`, `falha-parcial`, `nao-enviada`, `sem-conexao`, `limite`, `pausado`, `pausado-sem-data`, `muitos-pedidos`, `indisponivel`, `longa`, `saude`, `acoes-do-dia`, `plano`, `ajustar`, `plano-ajustado`, `plano-salvo`, `plano-dependente`, `plano-expirado`, `plano-descartado`, `plano-falha`, `plano-recusado`, `refeicao`, `refeicao-marcas`, `refeicao-dependente`, `refeicao-registrada`, `refeicao-falha`, `planejado`, `receita-foto`, `receita`, `receita-pronta`, `receita-salva`, `foto-ilegivel`, `foto-recusada`, `cardapio`, `cardapio-avisos`, `cardapio-recusado`, `retomada`, `cartao-dia`, `cartao-dia-vazio`, `cartao-dia-dependente`, `cartao-cardapio`, `cartao-medida`, `treino-hoje`, `foto-anexada`, `foto-prato`, `foto-embalagem`, `foto-embalagem-web`, `foto-equipamento`, `foto-saude`, `ditando`, `microfone-negado`, `microfone-negado-web`, `avaliada`, `nao-ajudou`, `limite-tentativas`, `proposta-nao-fechou`, `treino-em-andamento`, `treino-sem-plano`, `treino-inicio`, `treino-serie`, `treino-descanso`, `treino-serie-voz`, `treino-serie-desfeita`, `treino-desatualizado`, `treino-fora-do-limite`, `treino-duvida`, `treino-dor`, `treino-quanto-falta`, `treino-troca`, `treino-recolhido`, `treino-ultima`, `treino-confirmar-fim`, `treino-descartar`, `treino-concluido`, `treino-nao-sincronizado`, `treino-sem-conexao`, `treino-parado`, `treino-recolhido-saida`, `treino-dependente` | compact, medium, expanded, large | [Assistente.dc.html](../../../../05-design/telas/3-aprovado/assistente-ia/Assistente/Assistente.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| Assistente | compact | TabBar (inferior) (18 estado(s) diferem) | 1 | 2 colunas | — | o próprio |
| Assistente | medium | NavigationRail | 1 | 3 colunas | — | o próprio |
| Assistente | expanded | NavigationRail | 1 | 3 colunas | — | o próprio |
| Assistente | large | rail expandido (gaveta) | 1 | 3 colunas | — | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Avatar | [Avatar/app-android.md](../../../00-design-system/Avatar/app-android.md) | 3-aprovado |
| Badge | [Badge/app-android.md](../../../00-design-system/Badge/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| ChatBubble | [ChatBubble/app-android.md](../../../00-design-system/ChatBubble/app-android.md) | 3-aprovado |
| Checkbox | [Checkbox/app-android.md](../../../00-design-system/Checkbox/app-android.md) | 3-aprovado |
| Chip | [Chip/app-android.md](../../../00-design-system/Chip/app-android.md) | 3-aprovado |
| Composer | [Composer/app-android.md](../../../00-design-system/Composer/app-android.md) | 3-aprovado |
| ConfirmCard | [ConfirmCard/app-android.md](../../../00-design-system/ConfirmCard/app-android.md) | 3-aprovado |
| EmptyState | [EmptyState/app-android.md](../../../00-design-system/EmptyState/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| ProposalCard | [ProposalCard/app-android.md](../../../00-design-system/ProposalCard/app-android.md) | 3-aprovado |
| RestTimer | [RestTimer/app-android.md](../../../00-design-system/RestTimer/app-android.md) | 3-aprovado |
| StatGroup | [StatGroup/app-android.md](../../../00-design-system/StatGroup/app-android.md) | 3-aprovado |
| StepProgress | [StepProgress/app-android.md](../../../00-design-system/StepProgress/app-android.md) | 3-aprovado |
| TabBar | [TabBar/app-android.md](../../../00-design-system/TabBar/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |
| ViewCard | [ViewCard/app-android.md](../../../00-design-system/ViewCard/app-android.md) | 3-aprovado |
| WorkoutCoach | [WorkoutCoach/app-android.md](../../../00-design-system/WorkoutCoach/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| Assistente | `mfp-avatar` | `tone-1`, `tone-2`, `tone-4` | `MfpAvatar` | ✓ |
| Assistente | `mfp-badge` | `module-saude`, `success`, `warning` | `MfpBadge` | ✓ |
| Assistente | `mfp-banner` | `info`, `warning` | `MfpBanner` | ✓ |
| Assistente | `mfp-button` | `danger`, `lg`, `outline`, `primary`, `secondary`, `sm`, `text` | `MfpButton` | ✓ |
| Assistente | `mfp-chat` | — | `MfpChat` | falta |
| Assistente | `mfp-chat-bubble` | `assistant`, `error`, `streaming`, `user` | `MfpChatBubble` | ✓ |
| Assistente | `mfp-chat-feedback` | — | `MfpChatFeedback` | ✓ |
| Assistente | `mfp-chat-result` | — | `MfpChatResult` | ✓ |
| Assistente | `mfp-chat-status` | — | `MfpChatStatus` | ✓ |
| Assistente | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| Assistente | `mfp-chip` | `suggestion` | `MfpChip` | ✓ |
| Assistente | `mfp-composer` | — | `MfpComposer` | ✓ |
| Assistente | `mfp-confirm-card` | `destructive`, `resolved` | `MfpConfirmCard` | ✓ |
| Assistente | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| Assistente | `mfp-icon-button` | `filled`, `outline`, `tonal` | `MfpIconButton` | ✓ |
| Assistente | `mfp-list-item` | — | `MfpListItem` | ✓ |
| Assistente | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| Assistente | `mfp-proposal-card` | `resolved` | `MfpProposalCard` | ✓ |
| Assistente | `mfp-rest-timer` | — | `MfpRestTimer` | ✓ |
| Assistente | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| Assistente | `mfp-stat` | `accent` | `MfpStat` | falta |
| Assistente | `mfp-stat-group` | — | `MfpStatGroup` | ✓ |
| Assistente | `mfp-step-progress` | — | `MfpStepProgress` | ✓ |
| Assistente | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| Assistente | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |
| Assistente | `mfp-typing` | — | `MfpTyping` | ✓ |
| Assistente | `mfp-view-card` | `day-summary`, `exercise-guide`, `measure-trend`, `todays-workout`, `week-menu`, `workout-summary` | `MfpViewCard` | ✓ |
| Assistente | `mfp-workout-coach` | `collapsed`, `finish`, `idle`, `rest`, `set`, `strip` | `MfpWorkoutCoach` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- Assistente: `.sx-card-actions`: gap 8px · margin-top 8px
- Assistente: `.sx-card-actions--end`: margin-top 0
- Assistente: `.sx-choices`: gap 8px · max-width 88%
- Assistente: `.sx-changes`: margin 0 · padding-left 20px · gap 4px · font 400 14px/1.45 "DM Sans"
- Assistente: `.sx-consequence`: margin 0 · font 500 14px/1.45 "DM Sans"
- Assistente: `.sx-resolved`: font 500 13px/1.4 "DM Sans"
- Assistente: `.sx-thumb`: width 112px · height 84px · margin-bottom 8px · border-radius 12px
- Assistente: `.sx-thumb svg`: width 28px · height 28px
- Assistente: `.sx-counter`: margin 0 · padding-inline 8px · font 500 12px/1.3 "DM Sans"
- Assistente: `.sx-note`: margin 0 · font 400 13px/1.45 "DM Sans"
- Assistente: `.sx-stack`: gap 12px · min-width 0
- Assistente: `.sx-list`: margin 0 · padding 0 · border 1px solid var(--mfp-border-default) · border-radius 16px
- Assistente: `.sx-row > .mfp-list-item`: min-width 0
- Assistente: `.mfp-empty-state`: margin-block auto
- Assistente: `.mfp-workout-coach__warning`: min-height 44px
- Assistente: `.sx-thumb--sm`: width 56px · height 44px · margin 0
- Assistente: `.sx-attach`: gap 8px · padding-inline 8px
- Assistente: `.sx-mic`: width 14px · height 14px
- Assistente: `.mfp-composer__input[data-cheio]`: height 144px

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `assistente-treino-inicio` | Assistente `treino-inicio` | compact | — |
| `assistente-treino-serie` | Assistente `treino-serie` | compact | — |
| `assistente-treino-recolhido` | Assistente `treino-recolhido` | compact | — |
| `assistente-treino-dependente` | Assistente `treino-dependente` | compact | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-578** (2026-12-17): **Dois casos do web ficam adiados até a tela existir:** rascunho do Assistente ao trocar de destino (RF-APP-NAV-003 C02), até a conversa existir no web; destino atual dentro de "Mais" (RF-APP-NAV-010 C05), até o sexto destino
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-633** (2026-12-17): **Abertura do app Android no tema escuro: fundo escuro com o ícone num disco creme**
- **DEC-637** (2026-12-17): **O ícone do app Android também muda com o tema,** com os recursos `-night` do sistema. Corrige a linha do Android na tabela do ADR-0080, que dizia que ele não fazia isso; o texto do ADR muda na próxima rodada de revisão. Visto no emulador (API 37), na lista de apps
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-945** (2026-12-22): **Aviso de assistente pausado.** A tela mostra a faixa "Assistente pausado" no topo, com a data da volta ou, sem data, o contato do suporte; o campo de mensagem fica desativado e o histórico continua aberto. O app lê `paused` e `pausedUntil` em `QRY-GetAssistantStart`
- **DEC-1000** (2026-12-23): (Faixa DEC-1000 a DEC-1009 da implementação do assistente.) **O administrador vê no máximo 4 sugestões iniciais no assistente, como os outros papéis.** Vale a `RN-IA-CONVERSA-007`. O protótipo, que mostrava 5, perde "Registrar meu peso" para o administrador, como correção mecânica (`DEC-054`)
- **DEC-1003** (2026-12-23): **Em Conversas, no celular, a barra de navegação some; do tablet em diante ela continua.** É uma tela interna do Assistente, com "Voltar", e segue a `RN-APP-NAV-006`. A mesma rodada aprovou, em Assistente, o campo que cresce com a mensagem até 144 px e a opção sem os botões de foto e de ditado, que é a do web-app po…
- **DEC-1266** (2027-01-01): **Ao sair da conta, o cronômetro para e some do aparelho, sem avisar o fim e sem mudar a tarefa (TAR-P-36), e os outros quatro itens da r11 ficam aprovados.** Correção de um fato: o resumo usado para decidir e a página da rodada diziam que, hoje, o cronômetro continua no web e quem entra depois vê o nome da tarefa.… _(vigente; a parada do cronômetro ao sair da conta (TAR-P-36) foi confirmada pelo Guilherme em 2027-01-01 12:09 UTC (chat do projeto: "Aprovados", em resposta ao resumo das rodadas, que da r11 trazia só ela); os outros quatro itens da r11, que não estavam nesse resumo, foram confirmados por ele em 2027-01-01 14:53 UTC (chat do projeto: "Ok para os 4", em resposta à mensagem do coordenador das 12:36 UTC, que os descrevia em quatro frases: o detalhe com que cada agenda começa, o aviso do fim em qualquer tela do web, a saída da conta sem aviso nem nome da tarefa, e esse caso só com testes automáticos internos). Ele respondeu a essa mensagem, não à página da rodada)_
- **DEC-1268** (2027-01-01): **Salvar no Android ou no iPhone não tira dos atalhos nem da ordem da navegação o destino que aquele app não mostra.** (1) O serviço devolve à lista salva no celular os destinos do web-app que aquele app não mostra naquele ambiente, cada um no lugar que tinha. Hoje são Tarefas e Calendário nos dois apps, e também o… _(vigente; aprovada pelo Guilherme em 2027-01-01 16:21 UTC (chat do projeto: "as 4 decisoes aprovadas", em resposta a "Salvar atalhos no celular não tira do site o que o app não mostra"). O resumo que ele respondeu não citava a ordem da navegação, a prioridade do que foi escolhido no celular no limite de quatro, o caso de quem nunca escolheu (item 4), o web-app e o assistente (item 6) nem os limites: esses detalhes seguem **a revisar**)_
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1524** (2026-12-24): O protótipo `Assistente` ganha a versão do web-app onde ela difere dos apps, antes de a tela entrar na `main`. Para a foto de embalagem, `foto-embalagem-web`: sem "Abrir leitor", com a sugestão de buscar o alimento pelo nome (`RF-IA-CONVERSA-010` C03, ADR-0048). A thread levou à mesma rodada (r16) o caso igual do di…
- **DEC-1536** (2026-12-24): **O aviso de carga máxima do assistente diz 999 kg, na unidade de cada pessoa:** "A carga vai até 999 kg" ou "2.202,4 lb". O texto deixa de escrever a unidade, que vai no parâmetro; contratos, dados de exemplo e protótipo do 04 passam de 1.000 para 999 kg
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-1563** (2026-12-24): **Os favoritos de alimentos e receitas são da família, não de cada membro.** O que um membro marca ou desmarca vale para todos; os recentes continuam de cada membro. O C03 do `RF-ALI-DIARIO-009` passa de "Favoritos são de cada membro" para "Favoritos são da família" e continua pedindo captura. Escolhas da thread, co…
- **DEC-1940** (2026-12-25): **O aviso "A meta de … mudou" (`RF-ALI-MACRO-004` C02) fica logo depois de "Ninguém da família tem meta" e antes de refeição vazia na pilha de avisos do cardápio.** Gerar o cardápio de novo com a meta nova pode resolver os avisos que vêm depois. A rodada r27 aprovou o aviso e não disse a posição. A `RN-ALI-CARDAPIO-…
- **DEC-1955** (2026-12-25): **"Porção inválida" fala da medida do alimento da família (rodada r29 do 02).** O caso `RF-ALI-ALIMENTO-004` C03 pedia editar a porção padrão para zero, e nenhum app tem esse campo. Passa a ser: adicionar uma medida com quantidade zero ou negativa é recusado, com o pedido de um valor maior que 0. A camada E2E contin…
- **DEC-1975** (2026-12-28): **Exceção ao portão só para o PR do Ajustar refeição pela barra no Android.** Ele entra com dois itens em aberto: (1) o registro do `RF-ALI-CARDAPIO-014` a revalidar no web e no iPhone, com as threads de cada plataforma como donas; no Android a revalidação está feita. Por isso, o `ci-docs` fica vermelho só no passo…
- **DEC-2010** (2026-12-25): **Alimentação visível no Android de prod, antes do G0 do 02.** A pedido do responsável. `MfpDestination.Nutrition` entra na lista de destinos da variante prod, como já está na de dev. O `servico-alimentacao` está em prod e o web de prod mostra a Alimentação desde a DEC-344. Substitui, só para o Android, a frase "pro…
- **DEC-2011** (2026-12-25): **Nos campos de número da alimentação, o separador de milhar do idioma do app, seguido de exatamente três algarismos, é lido como milhar:** em português o ponto ("1.500" é 1500, "1.500,5" é 1500,5) e em inglês a vírgula ("1,500" é 1500). Antes "1.500" era lido como 1,5, sem aviso. Os outros pontos e vírgulas continu…
- **DEC-2134** (2026-12-28): **Em "Recentes", a receita ou o alimento composto registrado com ingredientes ajustados mostra os valores sem o ajuste, na última quantidade.** Registrar por ali grava o item inteiro, porque a RN-ALI-DIARIO-009 guarda só a última quantidade e a medida; a lista passa a dizer o que será gravado. O serviço faz a conta…
- **DEC-2200** (2026-12-26): **O dependente com conta também manda foto ao assistente.** Vale o que o `RF-IA-CONVERSA-014` já dizia ("membro"): o botão de foto aparece para ele, e a foto não amplia o que ele pode fazer. Em `prod`, só depois da validação jurídica sobre dados de dependentes (PQ-050, adiada); até lá, em `prod`, o botão não aparece… _(vigente, menos a espera pela validação jurídica em `prod`, retirada pela `DEC-2356`)_
- **DEC-2252** (2026-12-26): **A evidência de jornada em aparelho continua valendo para um PR quando o código do app é igual ao do SHA em que a jornada rodou, mesmo que a `main` tenha mudado.** Substitui e generaliza a `DEC-2046`. (1) Código do app é o `src/main` do app e `codigo/e2e-mobile`; o resto do repositório pode ter mudado. (2) Vale par… _(vigente; o item 1 e a conferência manual do item 4 foram trocados pela `DEC-2380`)_
- **DEC-2253** (2026-12-26): **Os 12 PRs da rodada única da Saúde no Android entram na `main` como um PR só**, de `claude/rodada-saude-android`, com merge commit: 809, 810, 811, 680, 816, 817, 819, 540, 829, 836, 848 e 852. É uma exceção à `DEC-732`: são cerca de 4.250 linhas de `src/main`, contra as 1.500 dela. (1) O código de cada um já foi a…
- **DEC-2291** (2026-12-27): **O PR 886 entra com as suítes de aparelho do Android que o portão marca como "resultado velho" só porque os roteiros das jornadas 03/33 e 03/43 mudaram.** As duas falharam por causa do roteiro. Na 33, fechar o teclado com ele ainda subindo virava "voltar" e saía da folha. Na 43, uma checagem gastava os 5 s da prepa…
- **DEC-2309** (2026-12-27): **O PR 908 entra sem repetir 7 jornadas do Android no app que o PR 886 trouxe à `main` (exceção à `DEC-2252`).** São a 02-biblioteca, a 02-objetivos, a 03-objetivos, a 06, a 08, a 09 e a 13 do módulo 03: passaram com os roteiros do PR 908, mas no app Android de antes do PR 886. O PR 908 não muda o app Android. O PR…
- **DEC-2330** (2026-12-27): **A revisar pelo Guilherme: criado um exercício da família a partir da busca, a biblioteca volta com a busca vazia e o exercício marcado.** O Android já faz assim, e o iPhone passa a fazer igual (`DIV-2330`). O texto do requisito não muda _(vigente, a revisar)_
- **DEC-2343** (2026-12-28): **Os três textos novos da r41 do módulo 03 em inglês.** `summary.workoutEdited`: "The workout changed after this session started. Nothing was updated."; `goals.updated`: "Goal updated."; `progress.entryDeleted`: "Entry deleted.". Em português, valem os textos da `DEC-2293` e da `DEC-2296`, sem mudança. A rodada r41…
- **DEC-2344** (2026-12-28): **O histórico do membro diz para quais objetivos cada registro conta.** `GetProgressHistory` sem `goalId` devolve `goalIds` em cada registro, campo opcional do contrato: é o que o serviço decidiu ao gravar (`RN-SAU-PROGRESSO-008`), e fica vazio quando o registro não conta para nenhum. Os clientes usam o campo na lis…
- **DEC-2351** (2026-12-27): **"Sem grupo muscular não aparece no mapa" (RF-SAU-EXERCICIO-003 C03) se prova por teste de tela e captura no Android e no iPhone, sem jornada E2E nos dois apps.** O mapa é um desenho sem texto, e a jornada no aparelho não lê o que está pintado. A jornada 68 segue conferindo que o exercício é salvo sem grupo, e o we…
- **DEC-2353** (2026-12-27): **O PR 873 leva a rodada completa das 43 jornadas Android do módulo 03, no commit dele, em vez de só o que o portão cobra.** Uma rodada feita antes venceria quando ele entrasse. Depois dela, um PR só de documentos marca as specs provadas. Na mesma decisão, a ordem dos PRs de aparelho: no Android, o 897 antes do 914;…
- **DEC-2411** (2026-12-28): **Cada PR de código da rodada r41 do módulo 03 entra só com a própria plataforma completa.** Vale para três PRs: o do iPhone (955), o do serviço e web (957) e o do Android. O portão de código cobra de cada um a validação, os testes e as capturas dos RFs da r41 em todas as plataformas, e nenhum entraria primeiro. Cad…
- **DEC-2413** (2026-12-30): **Com o celular deitado, o painel do descanso vira uma faixa baixa de uma linha: −15 s, +15 s e "Pausar" à esquerda, sempre no mesmo lugar, e o tempo à direita deles.** "Usar {tempo} sempre" vai para o começo do rodapé, ao lado de trocar e "Pular descanso", onde aparece e some sem mover nada. Tocar num botão não mud…
- **DEC-2434** (2026-12-28): **As jornadas E2E do iPhone que passam pelo resumo do treino já salvo esperam a conversa do assistente chegar ao iPhone.** É a mesma regra da `DEC-2042` e da `DEC-2350`, que valem no Android: a tela só abre por "Abrir resumo", do assistente, e, no app ligado à API de dev, o Assistente do iPhone ainda não está dispon…
- **DEC-2436** (2026-12-28): **Exceção ao portão só para o PR 989, que faz a troca de receita no Android sempre avisar da restrição alimentar.** Ele pode entrar com dois itens em aberto: (1) a captura `cardapio-gerar` do Android abaixo de 95%, só pelo botão "Montar passo a passo", que chega no PR do Montar o cardápio (`RF-ALI-CARDAPIO-016`), co…
- **DEC-2457** (2026-12-28): **O MCP para membros abre em `prod`, com o que ele precisa junto:** páginas de login gerenciadas no pool das famílias (a condição da DEC-947), backoffice em `admin.my-family-pal.com`, cópia imutável da trilha por 731 dias e Assistente visível no web, porque a tela "Conectar outra IA" fica dentro dele. O chat diz que…
- **DEC-2544** (2026-12-28): **Registrar vários itens de uma vez, ou trocar um item em "Comi o planejado", mostra um aviso só de restrição alimentar, com a lista dos itens, antes de gravar.** O aviso não impede o registro. Texto, desenho e caso de teste vão para o responsável na próxima rodada do 02; até lá, nada muda nos apps. Alternativa recu…
- **DEC-2547** (2026-12-28): **O registro de progresso feito no mesmo dia da criação do objetivo, antes dele, fica fora do histórico do objetivo.** Continua no histórico da medida. É o que o serviço e os três apps já fazem; nada muda. Alternativa recusada: incluí-lo, com dois valores no dia da partida
- **DEC-2560** (2026-12-28): **Alimentação visível no iPhone de prod, antes do G0 do 02.** A pedido do responsável. Os apps Dev e Prod passam a ter a mesma lista de destinos: Início, Alimentação, Saúde e Família. O `servico-alimentacao` está em prod, e o web e o Android de prod já mostram a Alimentação (DEC-344 e DEC-2010). Substitui a frase "p…
- **DEC-2670** (2026-12-31): **Exceção ao portão só para o PR 1087, a conversa do assistente no Android.** Ele pode entrar com a captura escura do estado `falha-parcial` em 94,7%, abaixo dos 95%; a clara passa, com 95,9%. A diferença localizada é o botão "Tentar de novo", que o web também não mostra: repetir o mesmo pedido refaria o que já foi…
- **DEC-2671** (2026-12-31): **A aba Assistente aparece no app Android de dev.** Prod continua sem ela, provado em `ProdDestinationsTest`. Muda só a parte da `DEC-1651` que dizia que os apps nativos não mudam: o web já mostra o assistente em dev, e o iPhone segue sem ele. Razão: as jornadas 04/01, 04/02 e 04/04 do Android só rodam com a aba à v…
- **DEC-2674** (2027-01-01): **Exceção à `DEC-732` só para o PR do `RF-ALI-CARDAPIO-021` no Android.** Ele entra com mais de 3.500 linhas de produto num PR só, acima das 1.500. Razão: a busca do diário, a semana, a refeição e o "Montar passo a passo" trocam juntos de uma receita por pessoa para vários alimentos por refeição; dividido, a primeir…
- **DEC-2675** (2027-01-01): **Exceção ao portão só para o PR 1123, os cartões do assistente no Android.** Ele pode entrar com duas capturas pouco abaixo dos 95%: a escura do estado `falha-parcial`, com 94,7%, e a clara do estado `planejado`, com 94,8%. Na primeira falta o botão "Tentar de novo", que espera a resposta da PQ-1910; na segunda fal…
- **DEC-2751** (2027-01-01): **A exceção da `DEC-2670` passa a valer para o protótipo `Assistente` com o menu novo** (hash `6f8f5dd1fc8e93e0`, antes `1db11cffc036c314`), sem ampliar nada: a mesma captura escura de `falha-parcial` no Android, com a mesma região e a mesma nota. Razão: a `DEC-2750` só mudou o menu do web; com `plataforma=and`, `st…
- **DEC-2791** (2027-01-01): **O modelo do assistente continua configurado em `prod`.** Hoje só a AWS o impede de responder, e a pessoa vê "Assistente indisponível no momento". Liberado o modelo na AWS, o assistente passa a responder em `prod` sem outro deploy, com o teto de US$ 3 por família ao mês. Para este modelo, no Bedrock, vale sobre a p…
- **DEC-2817** (2027-01-01): **O celular conta ao assistente o que não aplicou no treino.** Um command novo, `CMD-ReportSessionAction`, leva `stale` (o treino mudou e nada foi aplicado), `failed` (o aparelho não conseguiu salvar, descartar ou começar) ou `undone` (a pessoa desfez). A parte `session_action` da conversa, que já tinha `stale` e `u…
- **DEC-2874** (2027-01-02): **Os botões do painel do treino ficam no tamanho atual.** Valem as medidas do `WorkoutCoach` aprovado na r03: todo botão com no mínimo 44 pontos de altura, "−" e "+" com 48, o principal com 56; exercício em 22 pontos, carga e repetições em 24. Mudam só a `RN-IA-TREINO-004` e o `RF-IA-TREINO-002` C03, que pediam 56 p…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-TREINO-003` | **O painel é do app**, não do modelo: fica fixo acima do campo de mensagem, mostra a sessão em andamento (a mesma da tela de execução) e todo rótulo vem do catálogo de textos. Mostra: exercício, série atual e total, carga e repetições sugeridas (`RN-SAU-EXECUCAO-003`), andamento entre os exercícios e o tempo de treino. Para dependente, a faixa "Treino de {nome}" fica sempre visível (`RN-SAU-EXECUCAO-011`). |
| `RN-IA-TREINO-004` | **Uso com pouca atenção:** botões do painel com no mínimo 44 pontos de altura, e os de "−" e "+" com no mínimo 48; botão principal na largura do painel, com no mínimo 56 pontos de altura; nome do exercício com no mínimo 22 pontos, e carga e repetições com no mínimo 24; uma ação principal por vez; tela acesa enquanto o modo está aberto; com o teclado aberto, o painel recolhe para uma linha. No modo treino, o assistente responde com até duas frases curtas. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-AGENTE-USAB-001](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-AGENTE-DESEMP-002](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0056](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema.md) (aprovado), [ADR-0065](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0065-modo-treino-do-assistente-sobre-a-sessao-do-aparelho.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 O que o painel mostra | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/acompanhamento-de-treino/src/test/kotlin/com/myfamilypal/feature/acompanhamento-de-treino/RfIaTreino002Test.kt` |
| C02 Sempre à vista | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/acompanhamento-de-treino/src/test/kotlin/com/myfamilypal/feature/acompanhamento-de-treino/RfIaTreino002Test.kt` |
| C03 Alvos grandes | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/acompanhamento-de-treino/src/test/kotlin/com/myfamilypal/feature/acompanhamento-de-treino/RfIaTreino002Test.kt` |
| C04 Tela acesa | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/acompanhamento-de-treino/src/test/kotlin/com/myfamilypal/feature/acompanhamento-de-treino/RfIaTreino002Test.kt` |
| C05 Painel recolhido com o teclado | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/acompanhamento-de-treino/src/test/kotlin/com/myfamilypal/feature/acompanhamento-de-treino/RfIaTreino002Test.kt` |
| C06 Mesma sessão da tela de execução | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/acompanhamento-de-treino/src/test/kotlin/com/myfamilypal/feature/acompanhamento-de-treino/RfIaTreino002Test.kt` |
| C07 Treino de dependente | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/acompanhamento-de-treino/src/test/kotlin/com/myfamilypal/feature/acompanhamento-de-treino/RfIaTreino002Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-TREINO-002] <título do cenário>`, para `grep -r RF-IA-TREINO-002 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IA-TREINO-002.md](../../../../06-qualidade/validacoes/04-assistente-ia/acompanhamento-de-treino/RF-IA-TREINO-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-TREINO-002 --componentes sau,agente,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-TREINO-002` | `7ecffd1f1d2fa4eb` |
| Cenário | `Alvos grandes` | `19c5d407cfe3a6cc` |
| Cenário | `Mesma sessão da tela de execução` | `7ab6891aa281360f` |
| Cenário | `O que o painel mostra` | `fccf73227d9f830b` |
| Cenário | `Painel recolhido com o teclado` | `527694aac4890e7e` |
| Cenário | `Sempre à vista` | `11ca4a84b2f8edd1` |
| Cenário | `Tela acesa` | `531cca0be630a844` |
| Cenário | `Treino de dependente` | `614c94c2f4835f17` |
| RN | `RN-IA-TREINO-003` | `4b1338cb2e81436d` |
| RN | `RN-IA-TREINO-004` | `c4da856885366517` |
| Contrato | `codigo/contratos/agent/queries/GetAssistantStart.v1.json` | `70fe5addee5e43aa` |
| Tela | `assistente-ia/Assistente` | `791deba1e3217fa1` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `ChatBubble` | `67acb76a2d00f116` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Chip` | `7b4bc821aeb40fc0` |
| Componente | `Composer` | `87b07821f778a31d` |
| Componente | `ConfirmCard` | `ea39d622ca63897c` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `ProposalCard` | `13e998fd1685dcf7` |
| Componente | `RestTimer` | `06d85409af4bef0c` |
| Componente | `StatGroup` | `cc5cce7564c42049` |
| Componente | `StepProgress` | `31f512198ce7e7a4` |
| Componente | `TabBar` | `09a5d97222cbf08e` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
| Componente | `ViewCard` | `afaced133da0ed21` |
| Componente | `WorkoutCoach` | `9185ee181e1e1f1e` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | base alterada | Componente `NavigationRail` (1ef68b25→4feab192) |
| 2026-12-17 | base alterada | Componente `NavigationRail` (4feab192→6018bfc4); Componente `RestTimer` (14d6d037→863e1849); Componente `StepProgress` (84ba4408→31f51219) |
| 2026-12-22 | base alterada | Componente `Chip` (e8dd6477→7b4bc821); Contrato `codigo/contratos/agent/queries/GetAssistantStart.v1.json` (8a6e3a5b→70fe5add); Tela `assistente-ia/Assistente` (0bc9a1af→4eeb0ef7) |
| 2026-12-23 | base alterada | Tela `assistente-ia/Assistente` (4eeb0ef7→4291e92c) |
| 2026-12-24 | base alterada | Tela `assistente-ia/Assistente` (4291e92c→cb461d76) |
| 2026-12-24 | base alterada | Tela `assistente-ia/Assistente` (cb461d76→d9702e49) |
| 2026-12-24 | base alterada | Tela `assistente-ia/Assistente` (d9702e49→532708e7) |
| 2026-12-31 | base alterada | Tela `assistente-ia/Assistente` (532708e7→738b6395) |
| 2026-12-31 | status a fazer → implementada | Levar os RFs novos da alimentação ao Android |
| 2027-01-02 | base alterada; status implementada → a atualizar | Cenário `Alvos grandes` (d688bd3a→19c5d407); Componente `RestTimer` (863e1849→06d85409); RN `RN-IA-TREINO-004` (56b5ddfa→c4da8568); Tela `assistente-ia/Assistente` (738b6395→791deba1) |
| 2027-01-02 | status a atualizar → implementada |  |
