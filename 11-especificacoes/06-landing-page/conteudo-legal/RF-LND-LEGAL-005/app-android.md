---
id: ESP-RF-LND-LEGAL-005-app-android
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-LND-LEGAL-005
componente: app-android
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/historias-de-usuario, 10-revisoes-de-requisitos/06-landing-page]
afeta: [app-android]
base: eb276ea2ba577b7f
atualizado: 2026-12-16
---

# RF-LND-LEGAL-005 · app-android — Endereços legais estáveis para apps e lojas

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-LND-LEGAL-005](../../../../01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/historias-de-usuario/README.md#rf-lnd-legal-005--endereços-legais-estáveis-para-apps-e-lojas) · capacidade `conteudo-legal` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como equipe do produto, quero endereços fixos para privacidade, termos e exclusão de conta, para informá-los nas fichas das lojas e nos apps sem que quebrem a cada versão.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-08-r02 (2026-12-09) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | LandingExcluirConta, LandingPrivacidade |
| Componentes do design system em `3-aprovado` | ✅ | 9 componentes |
| Fluxos em `3-aprovado` | ✅ | 02-cookies-e-idioma |

**Pronta.**

## 2. Onde implementar

- **Módulo:** `:feature:conteudo-legal` em `codigo/apps/app-android/feature/conteudo-legal/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/main/kotlin/com/myfamilypal/feature/conteudo-legal/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-android](../../../../03-arquitetura/02-por-componente/app-android/README.md) · ficha [04-componentes/app-android](../../../../04-componentes/app-android/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: —.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [LandingExcluirConta](../../../../05-design/telas/3-aprovado/landing-page/LandingExcluirConta/README.md) | `padrao`, `consentimento`, `en-US` | compact, medium, expanded, large | [LandingExcluirConta.dc.html](../../../../05-design/telas/3-aprovado/landing-page/LandingExcluirConta/LandingExcluirConta.dc.html) | 3-aprovado |
| [LandingPrivacidade](../../../../05-design/telas/3-aprovado/landing-page/LandingPrivacidade/README.md) | `privacidade`, `termos`, `consentimento`, `en-US` | compact, medium, expanded, large | [LandingPrivacidade.dc.html](../../../../05-design/telas/3-aprovado/landing-page/LandingPrivacidade/LandingPrivacidade.dc.html) | 3-aprovado |

**Estrutura por tamanho** (medida no protótipo aprovado, no estado mais comum de cada tamanho; "Protótipo que vale" vem do `design_por_tamanho` do roteiro de captura. Abra o protótipo com `?size=` para ver o desenho):

| Tela | Tamanho | Navegação | Painéis | Grade de cartões | ActionDock | Protótipo que vale |
|---|---|---|---|---|---|---|
| LandingExcluirConta | compact | sem navegação | 1 | 2 colunas | botão de largura total | o próprio |
| LandingExcluirConta | medium | sem navegação | 1 | 3 colunas | botão alinhado ao fim | o próprio |
| LandingExcluirConta | expanded | sem navegação | 1 | 3 colunas | botão alinhado ao fim | o próprio |
| LandingExcluirConta | large | sem navegação | 1 | 3 colunas | botão alinhado ao fim | o próprio |
| LandingPrivacidade | compact | sem navegação | 1 | 2 colunas | — | o próprio |
| LandingPrivacidade | medium | sem navegação | 1 | 3 colunas | — | o próprio |
| LandingPrivacidade | expanded | sem navegação | 1 | 3 colunas | — | o próprio |
| LandingPrivacidade | large | sem navegação | 2 (lado a lado) | 3 colunas | — | o próprio |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Accordion | [Accordion/app-android.md](../../../00-design-system/Accordion/app-android.md) | 3-aprovado |
| ActionDock | [ActionDock/app-android.md](../../../00-design-system/ActionDock/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Card | [Card/app-android.md](../../../00-design-system/Card/app-android.md) | 3-aprovado |
| Checkbox | [Checkbox/app-android.md](../../../00-design-system/Checkbox/app-android.md) | 3-aprovado |
| ConsentBanner | [ConsentBanner/app-android.md](../../../00-design-system/ConsentBanner/app-android.md) | 3-aprovado |
| SiteFooter | [SiteFooter/app-android.md](../../../00-design-system/SiteFooter/app-android.md) | 3-aprovado |
| SiteHeader | [SiteHeader/app-android.md](../../../00-design-system/SiteHeader/app-android.md) | 3-aprovado |

**Mapa da tela para Jetpack Compose** (gerado do protótipo aprovado; medidas dos componentes na spec de cada um em `00-design-system`; dp = px do protótipo; texto em sp):

| Tela | Bloco do protótipo | Variantes usadas | No código | Existe |
|---|---|---|---|---|
| LandingExcluirConta | `mfp-action-dock` | — | `MfpActionDock` | ✓ |
| LandingExcluirConta | `mfp-banner` | `info`, `warning` | `MfpBanner` | ✓ |
| LandingExcluirConta | `mfp-brand-logo` | — | `MfpBrandLogo` | ✓ |
| LandingExcluirConta | `mfp-button` | `lg`, `outline`, `primary`, `secondary`, `sm`, `text` | `MfpButton` | ✓ |
| LandingExcluirConta | `mfp-card` | — | `MfpCard` | ✓ |
| LandingExcluirConta | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| LandingExcluirConta | `mfp-icon-button` | — | `MfpIconButton` | ✓ |
| LandingExcluirConta | `mfp-link` | — | `MfpLink` | falta |
| LandingExcluirConta | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| LandingExcluirConta | `mfp-site-footer` | — | `MfpSiteFooter` | falta |
| LandingExcluirConta | `mfp-site-header` | — | `MfpSiteHeader` | falta |
| LandingPrivacidade | `mfp-accordion` | — | `MfpAccordion` | ✓ |
| LandingPrivacidade | `mfp-banner` | `info`, `warning` | `MfpBanner` | ✓ |
| LandingPrivacidade | `mfp-brand-logo` | — | `MfpBrandLogo` | ✓ |
| LandingPrivacidade | `mfp-button` | `outline`, `secondary`, `sm`, `text` | `MfpButton` | ✓ |
| LandingPrivacidade | `mfp-checkbox` | — | `MfpCheckbox` | ✓ |
| LandingPrivacidade | `mfp-icon-button` | — | `MfpIconButton` | ✓ |
| LandingPrivacidade | `mfp-link` | — | `MfpLink` | falta |
| LandingPrivacidade | `mfp-segmented` | — | `MfpSegmented` | ✓ |
| LandingPrivacidade | `mfp-site-footer` | — | `MfpSiteFooter` | falta |
| LandingPrivacidade | `mfp-site-header` | — | `MfpSiteHeader` | falta |

Variante no código: parâmetro `variant`/`size` do composable (enum na ficha do componente). Bloco que "falta" é implementado (ou estendido) no design system da plataforma antes da tela.

**Medidas próprias das telas** (o `<style>` do protótipo, além do design system):

- LandingExcluirConta: `.lp-page`: min-height 100vh
- LandingExcluirConta: `.lp-wrap`: max-width calc(1040px + 2 * 24px) · margin-inline auto · padding-inline 16px
- LandingExcluirConta: `.lp-section`: padding-block 48px
- LandingExcluirConta: `.lp-h1`: margin 0 · font 600 clamp(40px, 9vw, 76px)/1.02 "Fraunces", Georgia, "Times New Roman", serif
- LandingExcluirConta: `.lp-h1--page`: font-size clamp(36px, 7vw, 56px) · line-height 1.06
- LandingExcluirConta: `.lp-h2`: margin 0 · font 600 clamp(30px, 5.4vw, 46px)/1.08 "Fraunces", Georgia, "Times New Roman", serif
- LandingExcluirConta: `.lp-h3`: margin 0 · font 600 20px/1.25 "Fraunces", Georgia, "Times New Roman", serif
- LandingExcluirConta: `.lp-lead`: margin 0 · max-width 34em · font 400 18px/1.55 "DM Sans"
- LandingExcluirConta: `.lp-body`: margin 0 · max-width 60ch · font 400 16px/1.6 "DM Sans"
- LandingExcluirConta: `.lp-wrap` (min-width: 600px): padding-inline 24px
- LandingExcluirConta: `.lp-section` (min-width: 840px): padding-block calc(64px + 32px)
- LandingExcluirConta: `.lp-lead` (min-width: 840px): font-size 20px
- LandingExcluirConta: `.lp-consent`: max-height calc(100vh - 24px) · border-radius 16px
- LandingExcluirConta: `.lp-consent__prefs`: gap 8px · margin-top 12px
- LandingExcluirConta: `.lp-consent` (min-width: 600px): width min(560px, calc(100% - 48px))
- LandingExcluirConta: `.lp-root .proto-dock--floating`: width min(340px, calc(100% - 32px))
- LandingExcluirConta: `.lp-del`: gap 40px · padding-block 40px 64px
- LandingExcluirConta: `.lp-del__head`: gap 16px · max-width 68ch
- LandingExcluirConta: `.lp-del__block`: gap 16px · max-width 68ch
- LandingExcluirConta: `.lp-del__block h2`: margin 0 · font 600 26px/1.2 "Fraunces", Georgia, "Times New Roman", serif
- LandingExcluirConta: `.lp-steps-v`: margin 0 · padding 0 · gap 16px
- LandingExcluirConta: `.lp-steps-v li`: gap 12px · font 400 17px/1.6 "DM Sans"
- LandingExcluirConta: `.lp-steps-v li::before`: width 40px · height 40px · border-radius 999px · font 600 20px/1 "Fraunces", Georgia, "Times New Roman", serif
- LandingExcluirConta: `.lp-del__two`: gap 16px
- LandingExcluirConta: `.lp-del__two .mfp-card ul`: margin 8px 0 0 · padding-left 1.2em · font 400 15px/1.55 "DM Sans"
- LandingExcluirConta: `.lp-del__two .mfp-card li + li`: margin-top 6px
- LandingExcluirConta: `.lp-del` (min-width: 840px): column-gap 64px · padding-block 64px
- LandingExcluirConta: `.lp-del__two` (min-width: 840px): max-width none
- LandingExcluirConta: `.lp-action-dock`: width 100% · max-width calc(1040px + 2 * 24px) · margin-inline auto
- LandingExcluirConta: `.lp-action-dock` (min-width: 600px): padding-inline 24px
- LandingPrivacidade: `.lp-page`: min-height 100vh
- LandingPrivacidade: `.lp-wrap`: max-width calc(1040px + 2 * 24px) · margin-inline auto · padding-inline 16px
- LandingPrivacidade: `.lp-section`: padding-block 48px
- LandingPrivacidade: `.lp-h1`: margin 0 · font 600 clamp(40px, 9vw, 76px)/1.02 "Fraunces", Georgia, "Times New Roman", serif
- LandingPrivacidade: `.lp-h1--page`: font-size clamp(36px, 7vw, 56px) · line-height 1.06
- LandingPrivacidade: `.lp-h2`: margin 0 · font 600 clamp(30px, 5.4vw, 46px)/1.08 "Fraunces", Georgia, "Times New Roman", serif
- LandingPrivacidade: `.lp-h3`: margin 0 · font 600 20px/1.25 "Fraunces", Georgia, "Times New Roman", serif
- LandingPrivacidade: `.lp-lead`: margin 0 · max-width 34em · font 400 18px/1.55 "DM Sans"
- LandingPrivacidade: `.lp-body`: margin 0 · max-width 60ch · font 400 16px/1.6 "DM Sans"
- LandingPrivacidade: `.lp-wrap` (min-width: 600px): padding-inline 24px
- LandingPrivacidade: `.lp-section` (min-width: 840px): padding-block calc(64px + 32px)
- LandingPrivacidade: `.lp-lead` (min-width: 840px): font-size 20px
- LandingPrivacidade: `.lp-consent`: max-height calc(100vh - 24px) · border-radius 16px
- LandingPrivacidade: `.lp-consent__prefs`: gap 8px · margin-top 12px
- LandingPrivacidade: `.lp-consent` (min-width: 600px): width min(560px, calc(100% - 48px))
- LandingPrivacidade: `.lp-root .proto-dock--floating`: width min(340px, calc(100% - 32px))
- LandingPrivacidade: `.lp-doc`: gap 32px · padding-block 40px 64px
- LandingPrivacidade: `.lp-doc__head`: gap 16px · max-width 68ch
- LandingPrivacidade: `.lp-doc__meta`: margin 0 · font 500 14px/1.5 "DM Sans"
- LandingPrivacidade: `.lp-toc__title`: margin 0 0 8px · font 700 14px/1.3 "DM Sans"
- LandingPrivacidade: `.lp-toc ol`: margin 0 · padding 0 0 0 1.4em · font 400 15px/1.4 "DM Sans"
- LandingPrivacidade: `.lp-toc li`: padding-left 4px
- LandingPrivacidade: `.lp-toc a`: min-height 44px
- LandingPrivacidade: `.lp-prose`: max-width 68ch · font 400 17px/1.7 "DM Sans"
- LandingPrivacidade: `.lp-prose section + section`: margin-top 40px
- LandingPrivacidade: `.lp-prose h2`: margin 0 0 12px · font 600 26px/1.2 "Fraunces", Georgia, "Times New Roman", serif
- LandingPrivacidade: `.lp-prose p`: margin 0
- LandingPrivacidade: `.lp-prose p + p, .lp-prose ul + p, .lp-prose p + ul`: margin-top 16px
- LandingPrivacidade: `.lp-prose ul`: margin 0 · padding-left 1.3em
- LandingPrivacidade: `.lp-prose li + li`: margin-top 8px
- LandingPrivacidade: `.lp-doc__aside .mfp-accordion__summary`: font-size 16px
- LandingPrivacidade: `.lp-doc` (min-width: 1040px): column-gap 64px · padding-block 64px

**Fluxos:** [02-cookies-e-idioma](../../../../05-design/fluxos/3-aprovado/landing-page/02-cookies-e-idioma/README.md).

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
- **DEC-633** (2026-12-17): **Abertura do app Android no tema escuro: fundo escuro com o ícone num disco creme**

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-LND-LEGAL-006` | Os endereços `/privacy/`, `/terms/` e `/delete-account/` (e os equivalentes em pt-BR sob `/pt-br/`, com os mesmos slugs, LND-P-02) são estáveis. Se precisarem mudar, o endereço antigo redireciona de forma permanente. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-PRIV-011](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-LANDING-COMPAT-001](../../../../02-requisitos-nao-funcionais/02-por-componente/landing-page/README.md), [RNF-I18N-010](../../../../02-requisitos-nao-funcionais/01-sistema/internacionalizacao/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0003](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0003-dominio-e-roteamento-por-path.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Endereços publicados | provável N/A | Unitário | `codigo/apps/app-android/feature/conteudo-legal/src/test/kotlin/com/myfamilypal/feature/conteudo-legal/RfLndLegal005Test.kt` |
| C02 Endereço mudou | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/conteudo-legal/src/test/kotlin/com/myfamilypal/feature/conteudo-legal/RfLndLegal005Test.kt` |
| C03 Indexação | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/app-android/feature/conteudo-legal/src/test/kotlin/com/myfamilypal/feature/conteudo-legal/RfLndLegal005Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-LND-LEGAL-005] <título do cenário>`, para `grep -r RF-LND-LEGAL-005 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-LND-LEGAL-005.md](../../../../06-qualidade/validacoes/06-landing-page/conteudo-legal/RF-LND-LEGAL-005.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-LND-LEGAL-005 --componentes and,ios,web,land`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 06-landing-page --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-LND-LEGAL-005` | `7d024158082fdde8` |
| Cenário | `Endereço mudou` | `99a9734ae681bd52` |
| Cenário | `Endereços publicados` | `57706086966c2f02` |
| Cenário | `Indexação` | `1bbd087126e73380` |
| RN | `RN-LND-LEGAL-006` | `7a338e9d89ed2470` |
| Tela | `landing-page/LandingExcluirConta` | `cae3d5e20c8bc6d8` |
| Tela | `landing-page/LandingPrivacidade` | `ed69b8c32fcab4e1` |
| Componente | `Accordion` | `ceea928c8d42482f` |
| Componente | `ActionDock` | `d67f7589857e9fd0` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `b02205848c0fef54` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `ConsentBanner` | `96b2177a2d454a24` |
| Componente | `SiteFooter` | `71263947a27618fc` |
| Componente | `SiteHeader` | `562c1669c8022c4b` |
| Fluxo | `landing-page/02-cookies-e-idioma` | `297cd5582911f113` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do RF aprovado |
| 2026-12-09 | status a fazer → implementada |  |
| 2026-12-10 | base alterada; status implementada → a atualizar | Tela `landing-page/LandingExcluirConta` (df3d19e2→617fa155); Tela `landing-page/LandingPrivacidade` (4b8f05e9→79274577) |
| 2026-12-10 | status a atualizar → implementada |  |
| 2026-12-11 | base alterada; status implementada → a atualizar | Tela `landing-page/LandingExcluirConta` (617fa155→cae3d5e2); Tela `landing-page/LandingPrivacidade` (79274577→ed69b8c3) |
| 2026-12-13 | base alterada | Componente `Accordion` (630532d0→ceea928c) |
| 2026-12-16 | base alterada | Componente `ActionDock` (8b6041c4→d67f7589) |
