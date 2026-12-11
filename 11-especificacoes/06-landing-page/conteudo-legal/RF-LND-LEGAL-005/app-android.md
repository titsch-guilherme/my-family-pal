---
id: ESP-RF-LND-LEGAL-005-app-android
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-LND-LEGAL-005
componente: app-android
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/historias-de-usuario, 10-revisoes-de-requisitos/06-landing-page]
afeta: [app-android]
base: da766c33d62d6c15
atualizado: 2026-12-10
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
| [LandingExcluirConta](../../../../05-design/telas/2-em-revisao/landing-page/LandingExcluirConta/README.md) | `padrao`, `consentimento` | compact, medium, expanded, large | [LandingExcluirConta.dc.html](../../../../05-design/telas/2-em-revisao/landing-page/LandingExcluirConta/LandingExcluirConta.dc.html) | 3-aprovado |
| [LandingPrivacidade](../../../../05-design/telas/2-em-revisao/landing-page/LandingPrivacidade/README.md) | `privacidade`, `termos`, `consentimento` | compact, medium, expanded, large | [LandingPrivacidade.dc.html](../../../../05-design/telas/2-em-revisao/landing-page/LandingPrivacidade/LandingPrivacidade.dc.html) | 3-aprovado |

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

**Fluxos:** [02-cookies-e-idioma](../../../../05-design/fluxos/3-aprovado/landing-page/02-cookies-e-idioma/README.md).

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

| Critério | Sugestão | Nível | Teste esperado |
|---|---|---|---|
| C01 Endereços publicados | provável N/A | unidade + UI | `codigo/apps/app-android/feature/conteudo-legal/src/test/kotlin/com/myfamilypal/feature/conteudo-legal/RfLndLegal005Test.kt` |
| C02 Endereço mudou | provável N/A | unidade + UI | `codigo/apps/app-android/feature/conteudo-legal/src/test/kotlin/com/myfamilypal/feature/conteudo-legal/RfLndLegal005Test.kt` |
| C03 Indexação | provável N/A | unidade + UI | `codigo/apps/app-android/feature/conteudo-legal/src/test/kotlin/com/myfamilypal/feature/conteudo-legal/RfLndLegal005Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-LND-LEGAL-005] <título do cenário>`, para `grep -r RF-LND-LEGAL-005 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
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
| Tela | `landing-page/LandingExcluirConta` | `617fa1551cdc48ab` |
| Tela | `landing-page/LandingPrivacidade` | `79274577d03c826b` |
| Componente | `Accordion` | `630532d0a271b2d3` |
| Componente | `ActionDock` | `8b6041c420c15255` |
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
