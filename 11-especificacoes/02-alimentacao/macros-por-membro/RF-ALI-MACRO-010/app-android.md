---
id: ESP-RF-ALI-MACRO-010-app-android
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-ALI-MACRO-010
componente: app-android
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [app-android]
base: e106f7d7563209df
atualizado: 2027-01-02
---

# RF-ALI-MACRO-010 · app-android — Calcular uma meta sugerida a partir do objetivo de peso

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-MACRO-010](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario/README.md#rf-ali-macro-010--calcular-uma-meta-sugerida-a-partir-do-objetivo-de-peso) · capacidade `macros-por-membro` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro adulto, quero que o app sugira minhas calorias e macros a partir do meu objetivo de peso, para começar com um número razoável sem saber a conta.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-12-r02 (2026-12-12) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | MetaNutricional |
| Componentes do design system em `3-aprovado` | ✅ | 15 componentes |
| Fluxos em `3-aprovado` | ✅ | 03-meta-restricoes-e-catalogo |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-24 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:foods` em `codigo/apps/app-android/feature/foods/` (já existe na fundação).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/foods/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-CalculateSuggestedMacroTargets` | consulta (`GET`); respeita a consistência eventual | [CalculateSuggestedMacroTargets.v1.json](../../../../codigo/contratos/nutrition/queries/CalculateSuggestedMacroTargets.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [MetaNutricional](../../../../05-design/telas/3-aprovado/alimentacao/MetaNutricional/README.md) | `ver`, `sem`, `gramas`, `percentual`, `sugerida`, `antiga`, `dependente`, `outroAdulto`, `historico`, `diaADia`, `remover` | compact, medium, expanded, large | [MetaNutricional.dc.html](../../../../05-design/telas/3-aprovado/alimentacao/MetaNutricional/MetaNutricional.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| MetaNutricional | compact | sem navegação (1 estado(s) diferem) | 1 | — | botão de largura total | o próprio |
| MetaNutricional | medium | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| MetaNutricional | expanded | NavigationRail (3 estado(s) diferem) | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| MetaNutricional | large | rail expandido (gaveta) | 1 | 2 colunas | botão alinhado ao fim | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/app-android.md](../../../00-design-system/ActionDock/app-android.md) | 3-aprovado |
| Avatar | [Avatar/app-android.md](../../../00-design-system/Avatar/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Checkbox | [Checkbox/app-android.md](../../../00-design-system/Checkbox/app-android.md) | 3-aprovado |
| Chip | [Chip/app-android.md](../../../00-design-system/Chip/app-android.md) | 3-aprovado |
| EmptyState | [EmptyState/app-android.md](../../../00-design-system/EmptyState/app-android.md) | 3-aprovado |
| Field | [Field/app-android.md](../../../00-design-system/Field/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |
| MacroSplit | [MacroSplit/app-android.md](../../../00-design-system/MacroSplit/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/app-android.md](../../../00-design-system/SegmentedControl/app-android.md) | 3-aprovado |
| TabBar | [TabBar/app-android.md](../../../00-design-system/TabBar/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| MetaNutricional | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| MetaNutricional | `mfp-avatar` | `sm` | `MfpAvatar` | ✓ |
| MetaNutricional | `mfp-banner` | `info`, `warning` | `MfpBanner` | ✓ |
| MetaNutricional | `mfp-button` | `danger`, `lg`, `outline`, `primary`, `secondary`, `text` | `MfpButton` | ✓ |
| MetaNutricional | `mfp-checkbox` | `card` | `MfpCheckbox` | ✓ |
| MetaNutricional | `mfp-chip` | — | `MfpChip` | ✓ |
| MetaNutricional | `mfp-dialog` | — | `MfpDialog` | ✓ |
| MetaNutricional | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| MetaNutricional | `mfp-fab` | `floating` | `MfpFab` | ✓ |
| MetaNutricional | `mfp-field` | `unit` | `MfpField` | ✓ |
| MetaNutricional | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| MetaNutricional | `mfp-list-item` | `interactive` | `MfpListItem` | ✓ |
| MetaNutricional | `mfp-macro-split` | — | `MfpMacroSplit` | ✓ |
| MetaNutricional | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| MetaNutricional | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| MetaNutricional | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| MetaNutricional | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| MetaNutricional | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- MetaNutricional: `.sx-members`: gap 8px · padding 2px 0 4px
- MetaNutricional: `.sx-section`: width 100%
- MetaNutricional: `.sx-stack`: gap 12px · min-width 0
- MetaNutricional: `.sx-split`: gap 16px
- MetaNutricional: `.sx-grid`: gap 12px
- MetaNutricional: `.sx-day`: gap 8px
- MetaNutricional: `.sx-day__label`: margin 0 · font 700 16px/1.3 "DM Sans"
- MetaNutricional: `.sx-day__label small`: font 400 13px/1.3 "DM Sans"
- MetaNutricional: `.sx-group`: margin 6px 0 0 · font 700 12px/1.3 "DM Sans"
- MetaNutricional: `.sx-dock`: gap 10px · width 100%
- MetaNutricional: `.sx-dock .mfp-button--primary` (min-width: 600px): min-width 280px
- MetaNutricional: `.sx-fields`: gap 16px
- MetaNutricional: `.sx-panel`: gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- MetaNutricional: `.sx-panel h2, .sx-panel h3`: margin 0 · font 700 16px/1.3 "DM Sans"
- MetaNutricional: `.sx-note`: margin 0 · font 400 13px/1.4 "DM Sans"
- MetaNutricional: `.sx-big`: margin 0 · font 600 34px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- MetaNutricional: `.sx-big small`: font 500 14px/1 "DM Sans"
- MetaNutricional: `.sx-chips`: gap 8px
- MetaNutricional: `.sx-photo`: border-radius 16px
- MetaNutricional: `.sx-photo svg`: width 40px · height 40px
- MetaNutricional: `.sx-fieldset`: margin 0 · padding 0 · border 0 · gap 8px
- MetaNutricional: `.sx-fieldset > legend`: padding 0 · margin-bottom 4px
- MetaNutricional: `.sx-qty`: gap 12px
- MetaNutricional: `.sx-row`: gap 12px
- MetaNutricional: `.sx-fab-space`: height 72px

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `meta-nutricional-sugerida` | MetaNutricional `sugerida` | compact | — |
| `meta-nutricional-dependente` | MetaNutricional `dependente` | compact | — |

**Fluxos:** [03-meta-restricoes-e-catalogo](../../../../05-design/fluxos/3-aprovado/alimentacao/03-meta-restricoes-e-catalogo/README.md).

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-061** (2026-12-13): Com o responsável ausente, a thread segue a decisão que parecer correta e só documenta; ele pode desfazer depois. Aplicado no módulo 02: os ajustes de frase da r07 contam como aprovados; a tela Cardapio ganha a cobertura por macro que o RF pede (DIV-082); MetaNutricional e Diario ganham "Ajustar" e "Planejado"; o PR…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-633** (2026-12-17): **Abertura do app Android no tema escuro: fundo escuro com o ícone num disco creme**
- **DEC-637** (2026-12-17): **O ícone do app Android também muda com o tema,** com os recursos `-night` do sistema. Corrige a linha do Android na tabela do ADR-0080, que dizia que ele não fazia isso; o texto do ADR muda na próxima rodada de revisão. Visto no emulador (API 37), na lista de apps
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-743** (2026-12-18): **Meta sugerida agora, num PR próprio (gatilho da DEC-070 cumprido).** O `servico-saude` já publica peso, objetivo e perfil de saúde, então o adiamento do item 2 da DEC-070 acaba: `RF-ALI-MACRO-010` e `-012` entram em PRs próprios, lendo peso e objetivo da Saúde, e a tela de ver a meta no web chega a 95% com a linha…
- **DEC-1160** (2026-12-23): (Faixa DEC-1160 a DEC-1179 para a thread do passivo de E2E.) **O PR 467 entra na `main` com o visual do Android da Alimentação abaixo de 95%**, como exceção ao portão G0 só para este PR. Os bloqueios do `gate` são todos de aderência ao protótipo; os de teste, caso, captura e pacote continuam valendo. Nenhuma captura…
- **DEC-1281** (2026-12-24): **Exceção de aderência visual só para o PR da meta em gramas no Android (branch `claude/meta-em-gramas-android-u09xzi`, achado 5 do PR 467).** O PR entra na `main` com o portão bloqueado só pelos 17 bloqueios de aderência ao protótipo da captura Android `meta-nutricional-dependente` (75% a 87%), em todos os tamanhos…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-1563** (2026-12-24): **Os favoritos de alimentos e receitas são da família, não de cada membro.** O que um membro marca ou desmarca vale para todos; os recentes continuam de cada membro. O C03 do `RF-ALI-DIARIO-009` passa de "Favoritos são de cada membro" para "Favoritos são da família" e continua pedindo captura. Escolhas da thread, di… _(vigente; as escolhas da thread estão a revisar)_
- **DEC-1674** (2026-12-24): **A linha "Alimentos do dia a dia" aparece também na meta de outro adulto e na meta sugerida que ficou antiga.** O protótipo `MetaNutricional` não a tinha nos estados `outroAdulto` e `antiga`; entra nos dois, no protótipo e no web, porque quem vê e altera a meta vê e altera a lista (`RN-ALI-MACRO-017`)
- **DEC-1940** (2026-12-25): **O aviso "A meta de … mudou" (`RF-ALI-MACRO-004` C02) fica logo depois de "Ninguém da família tem meta" e antes de refeição vazia na pilha de avisos do cardápio.** Gerar o cardápio de novo com a meta nova pode resolver os avisos que vêm depois. A rodada r27 aprovou o aviso e não disse a posição. A `RN-ALI-CARDAPIO-…
- **DEC-1955** (2026-12-25): **"Porção inválida" fala da medida do alimento da família (rodada r29 do 02).** O caso `RF-ALI-ALIMENTO-004` C03 pedia editar a porção padrão para zero, e nenhum app tem esse campo. Passa a ser: adicionar uma medida com quantidade zero ou negativa é recusado, com o pedido de um valor maior que 0. A camada E2E contin…
- **DEC-2011** (2026-12-25): **Nos campos de número da alimentação, o separador de milhar do idioma do app, seguido de exatamente três algarismos, é lido como milhar:** em português o ponto ("1.500" é 1500, "1.500,5" é 1500,5) e em inglês a vírgula ("1,500" é 1500). Antes "1.500" era lido como 1,5, sem aviso. Os outros pontos e vírgulas continu…
- **DEC-2012** (2026-12-25): **Exceção do portão de código só para o PR 776 e só para a captura `biblioteca-exercicios-detalhe` do Android** (clara 71,1%, escura 74,5%). Falta nela o cartão "Vídeo da família" (`RF-SAU-EXERCICIO-007`), que o app Android ainda não tem. A nota já era essa na `main` (71,2% e 75,1%), e o PR não mexe nesse desenho. A…
- **DEC-2013** (2026-12-25): **O PR 792 entra sem o resultado das suítes inteiras de aparelho do `03-saude-e-exercicios`**, como exceção ao portão G0 só para este PR, no molde da DEC-1991. Suítes cobertas: `app-android/maestro` e `app-android/e2e` (resultado velho) e `app-ios/maestro` e `app-ios/e2e` (sem resultado). O PR só acrescenta a jornad…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-MACRO-004` | O app não valida metas do ponto de vista nutricional e **nunca calcula nem sugere metas de dependentes**. Para adultos, a única exceção é a meta sugerida de `RF-ALI-MACRO-010`, que a pessoa revisa e aceita (decidido em 2026-12-12, ALI-P-24). Exibe o aviso de que não substitui profissional de saúde na primeira definição, na edição e em toda sugestão calculada. |
| `RN-ALI-MACRO-013` | **Meta sugerida (só adultos):** gasto em repouso **informado pela pessoa** (por exemplo, de um exame ou de um profissional) ou, sem ele, **calculado** pela fórmula de Mifflin-St Jeor (peso, altura, idade e sexo); o gasto em repouso é multiplicado pelo fator do nível de atividade física semanal; ajuste diário = ritmo semanal em kg (% do peso atual × peso) × 7.700 kcal ÷ 7 (decidido em 2026-12-12, revisão r01 do 02, ALI-P-15) (subtraído para perder, somado para ganhar, zero para manter); resultado arredondado a 10 kcal, nunca abaixo do **piso** do sexo informado; distribuição padrão do objetivo. Fórmula, fatores, ritmos, piso e distribuições ficam no artefato `_artefatos/catalogo-de-objetivos-nutricionais`. A tela mostra a conta em linguagem simples. |
| `RN-ALI-MACRO-014` | **Objetivo e pesos vêm do módulo Saúde:** o peso atual é o último registro de peso (`RF-SAU-PROGRESSO-*`); se não houver, o valor informado no cálculo vira um registro de progresso. O alvo é o do objetivo de peso ativo (`RN-SAU-OBJETIVO-002`); se não houver, o alvo informado cria esse objetivo. "Perder" exige alvo menor que o peso atual; "Ganhar", maior. Ritmos aceitos, para perder e para ganhar: **0,5% a 1% do peso atual por semana** (0,5%, 0,75% e 1%, com 0,5% marcado como recomendado), mostrados também em kg (decidido em 2026-12-12, revisão r01 do 02, ALI-P-15). |
| `RN-ALI-MACRO-015` | **Dados pessoais para a conta** (altura, sexo, data de nascimento e nível de atividade; o gasto em repouso, se a pessoa preferir informar) só são pedidos quando a pessoa abre o cálculo, com a explicação de para que servem, e ficam no perfil de saúde do membro (casa a definir: (decidido em 2026-12-12, ALI-P-25); divergência `DIV-012` com `RN-IDF-MEMBRO-009`). Quem informa o gasto em repouso não precisa de altura, sexo nem data de nascimento; sem nenhum dos dois caminhos, o cálculo não é feito; a meta manual continua disponível. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-PRIV-002](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Perder peso | cobre | Screenshot, E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro010Test.kt` |
| C02 Usar a sugestão | cobre | E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro010Test.kt` |
| C03 Objetivo de peso já existe | cobre | E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro010Test.kt` |
| C04 Gasto em repouso informado (decidido em 2026-12-12, revisão r01 do 02, ALI-P-15) | cobre | E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro010Test.kt` |
| C05 Ritmos aceitos | cobre | Screenshot, E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro010Test.kt` |
| C06 Manter o peso | provável N/A | E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro010Test.kt` |
| C07 Piso de segurança | provável N/A | E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro010Test.kt` |
| C08 Falta altura, sexo ou idade | cobre | E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro010Test.kt` |
| C09 Dependente | cobre | Screenshot, E2E | `codigo/apps/app-android/feature/foods/src/test/kotlin/com/myfamilypal/feature/foods/RfAliMacro010Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-MACRO-010] <título do cenário>`, para `grep -r RF-ALI-MACRO-010 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-MACRO-010.md](../../../../06-qualidade/validacoes/02-alimentacao/macros-por-membro/RF-ALI-MACRO-010.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-MACRO-010 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-MACRO-010` | `fb0fa12e975a8c9f` |
| Cenário | `Dependente` | `c553654a519da5c9` |
| Cenário | `Falta altura, sexo ou idade` | `f0dbb4f1abe1986b` |
| Cenário | `Gasto em repouso informado (decidido em 2026-12-12, revisão r01 do 02, ALI-P-15)` | `c4539f271c639e61` |
| Cenário | `Manter o peso` | `943a4253fc270198` |
| Cenário | `Objetivo de peso já existe` | `b1112384288d3409` |
| Cenário | `Perder peso` | `44fbbfdb7a5042b2` |
| Cenário | `Piso de segurança` | `9716a8e3d99b3d40` |
| Cenário | `Ritmos aceitos` | `0b234707ae567402` |
| Cenário | `Usar a sugestão` | `442c55ccc488c9cc` |
| RN | `RN-ALI-MACRO-004` | `b4d3843b8172995b` |
| RN | `RN-ALI-MACRO-013` | `3dfe502e8c5d33f6` |
| RN | `RN-ALI-MACRO-014` | `d9b3e0316d33c42f` |
| RN | `RN-ALI-MACRO-015` | `7513b4dad4c9515c` |
| Contrato | `codigo/contratos/nutrition/queries/CalculateSuggestedMacroTargets.v1.json` | `eb4447c5bf9bb107` |
| Tela | `alimentacao/MetaNutricional` | `8159be00175bf881` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Chip` | `7b4bc821aeb40fc0` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `MacroSplit` | `86205948271f3231` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
| Componente | `TabBar` | `09a5d97222cbf08e` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
| Fluxo | `alimentacao/03-meta-restricoes-e-catalogo` | `87786323bf578564` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Tela `alimentacao/MetaNutricional` (315604a1→e807c5f8) |
| 2026-12-13 | base alterada | Componente `NavigationRail` (1ef68b25→4feab192) |
| 2026-12-14 | base alterada | Tela `alimentacao/MetaNutricional` (e807c5f8→1ff9a105) |
| 2026-12-16 | base alterada | Componente `ActionDock` (8b6041c4→d67f7589) |
| 2026-12-17 | base alterada | Componente `NavigationRail` (4feab192→6018bfc4) |
| 2026-12-18 | base alterada | Tela `alimentacao/MetaNutricional` (1ff9a105→709ba323) |
| 2026-12-18 | base alterada | Tela `alimentacao/MetaNutricional` (709ba323→1011dd1d) |
| 2026-12-18 | base alterada | Tela `alimentacao/MetaNutricional` (1011dd1d→38dbbf3a) |
| 2026-12-18 | base alterada | Contrato `codigo/contratos/nutrition/queries/CalculateSuggestedMacroTargets.v1.json` (13d445b3→12501878) |
| 2026-12-22 | base alterada | Componente `Chip` (e8dd6477→7b4bc821); Tela `alimentacao/MetaNutricional` (38dbbf3a→f803fac3) |
| 2026-12-23 | base alterada | Contrato `codigo/contratos/nutrition/queries/CalculateSuggestedMacroTargets.v1.json` (12501878→53bd35bc) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/queries/CalculateSuggestedMacroTargets.v1.json` (12501878→53bd35bc) |
| 2026-12-24 | base alterada | Tela `alimentacao/MetaNutricional` (f803fac3→8159be00) |
| 2026-12-26 | base alterada | Contrato `codigo/contratos/nutrition/queries/CalculateSuggestedMacroTargets.v1.json` (53bd35bc→eb4447c5) |
| 2027-01-02 | status a fazer → implementada |  |
