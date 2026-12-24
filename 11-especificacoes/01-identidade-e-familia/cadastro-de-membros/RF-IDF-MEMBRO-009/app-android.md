---
id: ESP-RF-IDF-MEMBRO-009-app-android
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-MEMBRO-009
componente: app-android
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [app-android]
base: 5bae3c12c501cf15
atualizado: 2026-12-23
---

# RF-IDF-MEMBRO-009 · app-android — Editar nome de exibição

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-MEMBRO-009](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario/README.md#rf-idf-membro-009--editar-nome-de-exibição) · capacidade `cadastro-de-membros` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como membro, quero ajustar o nome com que apareço na família, para corrigir o nome digitado no convite. Como responsável, quero editar o nome do dependente.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-08-r02 (2026-12-08) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | Dependente, MembroPendente, PerfilAdulto |
| Componentes do design system em `3-aprovado` | ✅ | 13 componentes |
| Fluxos em `3-aprovado` | ✅ | 04-perfil-sair-e-excluir-conta |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:account` em `codigo/apps/app-android/feature/account/` (já existe na fundação).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/account/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-UpdateMemberProfile` | envia (`POST`, com `Idempotency-Key` por tentativa) | [UpdateMemberProfile.v1.json](../../../../codigo/contratos/family/commands/UpdateMemberProfile.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `:core:contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [Dependente](../../../../05-design/telas/3-aprovado/identidade-e-familia/Dependente/README.md) | `criado`, `semConta`, `vinculoPendente`, `vinculada`, `confirmarCancelarVinculo`, `confirmarDesvincular`, `confirmarConverter`, `confirmarRemover`, `editarNome` | compact, medium, expanded, large | [Dependente.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/Dependente/Dependente.dc.html) | 3-aprovado |
| [MembroPendente](../../../../05-design/telas/3-aprovado/identidade-e-familia/MembroPendente/README.md) | `valido`, `expirado`, `cancelar`, `corrigirNome` | compact, medium, expanded, large | [MembroPendente.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/MembroPendente/MembroPendente.dc.html) | 3-aprovado |
| [PerfilAdulto](../../../../05-design/telas/3-aprovado/identidade-e-familia/PerfilAdulto/README.md) | `adminVeMembro`, `adminVeAdmin`, `membroVeOutro`, `proprioAdmin`, `proprioUltimoAdmin`, `proprioUnicoAdulto`, `proprioMembro`, `semFamilia`, `proprioComSenha`, `confirmarPromover`, `confirmarRebaixar`, `confirmarRemover`, `confirmarSair`, `sairBloqueado`, `confirmarSairUnico`, `confirmarSairConta`, `confirmarSairContaUltimoAdmin`, `confirmarExcluirConta`, `confirmarExcluirContaUnico`, `confirmarExcluirContaUltimoAdmin`, `proprioUltimoAdmin`, `editarNome` | compact, medium, expanded, large | [PerfilAdulto.dc.html](../../../../05-design/telas/3-aprovado/identidade-e-familia/PerfilAdulto/PerfilAdulto.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| Dependente | compact | sem navegação | 1 | — | — | o próprio |
| Dependente | medium | NavigationRail | 1 | — | — | o próprio |
| Dependente | expanded | NavigationRail | 2 (lado a lado) | — | botão alinhado ao fim | FamiliaAdaptativa |
| Dependente | large | NavigationRail | 2 (lado a lado) | — | botão alinhado ao fim | FamiliaAdaptativa |
| MembroPendente | compact | sem navegação | 1 | — | botão de largura total | o próprio |
| MembroPendente | medium | NavigationRail | 1 | — | botão alinhado ao fim | o próprio |
| MembroPendente | expanded | NavigationRail | 2 (lado a lado) | — | botão alinhado ao fim | FamiliaAdaptativa |
| MembroPendente | large | NavigationRail | 2 (lado a lado) | — | botão alinhado ao fim | FamiliaAdaptativa |
| PerfilAdulto | compact | sem navegação | 1 | — | — | o próprio |
| PerfilAdulto | medium | NavigationRail | 1 | — | — | o próprio |
| PerfilAdulto | expanded | NavigationRail | 2 (lado a lado) | — | botão alinhado ao fim | FamiliaAdaptativa |
| PerfilAdulto | large | NavigationRail | 2 (lado a lado) | — | botão alinhado ao fim | FamiliaAdaptativa |

- PerfilAdulto: a medição é anterior ao protótipo atual (rode `auditoria_dev.py consistencia <modulo>` e gere a spec de novo).

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/app-android.md](../../../00-design-system/ActionDock/app-android.md) | 3-aprovado |
| Avatar | [Avatar/app-android.md](../../../00-design-system/Avatar/app-android.md) | 3-aprovado |
| Badge | [Badge/app-android.md](../../../00-design-system/Badge/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Card | [Card/app-android.md](../../../00-design-system/Card/app-android.md) | 3-aprovado |
| Field | [Field/app-android.md](../../../00-design-system/Field/app-android.md) | 3-aprovado |
| IconButton | [IconButton/app-android.md](../../../00-design-system/IconButton/app-android.md) | 3-aprovado |
| ListItem | [ListItem/app-android.md](../../../00-design-system/ListItem/app-android.md) | 3-aprovado |
| NavigationRail | [NavigationRail/app-android.md](../../../00-design-system/NavigationRail/app-android.md) | 3-aprovado |
| Sheet | [Sheet/app-android.md](../../../00-design-system/Sheet/app-android.md) | 3-aprovado |
| Snackbar | [Snackbar/app-android.md](../../../00-design-system/Snackbar/app-android.md) | 3-aprovado |
| TopBar | [TopBar/app-android.md](../../../00-design-system/TopBar/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| Dependente | `mfp-avatar` | `lg`, `tone-4` | `MfpAvatar` | ✓ |
| Dependente | `mfp-badge` | `info`, `success`, `warning` | `MfpBadge` | ✓ |
| Dependente | `mfp-button` | `block`, `danger`, `outline`, `primary`, `secondary`, `text` | `MfpButton` | ✓ |
| Dependente | `mfp-card` | — | `MfpCard` | ✓ |
| Dependente | `mfp-dialog` | — | `MfpDialog` | ✓ |
| Dependente | `mfp-field` | — | `MfpField` | ✓ |
| Dependente | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| Dependente | `mfp-list-item` | `compact` | `MfpListItem` | ✓ |
| Dependente | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| Dependente | `mfp-snackbar` | — | `MfpSnackbar` | ✓ |
| Dependente | `mfp-top-bar` | — | `MfpTopBar` | ✓ |
| MembroPendente | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| MembroPendente | `mfp-avatar` | `lg`, `tone-` | `MfpAvatar` | ✓ |
| MembroPendente | `mfp-badge` | `warning` | `MfpBadge` | ✓ |
| MembroPendente | `mfp-banner` | `warning` | `MfpBanner` | ✓ |
| MembroPendente | `mfp-button` | `block`, `danger`, `lg`, `outline`, `primary`, `text` | `MfpButton` | ✓ |
| MembroPendente | `mfp-card` | — | `MfpCard` | ✓ |
| MembroPendente | `mfp-dialog` | — | `MfpDialog` | ✓ |
| MembroPendente | `mfp-field` | — | `MfpField` | ✓ |
| MembroPendente | `mfp-icon-button` | `outline` | `MfpIconButton` | ✓ |
| MembroPendente | `mfp-nav-rail` | `expanded` | `MfpNavigationSuite` | ✓ |
| MembroPendente | `mfp-top-bar` | — | `MfpTopBar` | ✓ |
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

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Capturas esperadas** (Roborazzi (compact, sem barras) e Maestro (aparelho de referência); arquivo `and-<id>-<tamanho>[-escuro].png`; roteiro em `06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia/roteiro-de-captura.json`):

| Captura | Tela e estado | Tamanhos | Observação |
|---|---|---|---|
| `membro-adulto` | PerfilAdulto `adminVeMembro` | compact | em expanded segue FamiliaAdaptativa, large segue FamiliaAdaptativa |
| `pendente-corrigir-nome` | MembroPendente `corrigirNome` | compact | — |
| `dependente` | Dependente `semConta` | compact | em expanded segue FamiliaAdaptativa, large segue FamiliaAdaptativa |

**Fluxos:** [04-perfil-sair-e-excluir-conta](../../../../05-design/fluxos/3-aprovado/identidade-e-familia/04-perfil-sair-e-excluir-conta/README.md).

**Decisões do responsável que valem aqui** ([registro de decisões](../../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md); leia a linha inteira antes de implementar):

- **DEC-002** (2026-12-11): Família e perfis de membro em `expanded` e `large` (tablet e web) seguem o **FamiliaAdaptativa** (lista à esquerda, perfil à direita, gaveta da navegação no `large`), e a auditoria compara esses tamanhos com ele. As telas avulsas (PerfilAdulto, MembroPendente, Dependente) valem para `compact` e `medium`
- **DEC-006** (2026-12-11): (a) A captura da folha nativa de compartilhar é só evidência (`so_evidencia`), sem nota; (b) na lista-detalhe, o app segue o FamiliaAdaptativa e usa "Sem conta", que é o texto do catálogo; (c) as margens de 36/32 pt das telas de entrada contam a partir da borda da tela, sem somar a área segura; (d) o PerfilAdulto ga… _(vigente; (c) substituída por DEC-014)_
- **DEC-012** (2026-12-11): Entre adultos da família, as informações (inclusive medidas) são sempre visíveis e editáveis: o texto de privacidade do FamiliaAdaptativa segue o PerfilAdulto e o catálogo
- **DEC-013** (2026-12-11): O avatar de um membro tem a mesma cor em todas as telas, derivada do id (regra da web); a Ana do MembroPendente fica no tom 2, como na lista da Família
- **DEC-014** (2026-12-11): As margens de 36/32 pt das telas de entrada contam a partir da área segura (abaixo da barra de status); no Maestro, compara-se só a área do app, sem as barras
- **DEC-015** (2026-12-11): Nos protótipos: a seta de "Personalizar navegação" fica na mesma linha (PerfilAdulto e FamiliaAdaptativa), o PerfilAdulto ganha o estado `confirmarSairContaUltimoAdmin` e os e-mails de exemplo usam `example.test`, como no seed dos apps
- **DEC-016** (2026-12-11): No diálogo de excluir conta que apaga a família, quem perde o acesso e o que é excluído aparecem só pelo nome, sem o papel ("Perdem o acesso: Marina."; "São excluídos: Lia, os convites…"), como já fazem o app e o catálogo
- **DEC-018** (2026-12-11): Exceção de aderência ao protótipo para 7 capturas do Android, que diferem por menos de 1 dp e não têm causa de layout. Roborazzi (nativo), com a métrica de fonte do Robolectric: `and-remover-membro-compact-nativo.png` (compact, claro) 76,4%, `and-remover-membro-compact-escuro-nativo.png` (compact, escuro) 79,3%; a f…
- **DEC-120** (2026-12-13): (DEC-096 a DEC-119 são de outras threads.) Fuso horário no `servico-saude` (B3 e B4 do code review do PR 68): toda chamada a `/api/health` leva o cabeçalho `X-Time-Zone` com o fuso IANA do aparelho; sem ele vale `America/Sao_Paulo`, fuso inválido dá 400 `invalid-time-zone`. O serviço calcula hoje, o dia da semana e…
- **DEC-121** (2026-12-13): Demais pontos do code review do PR 68 e perfil de saúde da r13: (1) o perfil de saúde (`RN-SAU-PROGRESSO-011`) mora no `servico-saude`, com a query `GetHealthProfile` e o command `UpdateHealthProfile`; `RecordBodyAssessment` troca `ageYears` por `birthDate` em `estimateInputs` e grava sexo e data no perfil (contrato…
- **DEC-236** (2026-12-13): A sessão que nasce do login por senha é renovada pela API do Cognito (`REFRESH_TOKEN_AUTH`), não por `/oauth2/token`, nos três clientes. O cliente guarda de onde veio a sessão junto dos tokens _(vigente até a revisão do ADR-0066 (escolha delegada; o responsável pode desfazer))_
- **DEC-333** (2026-12-14): **"Hoje" do diário e do cardápio é o dia do aparelho de quem chama (módulo 02, cardápio semanal).** Pedido do Guilherme na correção por capacidade: o `servico-alimentacao` deixa de decidir "data futura" (RN-ALI-DIARIO-005) e "semana passada" (RN-ALI-CARDAPIO-011) em UTC com um dia de folga. Como no `servico-saude` (…
- **DEC-351** (2026-12-14): **Telas do login por e-mail e senha aprovadas (r26 do 01).** Telas 15 LoginComSenha (tela 1 com o toggle ligado), 16 CriarConta (com aceite dos termos), 17 CodigoEmail, 18 EsqueciSenha e 19 TrocarSenha, e os estados `proprioComSenha` (PerfilAdulto) e `validoComSenha` (AceitarConvite). Depois do código, o app entra c…
- **DEC-415** (2026-12-14): **Texto do aviso quando a atualização falha com dados na tela.** O APP-P-10 decidiu que o aviso aparece quando "a última atualização falhou ou está sem conexão", sem texto para a falha. Com conexão, uma atualização que falha (servidor fora, 5xx, rede sem internet) mantém os dados e mostra "Não foi possível atualizar…
- **DEC-471** (2026-12-14): **iOS: família recém-criada que a leitura ainda não tem não devolve a "Criar sua família"; e a marca da conta nova é da sessão que aceitou os termos.** (1) Jornada 01 no iOS contra dev: `CreateFamily` aceito às 18:24:04,383 UTC e projetado às 18:24:05,58 a 05,61 (1,25 s); a aba Família, aberta nesse intervalo, leu o…
- **DEC-569** (2026-12-17): **Três respostas do responsável sobre testes e divergências da execução de treino.** (1) Três casos deixam de pedir captura e seguem com o teste mockado, porque não têm desenho próprio: registrar pela tecla de envio (RF-SAU-EXECUCAO-002 C04), fim do descanso em segundo plano (RF-SAU-EXECUCAO-004 C03) e movimento red…
- **DEC-633** (2026-12-17): **Abertura do app Android no tema escuro: fundo escuro com o ícone num disco creme**
- **DEC-637** (2026-12-17): **O ícone do app Android também muda com o tema,** com os recursos `-night` do sistema. Corrige a linha do Android na tabela do ADR-0080, que dizia que ele não fazia isso; o texto do ADR muda na próxima rodada de revisão. Visto no emulador (API 37), na lista de apps
- **DEC-619** (2026-12-17): **O serviço diz ao app de qual família a pessoa foi removida.** `GetMyContext` ganha o campo opcional `removedFromFamilyName`, com o nome que a família tinha na hora. Ele só vem para quem foi removido por outra pessoa e está sem família, e some quando ela cria ou entra em outra. Quem sai por conta própria não o rece…
- **DEC-720** (2026-12-18): (Faixa DEC-720 a DEC-729 da thread do aviso a quem é removido.) **A recusa do serviço por falta de permissão continua com o erro genérico nos três apps.** Quando uma ação volta com 403 (por exemplo, a pessoa deixou de ser administradora com a tela aberta), o app mostra o mesmo texto de erro de hoje; não há texto pró…
- **DEC-721** (2026-12-18): **A mensagem do convite traz o nome da família.** O texto `share.message` do catálogo passa a ser "{inviter} convidou você para a família {family} no My Family Pal. Toque para entrar: {link}" (en-US: "{inviter} invited you to join {family} on My Family Pal. Tap to join: {link}"), como pede o RF-IDF-CONVITE-002 C01.…
- **DEC-743** (2026-12-18): **Meta sugerida agora, num PR próprio (gatilho da DEC-070 cumprido).** O `servico-saude` já publica peso, objetivo e perfil de saúde, então o adiamento do item 2 da DEC-070 acaba: `RF-ALI-MACRO-010` e `-012` entram em PRs próprios, lendo peso e objetivo da Saúde, e a tela de ver a meta no web chega a 95% com a linha…
- **DEC-751** (2026-12-23): **Aviso (snackbar) do Android na posição dos protótipos nas janelas largas.** O aviso fica no centro da janela inteira, contando o trilho e a gaveta, como o `proto-snackbar` dos protótipos aprovados (`left: 16px; right: 16px`, centralizado), e não no centro do painel do conteúdo. A altura é a que cada protótipo pede…
- **DEC-761** (2026-12-18): **As telas do 01 aprovadas na r27 e na r28 valem nos protótipos de outros módulos que as repetem.** São três pontos. "Personalizar navegação" fica dentro de Preferências (protótipo `Preferencias`, IDF-P-25), e não no fim do próprio perfil. O perfil de outro adulto leva as ações destrutivas para a zona de perigo (`Pe…
- **DEC-943** (2026-12-22): **Dependente com conta não pode ser liberado para o MCP; só adultos.** O adulto liberado continua vendo os dados dos dependentes, como no app

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-MEMBRO-010` | Nome de exibição: 1 a 60 caracteres. Adulto ativo edita o próprio (e só ele; a abertura de edição entre adultos de `RN-IDF-MEMBRO-012` vale para os dados dos módulos, não para a identidade da conta); o responsável (qualquer adulto ativo) edita o do dependente; administrador corrige o nome de um pendente antes do aceite; ninguém edita o nome de outro adulto ativo. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-CQRS-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Adulto edita o próprio nome | provável N/A | E2E | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/RfIdfMembro009Test.kt` |
| C02 Administrador não edita nome de outro adulto ativo | cobre | Mockado | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/RfIdfMembro009Test.kt` |
| C03 Administrador corrige nome de pendente | cobre | Mockado, Screenshot, E2E | `codigo/apps/app-android/feature/account/src/test/kotlin/com/myfamilypal/feature/account/RfIdfMembro009Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-MEMBRO-009] <título do cenário>`, para `grep -r RF-IDF-MEMBRO-009 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-MEMBRO-009.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/cadastro-de-membros/RF-IDF-MEMBRO-009.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-MEMBRO-009 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-MEMBRO-009` | `e640c58162608085` |
| Cenário | `Administrador corrige nome de pendente` | `e55ca10fdaa89bf3` |
| Cenário | `Administrador não edita nome de outro adulto ativo` | `a404281ea7385559` |
| Cenário | `Adulto edita o próprio nome` | `9da94608740fb667` |
| RN | `RN-IDF-MEMBRO-010` | `130c7af510f1ad14` |
| Contrato | `codigo/contratos/family/commands/UpdateMemberProfile.v1.json` | `7a060f738496c00f` |
| Contrato | `codigo/contratos/family/events/MemberProfileUpdated.v1.json` | `22372e0e58dbbc79` |
| Tela | `identidade-e-familia/Dependente` | `b95613b41e591c9c` |
| Tela | `identidade-e-familia/MembroPendente` | `21453ae31220c328` |
| Tela | `identidade-e-familia/PerfilAdulto` | `b56b3a4305d54ac9` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Avatar` | `6401c9f0d21fa338` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `45548f5420e11dbb` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `IconButton` | `9f61e15a74322502` |
| Componente | `ListItem` | `e28783b7588ad6d2` |
| Componente | `NavigationRail` | `6018bfc482d1154d` |
| Componente | `Sheet` | `3bc0c698c67722db` |
| Componente | `Snackbar` | `4043294fb5739ed8` |
| Componente | `TopBar` | `b587f4f3dccd38b7` |
| Fluxo | `identidade-e-familia/04-perfil-sair-e-excluir-conta` | `44ea7df83fd70f6b` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do RF aprovado |
| 2026-12-09 | status a fazer → em implementação |  |
| 2026-12-09 | status em implementação → em implementação |  |
| 2026-12-10 | base alterada; status em implementação → a atualizar | Componente `Field` (d0756c9f→d52ff7b1); Tela `identidade-e-familia/Dependente` (2a7d5478→b95613b4); Tela `identidade-e-familia/MembroPendente` (84b2d0ce→450bcbb1); Tela `identidade-e-familia/PerfilAdulto` (a16274fc→121f43eb) |
| 2026-12-10 | status a atualizar → em implementação |  |
| 2026-12-11 | base alterada; status em implementação → a atualizar | Tela `identidade-e-familia/MembroPendente` (450bcbb1→21453ae3); Tela `identidade-e-familia/PerfilAdulto` (121f43eb→232bcbdb) |
| 2026-12-11 | status a atualizar → implementada |  |
| 2026-12-13 | base alterada; status implementada → a atualizar | Componente `NavigationRail` (1ef68b25→4feab192); Componente `Sheet` (893ee580→d93df143); RN `RN-IDF-MEMBRO-010` (88108822→130c7af5); Tela `identidade-e-familia/PerfilAdulto` (232bcbdb→2efc7bd7) |
| 2026-12-13 | status a atualizar → implementada |  |
| 2026-12-14 | base alterada; status implementada → a atualizar | Tela `identidade-e-familia/PerfilAdulto` (2efc7bd7→cef4b6dc) |
| 2026-12-16 | base alterada | Componente `ActionDock` (8b6041c4→d67f7589); Componente `Sheet` (d93df143→3bc0c698) |
| 2026-12-17 | base alterada | Componente `NavigationRail` (4feab192→6018bfc4) |
| 2026-12-17 | base alterada | Componente `Card` (b0220584→45548f54); Tela `identidade-e-familia/PerfilAdulto` (cef4b6dc→b56b3a43) |
| 2026-12-23 | base alterada | Componente `Snackbar` (40edabe7→4043294f) |
