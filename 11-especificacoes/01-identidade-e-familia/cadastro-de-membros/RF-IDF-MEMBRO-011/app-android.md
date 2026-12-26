---
id: ESP-RF-IDF-MEMBRO-011-app-android
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-MEMBRO-011
componente: app-android
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [app-android]
base: 5ebdcda0660e3c5e
atualizado: 2026-12-26
---

# RF-IDF-MEMBRO-011 · app-android — Idioma do app escolhido pelo usuário

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-MEMBRO-011](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario/README.md#rf-idf-membro-011--idioma-do-app-escolhido-pelo-usuário) · capacidade `cadastro-de-membros` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como usuário, quero escolher o idioma do app independente do idioma do aparelho, para usar o app em português num celular em inglês, ou o contrário.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-17-r28 (2026-12-18) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | InicioDependente, PerfilAdulto, Preferencias |
| Componentes do design system em `3-aprovado` | ✅ | 16 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IDF-P-26, IDF-P-28, IDF-P-29 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:family` em `codigo/apps/app-android/feature/family/` (já existe na fundação).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/family/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-UpdateMyPreferences` | envia (`POST`, com `Idempotency-Key` por tentativa) | [UpdateMyPreferences.v1.json](../../../../codigo/contratos/family/commands/UpdateMyPreferences.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `QRY-GetMyPreferences` | consulta (`GET`); respeita a consistência eventual | [GetMyPreferences.v1.json](../../../../codigo/contratos/family/queries/GetMyPreferences.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [InicioDependente](../../../../05-design/telas/3-aprovado/identidade-e-familia/InicioDependente/README.md) | `inicio`, `vazio`, `carregando`, `erro`, `familia`, `semPermissao` | compact, medium, expanded, large | [InicioDependente.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/InicioDependente/InicioDependente.dc.html) | 3-aprovado |
| [PerfilAdulto](../../../../05-design/telas/3-aprovado/identidade-e-familia/PerfilAdulto/README.md) | `adminVeMembro`, `adminVeAdmin`, `membroVeOutro`, `proprioAdmin`, `proprioUltimoAdmin`, `proprioUnicoAdulto`, `proprioMembro`, `semFamilia`, `proprioComSenha`, `confirmarPromover`, `confirmarRebaixar`, `confirmarRemover`, `confirmarSair`, `sairBloqueado`, `confirmarSairUnico`, `confirmarSairConta`, `confirmarSairContaUltimoAdmin`, `confirmarExcluirConta`, `confirmarExcluirContaUnico`, `confirmarExcluirContaUltimoAdmin`, `proprioUltimoAdmin`, `editarNome` | compact, medium, expanded, large | [PerfilAdulto.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/PerfilAdulto/PerfilAdulto.dc.html) | 3-aprovado |
| [Preferencias](../../../../05-design/telas/3-aprovado/identidade-e-familia/Preferencias/README.md) | `adulto`, `iphone`, `dependente`, `idioma`, `unidades`, `unidadesGranular`, `somDescanso`, `treinos`, `treinosErro` | compact, medium, expanded, large | [Preferencias.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/Preferencias/Preferencias.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| InicioDependente | compact | TabBar (inferior) | 1 | 2 colunas | — | o próprio |
| InicioDependente | medium | NavigationRail | 1 | 2 colunas | — | o próprio |
| InicioDependente | expanded | NavigationRail | 1 | 2 colunas | — | o próprio |
| InicioDependente | large | rail expandido (gaveta) | 1 | 2 colunas | — | o próprio |
| PerfilAdulto | compact | sem navegação | 1 | — | — | o próprio |
| PerfilAdulto | medium | NavigationRail | 1 | — | — | o próprio |
| PerfilAdulto | expanded | NavigationRail | 2 (lado a lado) | — | botão alinhado ao fim | FamiliaAdaptativa |
| PerfilAdulto | large | NavigationRail | 2 (lado a lado) | — | botão alinhado ao fim | FamiliaAdaptativa |
| Preferencias | compact | sem navegação | 1 | — | — | o próprio |
| Preferencias | medium | NavigationRail | 1 | — | — | o próprio |
| Preferencias | expanded | NavigationRail | 1 | — | — | o próprio |
| Preferencias | large | rail expandido (gaveta) | 1 | — | — | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Avatar | [Avatar/app-android.md](../../../00-design-system/Avatar/app-android.md) | 3-aprovado |
| Badge | [Badge/app-android.md](../../../00-design-system/Badge/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Card | [Card/app-android.md](../../../00-design-system/Card/app-android.md) | 3-aprovado |
| Checkbox | [Checkbox/app-android.md](../../../00-design-system/Checkbox/app-android.md) | 3-aprovado |
| EmptyState | [EmptyState/app-android.md](../../../00-design-system/EmptyState/app-android.md) | 3-aprovado |
| Field | [Field/app-android.md](../../../00-design-system/Field/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/app-android.md](../../../00-design-system/SegmentedControl/app-android.md) | 3-aprovado |
| Sheet | [Sheet/app-android.md](../../../00-design-system/Sheet/app-android.md) | 3-aprovado |
| Skeleton | [Skeleton/app-android.md](../../../00-design-system/Skeleton/app-android.md) | 3-aprovado |
| TabBar | [TabBar/app-android.md](../../../00-design-system/TabBar/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| InicioDependente | `mfp-avatar` | `sm`, `tone-1`, `tone-2`, `tone-4` | `MfpAvatar` | ✓ |
| InicioDependente | `mfp-badge` | `info` | `MfpBadge` | ✓ |
| InicioDependente | `mfp-button` | `outline`, `sm`, `text` | `MfpButton` | ✓ |
| InicioDependente | `mfp-card` | — | `MfpCard` | ✓ |
| InicioDependente | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| InicioDependente | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| InicioDependente | `mfp-list-item` | `compact` | `MfpListItem` | ✓ |
| InicioDependente | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| InicioDependente | `mfp-skeleton` | — | `MfpSkeleton` | ✓ |
| InicioDependente | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| InicioDependente | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |
| PerfilAdulto | `mfp-avatar` | `lg`, `tone-` | `MfpAvatar` | ✓ |
| PerfilAdulto | `mfp-badge` | `success` | `MfpBadge` | ✓ |
| PerfilAdulto | `mfp-banner` | `info` | `MfpBanner` | ✓ |
| PerfilAdulto | `mfp-button` | `block`, `danger`, `outline`, `primary`, `secondary`, `text` | `MfpButton` | ✓ |
| PerfilAdulto | `mfp-card` | `danger` | `MfpCard` | ✓ |
| PerfilAdulto | `mfp-dialog` | — | `MfpDialog` | ✓ |
| PerfilAdulto | `mfp-field` | — | `MfpField` | ✓ |
| PerfilAdulto | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| PerfilAdulto | `mfp-list-item` | — | `MfpListItem` | ✓ |
| PerfilAdulto | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| PerfilAdulto | `mfp-top-bar` | — | `MfpTopBar` | ✓ |
| Preferencias | `mfp-button` | `block`, `primary` | `MfpButton` | ✓ |
| Preferencias | `mfp-checkbox` | `card` | `MfpCheckbox` | ✓ |
| Preferencias | `mfp-field` | `error`, `unit` | `MfpField` | ✓ |
| Preferencias | `mfp-field-row` | — | `MfpFieldRow` | falta |
| Preferencias | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| Preferencias | `mfp-list-item` | — | `MfpListItem` | ✓ |
| Preferencias | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| Preferencias | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| Preferencias | `mfp-sheet` | `contained` | `MfpSheet` | ✓ |
| Preferencias | `mfp-top-bar` | — | `MfpTopBar` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- InicioDependente: `.ini-grid`: gap 16px
- InicioDependente: `.ini-macros`: gap 8px · margin-top 12px
- InicioDependente: `.ini-macro`: border 1px solid var(--mfp-border-default) · border-radius 12px · padding 10px
- InicioDependente: `.ini-macro strong`: font 600 18px/1.2 "DM Sans"
- InicioDependente: `.ini-macro span`: font 400 12px/1.3 "DM Sans"

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `perfil-proprio` | PerfilAdulto `proprioUltimoAdmin` | compact | — |
| `preferencias` | Preferencias `adulto` | compact | — |
| `preferencias-idioma` | Preferencias `idioma` | compact | — |
| `preferencias-dependente` | Preferencias `dependente` | compact | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-002** (2026-12-11): Família e perfis de membro em `expanded` e `large` (tablet e web) seguem o **FamiliaAdaptativa** (lista à esquerda, perfil à direita, gaveta da navegação no `large`), e a auditoria compara esses tamanhos com ele. As telas avulsas (PerfilAdulto, MembroPendente, Dependente) valem para `compact` e `medium`
- **DEC-006** (2026-12-11): (a) A captura da folha nativa de compartilhar é só evidência (`so_evidencia`), sem nota; (b) na lista-detalhe, o app segue o FamiliaAdaptativa e usa "Sem conta", que é o texto do catálogo; (c) as margens de 36/32 pt das telas de entrada contam a partir da borda da tela, sem somar a área segura; (d) o PerfilAdulto ga… _(vigente; (c) substituída por DEC-014)_
- **DEC-012** (2026-12-11): Entre adultos da família, as informações (inclusive medidas) são sempre visíveis e editáveis: o texto de privacidade do FamiliaAdaptativa segue o PerfilAdulto e o catálogo
- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-015** (2026-12-11): Nos protótipos: a seta de "Personalizar navegação" fica na mesma linha (PerfilAdulto e FamiliaAdaptativa), o PerfilAdulto ganha o estado `confirmarSairContaUltimoAdmin` e os e-mails de exemplo usam `example.test`, como no seed dos apps
- **DEC-016** (2026-12-11): No diálogo de excluir conta que apaga a família, quem perde o acesso e o que é excluído aparecem só pelo nome, sem o papel ("Perdem o acesso: Marina."; "São excluídos: Lia, os convites…"), como já fazem o app e o catálogo
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-020** (2026-12-12): A tela InicioDependente fica para o módulo 07-inicio e será construída e capturada na implementação do Início. No módulo 01, o RF-IDF-MEMBRO-005 sai na auditoria como "adiado (DEC-020)": não bloqueia o gate e não conta como completo nem como parcial. Specs, registro e testes do RF continuam valendo. Retomar no iníci…
- **DEC-027** (2026-12-12): Módulo 03 não adia nada por dependência do módulo 01: RF-SAU-EXECUCAO-010, -OBJETIVO-007, -PROGRESSO-006 e -TREINO-008 usam as regras de dependente e permissão que já estão na `main`. Os estados de treino da InicioDependente seguem no módulo 07 (DEC-020) (D4)
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-212** (2026-12-13): O item "Sobre o app" na tela InicioDependente (`familia`) fica com a captura adiada como a própria tela (DEC-020, gatilho: início do módulo 07-inicio). O item é o mesmo da tela Família e é provado lá (estado `admin`, compact a large) e por teste de componente com o dependente vinculado _(vigente (confirmada por Guilherme em 2026-12-13: "Confirmo" no chat do projeto, 23:38 UTC; registro autorizado por ele em 2026-12-14 00:38 UTC))_
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-310** (2026-12-14): Módulo 07: não há tela aprovada do Início do adulto. Desenhar o protótipo `Inicio` em `05-design/telas/1-rascunho/inicio/` a partir do `Main.dc.html` arquivado e do padrão de cartões da InicioDependente (estados família nova, pilha de avisos, nada pendente, cartão com erro, sem conexão, carregando e sem atalhos; qua…
- **DEC-313** (2026-12-14): A InicioDependente (`RF-IDF-MEMBRO-005`, adiada pela `DEC-020`) é construída e capturada no fim da implementação do 07, depois do Início do adulto, num PR separado porque o RF é do módulo 01
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-351** (2026-12-14): **Telas do login por e-mail e senha aprovadas (r26 do 01).** Telas 15 LoginComSenha (tela 1 com o toggle ligado), 16 CriarConta (com aceite dos termos), 17 CodigoEmail, 18 EsqueciSenha e 19 TrocarSenha, e os estados `proprioComSenha` (PerfilAdulto) e `validoComSenha` (AceitarConvite). Depois do código, o app entra c…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-633** (2026-12-17): **Abertura do app Android no tema escuro: fundo escuro com o ícone num disco creme**
- **DEC-637** (2026-12-17): **O ícone do app Android também muda com o tema,** com os recursos `-night` do sistema. Corrige a linha do Android na tabela do ADR-0080, que dizia que ele não fazia isso; o texto do ADR muda na próxima rodada de revisão. Visto no emulador (API 37), na lista de apps
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-743** (2026-12-18): **Meta sugerida agora, num PR próprio (gatilho da DEC-070 cumprido).** O `servico-saude` já publica peso, objetivo e perfil de saúde, então o adiamento do item 2 da DEC-070 acaba: `RF-ALI-MACRO-010` e `-012` entram em PRs próprios, lendo peso e objetivo da Saúde, e a tela de ver a meta no web chega a 95% com a linha…
- **DEC-751** (2026-12-23): **Aviso (snackbar) do Android na posição dos protótipos nas janelas largas.** O aviso fica no centro da janela inteira, contando o trilho e a gaveta, como o `proto-snackbar` dos protótipos aprovados (`left: 16px; right: 16px`, centralizado), e não no centro do painel do conteúdo. A altura é a que cada protótipo pede…
- **DEC-761** (2026-12-18): **As telas do 01 aprovadas na r27 e na r28 valem nos protótipos de outros módulos que as repetem.** São três pontos. "Personalizar navegação" fica dentro de Preferências (protótipo `Preferencias`, IDF-P-25), e não no fim do próprio perfil. O perfil de outro adulto leva as ações destrutivas para a zona de perigo (`Pe…
- **DEC-1021** (2026-12-24): **A tela Preferências tem cinco itens, nesta ordem: Idioma, Unidades, Som do fim do descanso, Personalizar navegação e Padrões de treino.** A r31 aprovou o som e a r32 os padrões de treino, cada uma sobre uma tela de quatro itens; a ordem de cada rodada fica como estava. O dependente com conta não vê Padrões de treino
- **DEC-1151** (2026-12-23): **O responsável muda os padrões do dependente no perfil dele**, no item "Padrões de treino", logo abaixo de "Treinos", com a mesma folha das Preferências. Não há tela Preferências para dependente sem conta
- **DEC-1160** (2026-12-23): (Faixa DEC-1160 a DEC-1179 para a thread do passivo de E2E.) **O PR 467 entra na `main` com o visual do Android da Alimentação abaixo de 95%**, como exceção ao portão G0 só para este PR. Os bloqueios do `gate` são todos de aderência ao protótipo; os de teste, caso, captura e pacote continuam valendo. Nenhuma captura…
- **DEC-1340** (2026-12-24): **O Início do dependente com conta vinculada entra no web (r31 do módulo 01, `IDF-P-35` a `IDF-P-38`).** (1) A tela `InicioDependente` vale também no web, com as mesmas permissões. (2) "Ajustar metas" abre a Meta nutricional do módulo 02. (3) A linha do plano mostra o próximo treino. (4) Cada cartão carrega, falha e…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-1563** (2026-12-24): **Os favoritos de alimentos e receitas são da família, não de cada membro.** O que um membro marca ou desmarca vale para todos; os recentes continuam de cada membro. O C03 do `RF-ALI-DIARIO-009` passa de "Favoritos são de cada membro" para "Favoritos são da família" e continua pedindo captura. Escolhas da thread, di… _(vigente; as escolhas da thread estão a revisar)_
- **DEC-1660** (2026-12-24): **O web da tela "Sua conta está bloqueada" (`RF-IDF-AUTH-012`) começa com o módulo 01 em "não pronto" (a revisar pelo Guilherme).** `auditoria_dev.py pronto 01` ainda acusa 27 bloqueios, nenhum deste RF nem da tela `ContaBloqueada`. A exceção à regra 20 vale só para o `RF-IDF-AUTH-012`. Bloqueios antigos e dono de c… _(vigente até a revisão)_
- **DEC-1661** (2026-12-24): **81 estados dos protótipos do módulo 01 ficam sem captura no roteiro (a revisar pelo Guilherme).** Nenhum cenário da tabela de casos de teste aprovada pede captura deles; a prova é o teste na camada declarada. A lista, por tela, está em `estados_sem_captura` da `config.json` do módulo. Os estados de `InicioDependen… _(vigente até a revisão)_
- **DEC-1662** (2026-12-25): **Nove RFs do módulo 01 não pedem captura em uma segunda tela, e o estado `comFamilia` do Login desenha o mesmo que `primeiro` (a revisar pelo Guilherme).** Cada um desses RFs (senha 001 a 006 e 009, teste 002 e membro 011) já tem captura na tela principal dele; na outra, a tabela de casos de teste aprovada pede só… _(vigente até a revisão)_
- **DEC-1940** (2026-12-25): **O aviso "A meta de … mudou" (`RF-ALI-MACRO-004` C02) fica logo depois de "Ninguém da família tem meta" e antes de refeição vazia na pilha de avisos do cardápio.** Gerar o cardápio de novo com a meta nova pode resolver os avisos que vêm depois. A rodada r27 aprovou o aviso e não disse a posição. A `RN-ALI-CARDAPIO-…
- **DEC-1955** (2026-12-25): **"Porção inválida" fala da medida do alimento da família (rodada r29 do 02).** O caso `RF-ALI-ALIMENTO-004` C03 pedia editar a porção padrão para zero, e nenhum app tem esse campo. Passa a ser: adicionar uma medida com quantidade zero ou negativa é recusado, com o pedido de um valor maior que 0. A camada E2E contin…
- **DEC-2011** (2026-12-25): **Nos campos de número da alimentação, o separador de milhar do idioma do app, seguido de exatamente três algarismos, é lido como milhar:** em português o ponto ("1.500" é 1500, "1.500,5" é 1500,5) e em inglês a vírgula ("1,500" é 1500). Antes "1.500" era lido como 1,5, sem aviso. Os outros pontos e vírgulas continu…
- **DEC-2012** (2026-12-25): **Exceção do portão de código só para o PR 776 e só para a captura `biblioteca-exercicios-detalhe` do Android** (clara 71,1%, escura 74,5%). Falta nela o cartão "Vídeo da família" (`RF-SAU-EXERCICIO-007`), que o app Android ainda não tem. A nota já era essa na `main` (71,2% e 75,1%), e o PR não mexe nesse desenho. A…
- **DEC-2013** (2026-12-25): **O PR 792 entra sem o resultado das suítes inteiras de aparelho do `03-saude-e-exercicios`**, como exceção ao portão G0 só para este PR, no molde da DEC-1991. Suítes cobertas: `app-android/maestro` e `app-android/e2e` (resultado velho) e `app-ios/maestro` e `app-ios/e2e` (sem resultado). O PR só acrescenta a jornad…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-MEMBRO-015` | **Idioma do app**: `en-US`, `pt-BR` ou "Idioma do sistema" (padrão). Com "Idioma do sistema", vale o idioma do aparelho ou do navegador se for um dos dois, e `en-US` nos outros casos. A escolha muda textos, datas, números e o início da semana (`RNF-I18N-003`). É da conta (ADR-0082, campo `language`, `null` = idioma do sistema) e vale em todos os aparelhos em que a pessoa não fez outra escolha local (ver `RN-IDF-MEMBRO-016`). O assistente responde no idioma escolhido, salvo se a pessoa escrever noutro (`RNF-I18N-005`), e muda o idioma da conta a pedido, como a tela (IDF-P-29). A escolha fica na tela **Preferências**, aberta pelo próprio perfil do adulto ou pela aba Família do dependente com conta vinculada (IDF-P-25, IDF-P-28). |
| `RN-IDF-MEMBRO-016` | **Idioma em cada plataforma**: no **web-app**, a escolha é feita no app e aplicada na hora. No **Android**, a escolha é feita no app e aplicada com o idioma por app do sistema (`LocaleManager`, `locales_config`), o mesmo que aparece em Configurações > Apps; uma troca feita lá também é enviada à conta. No **iPhone**, a Apple só deixa trocar o idioma de um app nos Ajustes do sistema: "Idioma" mostra o idioma atual e abre os Ajustes na página do app; o app envia à conta o idioma que estiver valendo, e não aplica sozinho o idioma da conta. Ao entrar num aparelho Android ou no web sem escolha própria, vale o idioma da conta. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-I18N-001](../../../../02-requisitos-nao-funcionais/01-sistema/internacionalizacao/README.md), [RNF-I18N-003](../../../../02-requisitos-nao-funcionais/01-sistema/internacionalizacao/README.md), [RNF-I18N-005](../../../../02-requisitos-nao-funcionais/01-sistema/internacionalizacao/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0070](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0070-preferencias-do-membro-no-servidor.md) (aprovado), [ADR-0082](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0082-idioma-e-unidades-nas-preferencias-do-membro.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Padrão é o idioma do sistema | cobre | Unitário | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfMembro011Test.kt` |
| C02 Escolher o idioma no Android e no web | cobre | Unitário, Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfMembro011Test.kt` |
| C03 Escolher o idioma no iPhone | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfMembro011Test.kt` |
| C04 Escolha vale nos outros aparelhos que não têm escolha própria | provável N/A | Unitário, E2E | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfMembro011Test.kt` |
| C05 Voltar ao idioma do sistema | cobre | Unitário, Mockado | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfMembro011Test.kt` |
| C06 Assistente responde no idioma escolhido | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfMembro011Test.kt` |
| C07 Dependente com conta vinculada escolhe o próprio idioma | cobre | Unitário, Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfMembro011Test.kt` |
| C08 Assistente muda o idioma a pedido | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/family/src/test/kotlin/com/myfamilypal/feature/family/RfIdfMembro011Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-MEMBRO-011] <título do cenário>`, para `grep -r RF-IDF-MEMBRO-011 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-MEMBRO-011.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/cadastro-de-membros/RF-IDF-MEMBRO-011.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-MEMBRO-011 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-MEMBRO-011` | `a7aee0c97de9ef4e` |
| Cenário | `Assistente muda o idioma a pedido` | `9192889151183525` |
| Cenário | `Assistente responde no idioma escolhido` | `91d4c3f72f4e1d5f` |
| Cenário | `Dependente com conta vinculada escolhe o próprio idioma` | `2a8bb309aeb916d5` |
| Cenário | `Escolha vale nos outros aparelhos que não têm escolha própria` | `9276ca6ebb0f0fac` |
| Cenário | `Escolher o idioma no Android e no web` | `3d832b4545ecd543` |
| Cenário | `Escolher o idioma no iPhone` | `912aa0f2baed2576` |
| Cenário | `Padrão é o idioma do sistema` | `5c31e499bcf68f89` |
| Cenário | `Voltar ao idioma do sistema` | `e437db25d22eaf34` |
| RN | `RN-IDF-MEMBRO-015` | `2db7758faccaba07` |
| RN | `RN-IDF-MEMBRO-016` | `497c86e35228a8f0` |
| Contrato | `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` | `8979ca1e48523433` |
| Contrato | `codigo/contratos/family/queries/GetMyPreferences.v1.json` | `e530b3b11ebce126` |
| Tela | `identidade-e-familia/InicioDependente` | `fcd3d32468175919` |
| Tela | `identidade-e-familia/PerfilAdulto` | `9b3085dbc4bcba13` |
| Tela | `identidade-e-familia/Preferencias` | `6bdab0738a8efbc5` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Skeleton` | `8c231d77db883013` |
| Componente | `TabBar` | `09a5d97222cbf08e` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-17 | criada | gerada a partir do RF aprovado |
| 2026-12-18 | base alterada | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (90f17324→0064ea24); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (8326bd9e→9ec3e07a) |
| 2026-12-19 | base alterada | Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (9ec3e07a→63000250) |
| 2026-12-23 | base alterada | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (0064ea24→8430c174); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (63000250→f599c32f) |
| 2026-12-24 | base alterada | Componente `Snackbar` (40edabe7→4043294f); Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (8430c174→329a359e); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (f599c32f→722503cf); Tela `identidade-e-familia/Preferencias` (f2c2e9c7→6bdab073) |
| 2026-12-24 | base alterada | Componente `ActionDock` (removido); Componente `Skeleton` (novo); Componente `Snackbar` (removido); Tela `identidade-e-familia/InicioDependente` (6a352520→fcd3d324); Tela `identidade-e-familia/PerfilAdulto` (b56b3a43→9b3085db) |
| 2026-12-26 | base alterada | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (329a359e→8979ca1e); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (722503cf→e530b3b1) |
