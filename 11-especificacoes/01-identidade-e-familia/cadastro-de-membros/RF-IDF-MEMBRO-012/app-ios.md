---
id: ESP-RF-IDF-MEMBRO-012-app-ios
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-MEMBRO-012
componente: app-ios
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [app-ios]
base: a64842c3bdf3569f
atualizado: 2026-12-26
---

# RF-IDF-MEMBRO-012 · app-ios — Unidades de medida do usuário (modos simples e granular)

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-MEMBRO-012](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario/README.md#rf-idf-membro-012--unidades-de-medida-do-usuário) · capacidade `cadastro-de-membros` · visão do RF: [README](README.md) · fila: [_por-componente/app-ios.md](../../_por-componente/app-ios.md)

> Como usuário, quero escolher em que unidades vejo e registro pesos, medidas, cargas e alimentos, para usar as unidades a que estou acostumado em cada coisa. Exemplo do responsável: mora nos EUA e é brasileiro; mede o corpo em cm e o peso em kg, mas registra as cargas da academia em lb.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-19-r30 (2026-12-19) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | PerfilAdulto, Preferencias |
| Componentes do design system em `3-aprovado` | ✅ | 13 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IDF-P-27, IDF-P-29 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `MFPFeatureFamily` em `codigo/apps/app-ios/Packages/Features/Family/` (já existe na fundação).
- **Camadas:** `Sources/MFPFeatureFamily/{Domain,Application,Adapters/Outbound,Adapters/Inbound,DI}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-ios](../../../../03-arquitetura/02-por-componente/app-ios/README.md) · ficha [04-componentes/app-ios](../../../../04-componentes/app-ios/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-UpdateMyPreferences` | envia (`POST`, com `Idempotency-Key` por tentativa) | [UpdateMyPreferences.v1.json](../../../../codigo/contratos/family/commands/UpdateMyPreferences.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `QRY-GetMyPreferences` | consulta (`GET`); respeita a consistência eventual | [GetMyPreferences.v1.json](../../../../codigo/contratos/family/queries/GetMyPreferences.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `MFPContracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [PerfilAdulto](../../../../05-design/telas/3-aprovado/identidade-e-familia/PerfilAdulto/README.md) | `adminVeMembro`, `adminVeAdmin`, `membroVeOutro`, `proprioAdmin`, `proprioUltimoAdmin`, `proprioUnicoAdulto`, `proprioMembro`, `semFamilia`, `proprioComSenha`, `confirmarPromover`, `confirmarRebaixar`, `confirmarRemover`, `confirmarSair`, `sairBloqueado`, `confirmarSairUnico`, `confirmarSairConta`, `confirmarSairContaUltimoAdmin`, `confirmarExcluirConta`, `confirmarExcluirContaUnico`, `confirmarExcluirContaUltimoAdmin`, `proprioUltimoAdmin`, `editarNome` | compact, medium, expanded, large | [PerfilAdulto.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/PerfilAdulto/PerfilAdulto.dc.html) | 3-aprovado |
| [Preferencias](../../../../05-design/telas/3-aprovado/identidade-e-familia/Preferencias/README.md) | `adulto`, `iphone`, `dependente`, `idioma`, `unidades`, `unidadesGranular`, `somDescanso`, `treinos`, `treinosErro` | compact, medium, expanded, large | [Preferencias.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/Preferencias/Preferencias.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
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
| Avatar | [Avatar/app-ios.md](../../../00-design-system/Avatar/app-ios.md) | 3-aprovado |
| Badge | [Badge/app-ios.md](../../../00-design-system/Badge/app-ios.md) | 3-aprovado |
| Banner | [Banner/app-ios.md](../../../00-design-system/Banner/app-ios.md) | 3-aprovado |
| Button | [Button/app-ios.md](../../../00-design-system/Button/app-ios.md) | 3-aprovado |
| Card | [Card/app-ios.md](../../../00-design-system/Card/app-ios.md) | 3-aprovado |
| Checkbox | [Checkbox/app-ios.md](../../../00-design-system/Checkbox/app-ios.md) | 3-aprovado |
| Field | [Field/app-ios.md](../../../00-design-system/Field/app-ios.md) | 3-aprovado |
| IconButton | [IconButton/app-ios.md](../../../00-design-system/IconButton/app-ios.md) | 3-aprovado |
| ListItem | [ListItem/app-ios.md](../../../00-design-system/ListItem/app-ios.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-ios.md](../../../00-design-system/NavigationRail/app-ios.md) | 3-aprovado |
| SegmentedControl | [SegmentedControl/app-ios.md](../../../00-design-system/SegmentedControl/app-ios.md) | 3-aprovado |
| Sheet | [Sheet/app-ios.md](../../../00-design-system/Sheet/app-ios.md) | 3-aprovado |
| TopBar | [TopBar/app-ios.md](../../../00-design-system/TopBar/app-ios.md) | 3-aprovado |

**Mapa da tela para SwiftUI** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; pt = px do protótipo):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| PerfilAdulto | `mfp-avatar` | `lg`, `tone-` | `MfpAvatar` | ✓ |
| PerfilAdulto | `mfp-badge` | `success` | `MfpBadge` | ✓ |
| PerfilAdulto | `mfp-banner` | `info` | `MfpBanner` | ✓ |
| PerfilAdulto | `mfp-button` | `block`, `danger`, `outline`, `primary`, `secondary`, `text` | `MfpButton` | ✓ |
| PerfilAdulto | `mfp-card` | `danger` | `MfpCard` | ✓ |
| PerfilAdulto | `mfp-dialog` | — | `MfpDialog (fullScreenCover transparente, DEC-001)` | ✓ |
| PerfilAdulto | `mfp-field` | — | `MfpField` | ✓ |
| PerfilAdulto | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| PerfilAdulto | `mfp-list-item` | — | `MfpListItem` | ✓ |
| PerfilAdulto | `mfp-nav-rail` | `expanded` | `MfpNavRail` | ✓ |
| PerfilAdulto | `mfp-top-bar` | — | `MfpTopBar (DEC-001: do design system, não a barra do sistema)` | ✓ |
| Preferencias | `mfp-button` | `block`, `primary` | `MfpButton` | ✓ |
| Preferencias | `mfp-checkbox` | `card` | `MfpCheckbox` | ✓ |
| Preferencias | `mfp-field` | `error`, `unit` | `MfpField` | ✓ |
| Preferencias | `mfp-field-row` | — | `MfpFieldRow` | falta |
| Preferencias | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| Preferencias | `mfp-list-item` | — | `MfpListItem` | ✓ |
| Preferencias | `mfp-nav-rail` | `expanded` | `MfpNavRail` | ✓ |
| Preferencias | `mfp-segmented` | — | `MfpSegmented` | falta |
| Preferencias | `mfp-sheet` | `contained` | `MfpSheet` | falta |
| Preferencias | `mfp-top-bar` | — | `MfpTopBar (DEC-001: do design system, não a barra do sistema)` | ✓ |

Variante no código: parâmetro do inicializador (enum `Variant`/`Size` na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Capturas esperadas** (swift-snapshot-testing (scripts/snapshots.sh) e Maestro (simulador de referência); arquivo `ios-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `perfil-proprio` | PerfilAdulto `proprioUltimoAdmin` | compact | — |
| `preferencias` | Preferencias `adulto` | compact | — |
| `preferencias-unidades` | Preferencias `unidades` | compact | — |
| `preferencias-unidades-granular` | Preferencias `unidadesGranular` | compact | — |
| `preferencias-dependente` | Preferencias `dependente` | compact | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-001** (2026-12-11): No iOS, o app segue o protótipo e não os componentes do sistema: TopBar, TabBar e Dialog são do design system (o Dialog é apresentado como `fullScreenCover` com fundo transparente, não como `alert`)
- **DEC-002** (2026-12-11): Família e perfis de membro em `expanded` e `large` (tablet e web) seguem o **FamiliaAdaptativa** (lista à esquerda, perfil à direita, gaveta da navegação no `large`), e a auditoria compara esses tamanhos com ele. As telas avulsas (PerfilAdulto, MembroPendente, Dependente) valem para `compact` e `medium`
- **DEC-006** (2026-12-11): (a) A captura da folha nativa de compartilhar é só evidência (`so_evidencia`), sem nota; (b) na lista-detalhe, o app segue o FamiliaAdaptativa e usa "Sem conta", que é o texto do catálogo; (c) as margens de 36/32 pt das telas de entrada contam a partir da borda da tela, sem somar a área segura; (d) o PerfilAdulto ga… _(vigente; (c) substituída por DEC-014)_
- **DEC-012** (2026-12-11): Entre adultos da família, as informações (inclusive medidas) são sempre visíveis e editáveis: o texto de privacidade do FamiliaAdaptativa segue o PerfilAdulto e o catálogo
- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-015** (2026-12-11): Nos protótipos: a seta de "Personalizar navegação" fica na mesma linha (PerfilAdulto e FamiliaAdaptativa), o PerfilAdulto ganha o estado `confirmarSairContaUltimoAdmin` e os e-mails de exemplo usam `example.test`, como no seed dos apps
- **DEC-016** (2026-12-11): No diálogo de excluir conta que apaga a família, quem perde o acesso e o que é excluído aparecem só pelo nome, sem o papel ("Perdem o acesso: Marina."; "São excluídos: Lia, os convites…"), como já fazem o app e o catálogo
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-351** (2026-12-14): **Telas do login por e-mail e senha aprovadas (r26 do 01).** Telas 15 LoginComSenha (tela 1 com o toggle ligado), 16 CriarConta (com aceite dos termos), 17 CodigoEmail, 18 EsqueciSenha e 19 TrocarSenha, e os estados `proprioComSenha` (PerfilAdulto) e `validoComSenha` (AceitarConvite). Depois do código, o app entra c…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-761** (2026-12-18): **As telas do 01 aprovadas na r27 e na r28 valem nos protótipos de outros módulos que as repetem.** São três pontos. "Personalizar navegação" fica dentro de Preferências (protótipo `Preferencias`, IDF-P-25), e não no fim do próprio perfil. O perfil de outro adulto leva as ações destrutivas para a zona de perigo (`Pe…
- **DEC-1021** (2026-12-24): **A tela Preferências tem cinco itens, nesta ordem: Idioma, Unidades, Som do fim do descanso, Personalizar navegação e Padrões de treino.** A r31 aprovou o som e a r32 os padrões de treino, cada uma sobre uma tela de quatro itens; a ordem de cada rodada fica como estava. O dependente com conta não vê Padrões de treino
- **DEC-1151** (2026-12-23): **O responsável muda os padrões do dependente no perfil dele**, no item "Padrões de treino", logo abaixo de "Treinos", com a mesma folha das Preferências. Não há tela Preferências para dependente sem conta
- **DEC-1520** (2026-12-24): **Foto HEIC é convertida para JPEG no aparelho.** O modelo no Bedrock lê JPEG e PNG, e não HEIC (pergunta em aberto do ADR-0055). O app já redesenha toda foto para reduzi-la a 2.048 px e tirar os metadados, e grava o resultado em JPEG. O contrato continua listando `image/heic`, mas o serviço recusa o pedido de envio…
- **DEC-1550** (2026-12-24): **O app diz de que plataforma é o pedido ao assistente, num cabeçalho.** `X-Client-Platform` com `web`, `android` ou `ios`, no mesmo formato do `X-Time-Zone` (DEC-120); sem ele vale `web`, e outro valor é 400. O serviço usa para duas regras já aprovadas: o botão "Abrir leitor" só sai no Android e no iOS, porque o we…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-MEMBRO-017` | **Grupos de unidades** (o que a preferência controla): **Peso corporal** (kg ou lb), **Medidas do corpo** (cm ou in; inclui altura, em ft e in no imperial), **Carga dos treinos** (kg ou lb) e **Alimentos** (g e ml, ou oz e fl oz). Energia fica sempre em kcal; dobras cutâneas ficam sempre em mm. |
| `RN-IDF-MEMBRO-018` | **Modos**: **simples**, com dois sistemas, "Imperial (EUA)" (lb, in, lb, oz) e "Internacional" (kg, cm, kg, g); e **granular**, com uma unidade por grupo. O padrão de quem nunca escolheu segue o idioma do app: Imperial em en-US e Internacional em pt-BR (PQ-206). Escolher um sistema simples sobrescreve os quatro grupos. A preferência é da conta (ADR-0082, campo `units`, `null` = padrão do idioma) e vale em todos os aparelhos; vale para tudo o que a pessoa vê e registra, inclusive os dados de outros membros. |
| `RN-IDF-MEMBRO-019` | **Conversão só na apresentação** (`RNF-I18N-008`): os serviços guardam e trafegam só em SI (kg, cm, g, ml, kcal); os apps convertem ao mostrar e ao receber. Valores convertidos para SI guardam duas casas decimais (carga: `EXE-10`, `DEC-525`). A tela mostra até duas casas em kg, cm, g e ml, e até **uma** em lb, in, oz e fl oz, sem zeros à direita: assim o valor digitado volta igual (DEC-647). Fatores: 1 lb = 0,45359237 kg; 1 in = 2,54 cm; 1 oz = 28,349523125 g; 1 fl oz = 29,5735295625 ml. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-I18N-008](../../../../02-requisitos-nao-funcionais/01-sistema/internacionalizacao/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0070](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0070-preferencias-do-membro-no-servidor.md) (aprovado), [ADR-0082](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0082-idioma-e-unidades-nas-preferencias-do-membro.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Padrão segue o idioma | cobre | Unitário | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfIdfMembro012Tests.swift` |
| C02 Modo simples | cobre | Unitário, Mockado, Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfIdfMembro012Tests.swift` |
| C03 Modo granular | cobre | Unitário, Mockado, Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfIdfMembro012Tests.swift` |
| C04 Mudar a unidade não muda o valor guardado | provável N/A | Unitário, E2E | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfIdfMembro012Tests.swift` |
| C05 Ida e volta sem perda | provável N/A | Unitário | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfIdfMembro012Tests.swift` |
| C06 Unidade vale para os dados de outros membros | cobre | Unitário | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfIdfMembro012Tests.swift` |
| C07 Assistente muda as unidades a pedido | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-ios/Packages/Features/Family/Tests/MFPFeatureFamilyTests/RfIdfMembro012Tests.swift` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-MEMBRO-012] <título do cenário>`, para `grep -r RF-IDF-MEMBRO-012 codigo/` achar todos.

- **Níveis:** unidade (Swift Testing) em `Tests/`; UI no simulador (local, MCP do Xcode, evidência no PR). Onde roda: Local simulador iOS ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `scripts/verify.sh` e testes no simulador (em `codigo/apps/app-ios`, Mac) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-MEMBRO-012.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/cadastro-de-membros/RF-IDF-MEMBRO-012.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-MEMBRO-012 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ios`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-ios.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-MEMBRO-012` | `8ff5e715b5d9d536` |
| Cenário | `Assistente muda as unidades a pedido` | `e15dd82e1820efbb` |
| Cenário | `Ida e volta sem perda` | `94d5ca9b3fcea32e` |
| Cenário | `Modo granular` | `3a16bdaa22fac574` |
| Cenário | `Modo simples` | `ce3fc2faf959c60e` |
| Cenário | `Mudar a unidade não muda o valor guardado` | `160798b7f24a3211` |
| Cenário | `Padrão segue o idioma` | `c1d5d41e6e7ffbbb` |
| Cenário | `Unidade vale para os dados de outros membros` | `4059886f80214748` |
| RN | `RN-IDF-MEMBRO-017` | `dfe5db9bc64db617` |
| RN | `RN-IDF-MEMBRO-018` | `73b1eb3e62d71374` |
| RN | `RN-IDF-MEMBRO-019` | `6c0915f9aadde042` |
| Contrato | `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` | `8979ca1e48523433` |
| Contrato | `codigo/contratos/family/queries/GetMyPreferences.v1.json` | `e530b3b11ebce126` |
| Tela | `identidade-e-familia/PerfilAdulto` | `9b3085dbc4bcba13` |
| Tela | `identidade-e-familia/Preferencias` | `6bdab0738a8efbc5` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `SegmentedControl` | `7abe6fd2d73d2460` |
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
| 2026-12-17 | criada | gerada a partir do RF aprovado |
| 2026-12-18 | base alterada | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (90f17324→0064ea24); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (8326bd9e→9ec3e07a) |
| 2026-12-19 | base alterada | Cenário `Mudar a unidade não muda o valor guardado` (950cab37→160798b7); RN `RN-IDF-MEMBRO-019` (4acaa53a→6c0915f9) |
| 2026-12-19 | base alterada | Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (9ec3e07a→63000250) |
| 2026-12-23 | base alterada | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (0064ea24→8430c174); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (63000250→f599c32f) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (8430c174→329a359e); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (f599c32f→722503cf); Tela `identidade-e-familia/Preferencias` (f2c2e9c7→6bdab073) |
| 2026-12-24 | base alterada | Tela `identidade-e-familia/PerfilAdulto` (b56b3a43→9b3085db) |
| 2026-12-26 | base alterada | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (329a359e→8979ca1e); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (722503cf→e530b3b1) |
