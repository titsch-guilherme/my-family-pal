---
id: ESP-RF-ONB-MODULOS-001-app-ios
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-ONB-MODULOS-001
componente: app-ios
deriva_de: [01-requisitos-funcionais/09-onboarding/capacidades/apresentacao-dos-modulos/historias-de-usuario, 10-revisoes-de-requisitos/09-onboarding]
afeta: [app-ios]
base: e0cc7b8cd2b03cbd
atualizado: 2026-12-24
---

# RF-ONB-MODULOS-001 · app-ios — Ver a apresentação na primeira abertura

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ONB-MODULOS-001](../../../../01-requisitos-funcionais/09-onboarding/capacidades/apresentacao-dos-modulos/historias-de-usuario/README.md#rf-onb-modulos-001--ver-a-apresentação-na-primeira-abertura) · capacidade `apresentacao-dos-modulos` · visão do RF: [README](README.md) · fila: [_por-componente/app-ios.md](../../_por-componente/app-ios.md)

> Como pessoa que acabou de instalar o app, quero conhecer cada módulo num fluxo curto e animado, para saber o que o app faz antes de começar.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r01 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | ApresentacaoModulos |
| Componentes do design system em `3-aprovado` | ✅ | 5 componentes |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ONB-P-01 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `MFPFeatureApresentacao-dos-modulos` em `codigo/apps/app-ios/Packages/Features/Apresentacao-dos-modulos/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `Sources/MFPFeatureApresentacao-dos-modulos/{Domain,Application,Adapters/Outbound,Adapters/Inbound,DI}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-ios](../../../../03-arquitetura/02-por-componente/app-ios/README.md) · ficha [04-componentes/app-ios](../../../../04-componentes/app-ios/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: —.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [ApresentacaoModulos](../../../../05-design/telas/3-aprovado/onboarding/ApresentacaoModulos/README.md) | `boasVindas`, `familia`, `alimentacao`, `saude`, `tarefas`, `assistente`, `continuar`, `novidade`, `novidades`, `acumuladas`, `moduloNovo`, `movimentoReduzido`, `letraGrande`, `celularPequeno` | compact, medium, expanded, large | [ApresentacaoModulos.dc.html](../../../../05-design/telas/3-aprovado/onboarding/ApresentacaoModulos/ApresentacaoModulos.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| ApresentacaoModulos | compact | sem navegação | 1 | — | — | o próprio |
| ApresentacaoModulos | medium | sem navegação | 1 | — | — | o próprio |
| ApresentacaoModulos | expanded | sem navegação | 1 | — | — | o próprio |
| ApresentacaoModulos | large | sem navegação | 1 | — | — | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Badge | [Badge/app-ios.md](../../../00-design-system/Badge/app-ios.md) | 3-aprovado |
| Button | [Button/app-ios.md](../../../00-design-system/Button/app-ios.md) | 3-aprovado |
| IconButton | [IconButton/app-ios.md](../../../00-design-system/IconButton/app-ios.md) | 3-aprovado |
| ModuleScene | [ModuleScene/app-ios.md](../../../00-design-system/ModuleScene/app-ios.md) | 3-aprovado |
| ProgressBar | [ProgressBar/app-ios.md](../../../00-design-system/ProgressBar/app-ios.md) | 3-aprovado |

**Mapa da tela para SwiftUI** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; pt = px do protótipo):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| ApresentacaoModulos | `mfp-badge` | `success` | `MfpBadge` | ✓ |
| ApresentacaoModulos | `mfp-button` | `block`, `lg`, `primary`, `text` | `MfpButton` | ✓ |
| ApresentacaoModulos | `mfp-icon-button` | — | `MfpIconButton` | ✓ |
| ApresentacaoModulos | `mfp-module-scene` | `still` | `MfpModuleScene` | falta |
| ApresentacaoModulos | `mfp-progress` | — | `MfpProgressBar` | ✓ |
| ApresentacaoModulos | `mfp-progress-label` | — | `MfpProgressLabel` | falta |

Variante no código: parâmetro do inicializador (enum `Variant`/`Size` na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- ApresentacaoModulos: `.onb`: min-height 0
- ApresentacaoModulos: `.onb__bar`: min-height 64px · padding 12px 12px 4px
- ApresentacaoModulos: `.onb__main`: min-height 0 · gap 20px · padding 8px 24px 16px
- ApresentacaoModulos: `.onb__art`: min-height 96px · padding 16px · border-radius 28px
- ApresentacaoModulos: `.onb__art svg`: width 100% · height 100% · min-height 0 · max-width 420px
- ApresentacaoModulos: `.onb__text`: gap 12px
- ApresentacaoModulos: `.onb__kicker`: gap 8px · min-height 22px · font 700 14px/1.3 "DM Sans" · margin 0
- ApresentacaoModulos: `.onb__news`: margin 0 · padding 0 · gap 16px
- ApresentacaoModulos: `.onb__news li`: gap 4px
- ApresentacaoModulos: `.onb__foot`: gap 16px · padding 12px 24px 28px
- ApresentacaoModulos: `.onb--large-text .mfp-text-display`: font-size 60px
- ApresentacaoModulos: `.onb--large-text .mfp-text-body`: font-size 30px
- ApresentacaoModulos: `.onb--large-text .onb__kicker`: font-size 26px
- ApresentacaoModulos: `.onb__main, .onb__foot` (min-width: 600px): width 100% · max-width 560px · margin-inline auto
- ApresentacaoModulos: `.onb__main` (min-width: 600px): gap 28px
- ApresentacaoModulos: `.onb__art` (min-width: 600px): padding 24px
- ApresentacaoModulos: `.onb__art` (min-width: 840px): height auto · margin 24px 0 24px 24px
- ApresentacaoModulos: `.onb__art svg` (min-width: 840px): max-width 520px
- ApresentacaoModulos: `.onb__text` (min-width: 840px): max-height 100% · padding 16px 48px · max-width 520px
- ApresentacaoModulos: `.onb__bar` (min-width: 840px): padding 24px 24px 0 36px
- ApresentacaoModulos: `.onb__foot` (min-width: 840px): max-width 520px · margin 0 · padding 12px 48px 48px

**Capturas esperadas** (swift-snapshot-testing (scripts/snapshots.sh) e Maestro (simulador de referência); arquivo `ios-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/09-onboarding/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `apresentacao-boas-vindas` | ApresentacaoModulos `boasVindas` | compact | — |
| `apresentacao-tarefas` | ApresentacaoModulos `tarefas` | compact | — |

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-001** (2026-12-11): No iOS, o app segue o protótipo e não os componentes do sistema: TopBar, TabBar e Dialog são do design system (o Dialog é apresentado como `fullScreenCover` com fundo transparente, não como `alert`)
- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-1373** (2026-12-24): **Rodada r01 do módulo 09 aprovada inteira:** 13 RFs com os casos de teste, 3 capacidades, o artefato `apresentacoes`, ADR-0091, as sugestões ONB-P-01 a ONB-P-09, a tela ApresentacaoModulos, o componente ModuleScene e o fluxo 01. Com a auditoria de requisitos passando, a implementação pode começar
- **DEC-1374** (2026-12-24): **Textos do onboarding que a rodada não tinha em en-US:** "Get to know the app" (Conheça o app), "Tour progress" (Progresso da apresentação), "What changed here" (O que mudou por aqui) e "New in {module}" também quando há várias novidades. O nome do módulo é o da navegação, então Alimentação é "Food" em en-US
- **DEC-1376** (2026-12-24): **No celular, a cena da apresentação ocupa menos espaço, para o texto inteiro aparecer sem rolar.** Pedido do responsável. Regra: 40% da área entre a barra do topo e o rodapé, até 240; se o texto não couber, a cena encolhe até 96, e só depois disso a área rola. A partir de 600 de largura, a altura de 380 continua e…

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ONB-MODULOS-001` | A apresentação abre por cima do **Início**, na primeira vez em que ele aparece em cada abertura do app, quando há pelo menos um módulo pendente. Nunca antes da entrada na conta, do aceite de convite ou da criação da família. (decidido em 2026-12-24, ONB-P-01) |
| `RN-ONB-MODULOS-003` | Só têm página os módulos **disponíveis** para a pessoa naquele canal, pela mesma lista que monta a navegação (`RN-APP-NAV-001`). Módulo não liberado não aparece nem como "em breve". (decidido em 2026-12-24, ONB-P-07) |
| `RN-ONB-MODULOS-004` | A ordem das páginas e os textos vêm do artefato [apresentacoes](../../../../_artefatos/apresentacoes/README.md): boas-vindas, Família, Alimentação, Saúde, Tarefas e calendário, Assistente. A ordem da navegação escolhida pelo membro não muda a da apresentação. As boas-vindas só aparecem quando o aparelho não tem registro nenhum, ou ao rever. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/09-onboarding/capacidades/apresentacao-dos-modulos/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-USAB-015](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md), [RNF-DESEMP-005](../../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0091](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0091-apresentacao-empacotada-e-registro-no-aparelho.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Primeira abertura depois de criar a família | cobre | Unitário, Screenshot, E2E | `codigo/apps/app-ios/Packages/Features/Apresentacao-dos-modulos/Tests/MFPFeatureApresentacao-dos-modulosTests/RfOnbModulos001Tests.swift` |
| C02 Quem entra por convite | cobre | Mockado, E2E | `codigo/apps/app-ios/Packages/Features/Apresentacao-dos-modulos/Tests/MFPFeatureApresentacao-dos-modulosTests/RfOnbModulos001Tests.swift` |
| C03 Antes de entrar na conta | cobre | Mockado, E2E | `codigo/apps/app-ios/Packages/Features/Apresentacao-dos-modulos/Tests/MFPFeatureApresentacao-dos-modulosTests/RfOnbModulos001Tests.swift` |
| C04 Só módulos disponíveis | cobre | Unitário | `codigo/apps/app-ios/Packages/Features/Apresentacao-dos-modulos/Tests/MFPFeatureApresentacao-dos-modulosTests/RfOnbModulos001Tests.swift` |
| C05 Sem conexão | cobre | Mockado | `codigo/apps/app-ios/Packages/Features/Apresentacao-dos-modulos/Tests/MFPFeatureApresentacao-dos-modulosTests/RfOnbModulos001Tests.swift` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ONB-MODULOS-001] <título do cenário>`, para `grep -r RF-ONB-MODULOS-001 codigo/` achar todos.

- **Níveis:** unidade (Swift Testing) em `Tests/`; UI no simulador (local, MCP do Xcode, evidência no PR). Onde roda: Local simulador iOS ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `scripts/verify.sh` e testes no simulador (em `codigo/apps/app-ios`, Mac) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ONB-MODULOS-001.md](../../../../06-qualidade/validacoes/09-onboarding/apresentacao-dos-modulos/RF-ONB-MODULOS-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ONB-MODULOS-001 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ios`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-ios.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ONB-MODULOS-001` | `1e2cb550dc1b48f9` |
| Cenário | `Antes de entrar na conta` | `446d379d0f98a4d6` |
| Cenário | `Primeira abertura depois de criar a família` | `353ae090ea72a632` |
| Cenário | `Quem entra por convite` | `20b7b2e0a121b68f` |
| Cenário | `Sem conexão` | `634eafa4eb15a437` |
| Cenário | `Só módulos disponíveis` | `893f2a810633e935` |
| RN | `RN-ONB-MODULOS-001` | `71b4a371de8a9772` |
| RN | `RN-ONB-MODULOS-003` | `4f8dd48886be1a66` |
| RN | `RN-ONB-MODULOS-004` | `334625b882b21ecf` |
| Tela | `onboarding/ApresentacaoModulos` | `cdb5e776290c6575` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ModuleScene` | `f871ffe24ff578ee` |
| Componente | `ProgressBar` | `0eee6fe36a1ffd6d` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | Tela `onboarding/ApresentacaoModulos` (9ed617d6→cdb5e776) |
