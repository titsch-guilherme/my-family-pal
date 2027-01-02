---
id: ESP-RF-ALI-RECEITA-012-app-android
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-ALI-RECEITA-012
componente: app-android
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [app-android]
base: d2f3e2efa9de07e2
atualizado: 2027-01-02
---

# RF-ALI-RECEITA-012 · app-android — Marcar um ingrediente como flexível

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-RECEITA-012](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario/README.md#rf-ali-receita-012--marcar-um-ingrediente-como-flexível) · capacidade `catalogo-de-receitas` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro adulto, quero dizer quais ingredientes de uma receita podem mudar de quantidade, para que o cardápio ajuste o prato à meta de cada pessoa sem descaracterizar a receita.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-22-r20 (2026-12-23) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | Receitas |
| Componentes do design system em `3-aprovado` | ✅ | 20 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:recipes` em `codigo/apps/app-android/feature/recipes/` (já existe na fundação).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/recipes/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-CreateRecipe` | envia (`POST`, com `Idempotency-Key` por tentativa) | [CreateRecipe.v1.json](../../../../codigo/contratos/nutrition/commands/CreateRecipe.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-UpdateRecipe` | envia (`POST`, com `Idempotency-Key` por tentativa) | [UpdateRecipe.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateRecipe.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetRecipe` | consulta (`GET`); respeita a consistência eventual | [GetRecipe.v1.json](../../../../codigo/contratos/nutrition/queries/GetRecipe.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [Receitas](../../../../05-design/telas/3-aprovado/alimentacao/Receitas/README.md) | `lista`, `vazio`, `catalogoBase`, `detalheBase`, `detalhe`, `detalheFlexivel`, `acoes`, `criar`, `ingrediente`, `ingredienteFlexivel`, `editar`, `excluir`, `excluida` | compact, medium, expanded, large | [Receitas.dc.html](../../../../05-design/telas/3-aprovado/alimentacao/Receitas/Receitas.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| Receitas | compact | sem navegação (4 estado(s) diferem) | 1 | 2 colunas | botão de largura total | o próprio |
| Receitas | medium | NavigationRail | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Receitas | expanded | NavigationRail (5 estado(s) diferem) | 1 | 2 colunas | botão alinhado ao fim | o próprio |
| Receitas | large | rail expandido (gaveta) (4 estado(s) diferem) | 1 | 3 colunas | botão alinhado ao fim | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/app-android.md](../../../00-design-system/ActionDock/app-android.md) | 3-aprovado |
| Badge | [Badge/app-android.md](../../../00-design-system/Badge/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Card | [Card/app-android.md](../../../00-design-system/Card/app-android.md) | 3-aprovado |
| Checkbox | [Checkbox/app-android.md](../../../00-design-system/Checkbox/app-android.md) | 3-aprovado |
| Chip | [Chip/app-android.md](../../../00-design-system/Chip/app-android.md) | 3-aprovado |
| EmptyState | [EmptyState/app-android.md](../../../00-design-system/EmptyState/app-android.md) | 3-aprovado |
| Fab | [Fab/app-android.md](../../../00-design-system/Fab/app-android.md) | 3-aprovado |
| Field | [Field/app-android.md](../../../00-design-system/Field/app-android.md) | 3-aprovado |
| FoodItem | [FoodItem/app-android.md](../../../00-design-system/FoodItem/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |
| MacroSplit | [MacroSplit/app-android.md](../../../00-design-system/MacroSplit/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| NutritionFacts | [NutritionFacts/app-android.md](../../../00-design-system/NutritionFacts/app-android.md) | 3-aprovado |
| Sheet | [Sheet/app-android.md](../../../00-design-system/Sheet/app-android.md) | 3-aprovado |
| Snackbar | [Snackbar/app-android.md](../../../00-design-system/Snackbar/app-android.md) | 3-aprovado |
| TabBar | [TabBar/app-android.md](../../../00-design-system/TabBar/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| Receitas | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| Receitas | `mfp-avatar` | `sm` | `MfpAvatar` | ✓ |
| Receitas | `mfp-badge` | `info`, `success`, `warning` | `MfpBadge` | ✓ |
| Receitas | `mfp-banner` | `info`, `warning` | `MfpBanner` | ✓ |
| Receitas | `mfp-button` | `danger`, `lg`, `outline`, `primary`, `secondary`, `text` | `MfpButton` | ✓ |
| Receitas | `mfp-card` | — | `MfpCard` | ✓ |
| Receitas | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| Receitas | `mfp-chip` | — | `MfpChip` | ✓ |
| Receitas | `mfp-dialog` | — | `MfpDialog` | ✓ |
| Receitas | `mfp-empty-state` | — | `MfpEmptyState` | ✓ |
| Receitas | `mfp-fab` | `floating` | `MfpFab` | ✓ |
| Receitas | `mfp-field` | `leading`, `unit` | `MfpField` | ✓ |
| Receitas | `mfp-food-item` | — | `MfpFoodItem` | ✓ |
| Receitas | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| Receitas | `mfp-list-item` | `interactive` | `MfpListItem` | ✓ |
| Receitas | `mfp-macro-split` | — | `MfpMacroSplit` | ✓ |
| Receitas | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| Receitas | `mfp-nutrition-facts` | — | `MfpNutritionFacts` | ✓ |
| Receitas | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| Receitas | `mfp-sheet` | `contained` | `MfpSheet` | ✓ |
| Receitas | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| Receitas | `mfp-tab-bar` | — | `MfpTabBar` | ✓ |
| Receitas | `mfp-top-bar` | `large` | `MfpTopBar` | ✓ |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- Receitas: `.sx-members`: gap 8px · padding 2px 0 4px
- Receitas: `.sx-section`: width 100%
- Receitas: `.sx-stack`: gap 12px · min-width 0
- Receitas: `.sx-split`: gap 16px
- Receitas: `.sx-grid`: gap 12px
- Receitas: `.sx-day`: gap 8px
- Receitas: `.sx-day__label`: margin 0 · font 700 16px/1.3 "DM Sans"
- Receitas: `.sx-day__label small`: font 400 13px/1.3 "DM Sans"
- Receitas: `.sx-group`: margin 6px 0 0 · font 700 12px/1.3 "DM Sans"
- Receitas: `.sx-dock`: gap 10px · width 100%
- Receitas: `.sx-dock .mfp-button--primary` (min-width: 600px): min-width 280px
- Receitas: `.sx-fields`: gap 16px
- Receitas: `.sx-panel`: gap 12px · padding 16px · border 1px solid var(--mfp-border-default) · border-radius 16px
- Receitas: `.sx-panel h2, .sx-panel h3`: margin 0 · font 700 16px/1.3 "DM Sans"
- Receitas: `.sx-note`: margin 0 · font 400 13px/1.4 "DM Sans"
- Receitas: `.sx-big`: margin 0 · font 600 34px/1.1 "Fraunces", Georgia, "Times New Roman", serif
- Receitas: `.sx-big small`: font 500 14px/1 "DM Sans"
- Receitas: `.sx-chips`: gap 8px
- Receitas: `.sx-photo`: border-radius 16px
- Receitas: `.sx-photo svg`: width 40px · height 40px
- Receitas: `.sx-fieldset`: margin 0 · padding 0 · border 0 · gap 8px
- Receitas: `.sx-fieldset > legend`: padding 0 · margin-bottom 4px
- Receitas: `.sx-qty`: gap 12px
- Receitas: `.sx-row`: gap 12px
- Receitas: `.sx-fab-space`: height 72px

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/02-alimentacao/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `receitas-detalhe-flexivel` | Receitas `detalheFlexivel` | compact | — |
| `receitas-ingrediente` | Receitas `ingrediente` | compact | — |
| `receitas-ingrediente-flexivel` | Receitas `ingredienteFlexivel` | compact | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-332** (2026-12-14): **Receitas no Android sem a captura `large`.** O Android de Receitas captura `compact`, `medium` e `expanded`, claro e escuro (54 capturas), como os módulos 01 e 03, que também não têm `large` no Android. No `large` a gaveta do design system (`MfpNavigationSuite`) tem 360 dp e não tem o cabeçalho "My Family Pal" do…
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-520** (2026-12-14): (Faixa DEC-520 a DEC-599 para o primeiro round de melhorias, repartida entre as threads do round.) **Primeiro round de melhorias em lotes pequenos, com os releases seguindo.** Pedido do responsável no project chat: os itens `BL-APP-DADOS-01`, `-02`, `BL-IDF-PERFIL-01`, `BL-IDF-UNIDADES-01` e 25 itens novos (telas de…
- **DEC-521** (2026-12-14): **Receitas da planilha do responsável entram só com ingredientes e quantidades.** A planilha "Catálogo e Planejamento Mensal PF" (10 abas, cerca de 51 receitas de Panelinha e Natasha's Kitchen) é de terceiros. Palavras do responsável: "deixe o link da receita original como dado interno para referencia futura, use ap…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-633** (2026-12-17): **Abertura do app Android no tema escuro: fundo escuro com o ícone num disco creme**
- **DEC-637** (2026-12-17): **O ícone do app Android também muda com o tema,** com os recursos `-night` do sistema. Corrige a linha do Android na tabela do ADR-0080, que dizia que ele não fazia isso; o texto do ADR muda na próxima rodada de revisão. Visto no emulador (API 37), na lista de apps
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-743** (2026-12-18): **Meta sugerida agora, num PR próprio (gatilho da DEC-070 cumprido).** O `servico-saude` já publica peso, objetivo e perfil de saúde, então o adiamento do item 2 da DEC-070 acaba: `RF-ALI-MACRO-010` e `-012` entram em PRs próprios, lendo peso e objetivo da Saúde, e a tela de ver a meta no web chega a 95% com a linha…
- **DEC-1160** (2026-12-23): (Faixa DEC-1160 a DEC-1179 para a thread do passivo de E2E.) **O PR 467 entra na `main` com o visual do Android da Alimentação abaixo de 95%**, como exceção ao portão G0 só para este PR. Os bloqueios do `gate` são todos de aderência ao protótipo; os de teste, caso, captura e pacote continuam valendo. Nenhuma captura…
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…
- **DEC-1563** (2026-12-24): **Os favoritos de alimentos e receitas são da família, não de cada membro.** O que um membro marca ou desmarca vale para todos; os recentes continuam de cada membro. O C03 do `RF-ALI-DIARIO-009` passa de "Favoritos são de cada membro" para "Favoritos são da família" e continua pedindo captura. Escolhas da thread, di… _(vigente; as escolhas da thread estão a revisar)_
- **DEC-1677** (2026-12-24): **A família sem receitas chega às receitas do app pela tela vazia.** O estado `vazio` de Receitas ganha o botão "Ver receitas do app" ao lado de "Criar receita"
- **DEC-1940** (2026-12-25): **O aviso "A meta de … mudou" (`RF-ALI-MACRO-004` C02) fica logo depois de "Ninguém da família tem meta" e antes de refeição vazia na pilha de avisos do cardápio.** Gerar o cardápio de novo com a meta nova pode resolver os avisos que vêm depois. A rodada r27 aprovou o aviso e não disse a posição. A `RN-ALI-CARDAPIO-…
- **DEC-1955** (2026-12-25): **"Porção inválida" fala da medida do alimento da família (rodada r29 do 02).** O caso `RF-ALI-ALIMENTO-004` C03 pedia editar a porção padrão para zero, e nenhum app tem esse campo. Passa a ser: adicionar uma medida com quantidade zero ou negativa é recusado, com o pedido de um valor maior que 0. A camada E2E contin…
- **DEC-2011** (2026-12-25): **Nos campos de número da alimentação, o separador de milhar do idioma do app, seguido de exatamente três algarismos, é lido como milhar:** em português o ponto ("1.500" é 1500, "1.500,5" é 1500,5) e em inglês a vírgula ("1,500" é 1500). Antes "1.500" era lido como 1,5, sem aviso. Os outros pontos e vírgulas continu…
- **DEC-2012** (2026-12-25): **Exceção do portão de código só para o PR 776 e só para a captura `biblioteca-exercicios-detalhe` do Android** (clara 71,1%, escura 74,5%). Falta nela o cartão "Vídeo da família" (`RF-SAU-EXERCICIO-007`), que o app Android ainda não tem. A nota já era essa na `main` (71,2% e 75,1%), e o PR não mexe nesse desenho. A…
- **DEC-2013** (2026-12-25): **O PR 792 entra sem o resultado das suítes inteiras de aparelho do `03-saude-e-exercicios`**, como exceção ao portão G0 só para este PR, no molde da DEC-1991. Suítes cobertas: `app-android/maestro` e `app-android/e2e` (resultado velho) e `app-ios/maestro` e `app-ios/e2e` (sem resultado). O PR só acrescenta a jornad…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-RECEITA-014` | **Ingrediente flexível:** ao adicionar ou editar um ingrediente, o membro adulto pode marcá-lo como **flexível**: o cardápio pode aumentar ou diminuir a quantidade dele para chegar à meta de cada membro (`RN-ALI-CARDAPIO-017`). Vem **desmarcado**; uma receita pode ter nenhum, um ou vários. Só vale para ingrediente com calorias (o sal, por exemplo, não oferece a opção). A marca é da receita, não do alimento: o mesmo arroz pode ser flexível numa receita e fixo em outra. A quantidade escrita na receita continua sendo a referência, e as calorias e os macros por porção da receita (`RN-ALI-RECEITA-004`) não mudam com a marca. Marcar ou desmarcar vale como edição da receita: os cardápios existentes não mudam (`RN-ALI-RECEITA-006`). As receitas do app chegam à família sem ingrediente flexível (`RN-ALI-RECEITA-012`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-CQRS-CONS-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Marcar como flexível | cobre | Screenshot, E2E | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAliReceita012Test.kt` |
| C02 Ingrediente novo vem fixo | cobre | Screenshot, E2E | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAliReceita012Test.kt` |
| C03 Desmarcar | provável N/A | E2E | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAliReceita012Test.kt` |
| C04 Ingrediente sem calorias | cobre | E2E | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAliReceita012Test.kt` |
| C05 Cardápio que já existe | provável N/A | E2E | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAliReceita012Test.kt` |
| C06 Receita trazida do app | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/recipes/src/test/kotlin/com/myfamilypal/feature/recipes/RfAliReceita012Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-RECEITA-012] <título do cenário>`, para `grep -r RF-ALI-RECEITA-012 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-RECEITA-012.md](../../../../06-qualidade/validacoes/02-alimentacao/catalogo-de-receitas/RF-ALI-RECEITA-012.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-RECEITA-012 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-RECEITA-012` | `d94b218f68a736c5` |
| Cenário | `Cardápio que já existe` | `46a54d760aafa427` |
| Cenário | `Desmarcar` | `18f63891eec0327a` |
| Cenário | `Ingrediente novo vem fixo` | `019ca2c2a01f33e7` |
| Cenário | `Ingrediente sem calorias` | `83522f2686693d70` |
| Cenário | `Marcar como flexível` | `e049ec95520278d3` |
| Cenário | `Receita trazida do app` | `1373e54f1e5eb92a` |
| RN | `RN-ALI-RECEITA-014` | `816f619703486d0f` |
| Contrato | `codigo/contratos/nutrition/commands/CreateRecipe.v1.json` | `2e1fd4831be42988` |
| Contrato | `codigo/contratos/nutrition/commands/UpdateRecipe.v1.json` | `7d2140c22bb5038a` |
| Contrato | `codigo/contratos/nutrition/queries/GetRecipe.v1.json` | `e66916f4f79d851e` |
| Tela | `alimentacao/Receitas` | `e99fd27af1962b96` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Chip` | `7b4bc821aeb40fc0` |
| Componente | `EmptyState` | `e81b481a75b072a7` |
| Componente | `Fab` | `721c3d9673ee8979` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `FoodItem` | `5f00a26c7b5ea326` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `MacroSplit` | `86205948271f3231` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `NutritionFacts` | `6f65d6a0fe9b0872` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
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
| 2026-12-22 | criada | gerada a partir do RF aprovado |
| 2026-12-23 | base alterada | Contrato `codigo/contratos/nutrition/commands/CreateRecipe.v1.json` (14214927→75b812f8); Contrato `codigo/contratos/nutrition/commands/UpdateRecipe.v1.json` (95ef1fbc→786d9afb); Contrato `codigo/contratos/nutrition/queries/GetRecipe.v1.json` (978db001→3128604c) |
| 2026-12-24 | base alterada | Componente `Snackbar` (40edabe7→4043294f); Contrato `codigo/contratos/nutrition/queries/GetRecipe.v1.json` (978db001→3128604c) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/commands/CreateRecipe.v1.json` (14214927→75b812f8); Contrato `codigo/contratos/nutrition/commands/UpdateRecipe.v1.json` (95ef1fbc→786d9afb) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/commands/CreateRecipe.v1.json` (75b812f8→2e1fd483); Contrato `codigo/contratos/nutrition/commands/UpdateRecipe.v1.json` (786d9afb→7d2140c2); Contrato `codigo/contratos/nutrition/queries/GetRecipe.v1.json` (3128604c→e66916f4) |
| 2026-12-25 | base alterada | Tela `alimentacao/Receitas` (8a15d005→e99fd27a) |
| 2027-01-02 | status a fazer → implementada |  |
