---
id: ESP-RF-LND-LEGAL-001-app-android
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-LND-LEGAL-001
componente: app-android
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/historias-de-usuario, 10-revisoes-de-requisitos/06-landing-page]
afeta: [app-android]
base: 61924745fed06914
atualizado: 2026-12-10
---

# RF-LND-LEGAL-001 · app-android — Política de privacidade pública

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-LND-LEGAL-001](../../../../01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/historias-de-usuario/README.md#rf-lnd-legal-001--política-de-privacidade-pública) · capacidade `conteudo-legal` · visão do RF: [README](README.md) · fila: [_por-componente/app-android.md](../../_por-componente/app-android.md)

> Como visitante ou usuário, quero ler a Política de privacidade numa página pública, para saber que dados o produto trata, por quê e quais são os meus direitos, antes e depois de entrar.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-08-r02 (2026-12-09) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | LandingPrivacidade |
| Componentes do design system em `3-aprovado` | ✅ | 7 componentes |
| Fluxos em `3-aprovado` | ✅ | 01-visitante-ate-o-app |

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
| [LandingPrivacidade](../../../../05-design/telas/2-em-revisao/landing-page/LandingPrivacidade/README.md) | `privacidade`, `termos`, `consentimento` | compact, medium, expanded, large | [LandingPrivacidade.dc.html](../../../../05-design/telas/2-em-revisao/landing-page/LandingPrivacidade/LandingPrivacidade.dc.html) | 3-aprovado |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Accordion | [Accordion/app-android.md](../../../00-design-system/Accordion/app-android.md) | 3-aprovado |
| Banner | [Banner/app-android.md](../../../00-design-system/Banner/app-android.md) | 3-aprovado |
| Button | [Button/app-android.md](../../../00-design-system/Button/app-android.md) | 3-aprovado |
| Checkbox | [Checkbox/app-android.md](../../../00-design-system/Checkbox/app-android.md) | 3-aprovado |
| ConsentBanner | [ConsentBanner/app-android.md](../../../00-design-system/ConsentBanner/app-android.md) | 3-aprovado |
| SiteFooter | [SiteFooter/app-android.md](../../../00-design-system/SiteFooter/app-android.md) | 3-aprovado |
| SiteHeader | [SiteHeader/app-android.md](../../../00-design-system/SiteHeader/app-android.md) | 3-aprovado |

**Fluxos:** [01-visitante-ate-o-app](../../../../05-design/fluxos/3-aprovado/landing-page/01-visitante-ate-o-app/README.md).

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-LND-LEGAL-001` | O conteúdo da Política de privacidade e dos Termos de uso é definido pelo responsável (PQ-179, PQ-205) e, quando possível, validado juridicamente (PQ-050, adiada). Este módulo define onde e como os textos aparecem, não o que dizem. |
| `RN-LND-LEGAL-002` | As páginas legais existem e se comportam igual em todos os ambientes (`prod` e `dev`), no endereço do próprio ambiente. Enquanto o texto não for aprovado pelo responsável, a página mostra a versão provisória identificada como tal; o lançamento em `prod` só acontece com a versão aprovada. `dev` não é indexado. |
| `RN-LND-LEGAL-003` | Os textos existem em en-US e pt-BR com a mesma versão. Qual idioma prevalece em caso de divergência é dito no próprio texto (PQ-179). |
| `RN-LND-LEGAL-007` | A Política de privacidade tem uma seção sobre dados de dependentes (crianças e adolescentes) com âncora estável `#dependents`, igual nos dois idiomas, alvo do link do aviso ao marcar "É dependente". |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-PRIV-011](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-015](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-LANDING-SEO-001](../../../../02-requisitos-nao-funcionais/02-por-componente/landing-page/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** —.

## 7. Critérios de aceite → testes

| Critério | Sugestão | Nível | Teste esperado |
|---|---|---|---|
| C01 Página pública | cobre | unidade + UI | `codigo/apps/app-android/feature/conteudo-legal/src/test/kotlin/com/myfamilypal/feature/conteudo-legal/RfLndLegal001Test.kt` |
| C02 Seção sobre dependentes | cobre | unidade + UI | `codigo/apps/app-android/feature/conteudo-legal/src/test/kotlin/com/myfamilypal/feature/conteudo-legal/RfLndLegal001Test.kt` |
| C03 Idiomas | cobre | unidade + UI | `codigo/apps/app-android/feature/conteudo-legal/src/test/kotlin/com/myfamilypal/feature/conteudo-legal/RfLndLegal001Test.kt` |
| C04 Mesmo comportamento em todos os ambientes | cobre | unidade + UI | `codigo/apps/app-android/feature/conteudo-legal/src/test/kotlin/com/myfamilypal/feature/conteudo-legal/RfLndLegal001Test.kt` |
| C05 Texto provisório identificado | cobre | unidade + UI | `codigo/apps/app-android/feature/conteudo-legal/src/test/kotlin/com/myfamilypal/feature/conteudo-legal/RfLndLegal001Test.kt` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-LND-LEGAL-001] <título do cenário>`, para `grep -r RF-LND-LEGAL-001 codigo/` achar todos.

- **Níveis:** unidade (casos de uso e ViewModel, JUnit) em `src/test`; UI com Compose Test em `src/androidTest` (instrumentado, local com evidência no PR). Onde roda: CI ci-app-android (unidade) · Local emulador (instrumentado) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Verificar antes do PR:** `./gradlew assembleDevDebug testDevDebugUnitTest verifyArchitecture` (em `codigo/apps/app-android`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-LND-LEGAL-001.md](../../../../06-qualidade/validacoes/06-landing-page/conteudo-legal/RF-LND-LEGAL-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-LND-LEGAL-001 --componentes and,ios,web,land`. Cada componente preenche as próprias linhas (`Componente` = `and`), acrescenta a execução e, no fim, `revalidar` e `indice 06-landing-page --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-android.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-LND-LEGAL-001` | `515c0febfbf1a1dd` |
| Cenário | `Idiomas` | `e50d95c600398e9f` |
| Cenário | `Mesmo comportamento em todos os ambientes` | `a46e1f99353ab011` |
| Cenário | `Página pública` | `6e066d3cd08b6307` |
| Cenário | `Seção sobre dependentes` | `0ea2e60db52755f9` |
| Cenário | `Texto provisório identificado` | `e5d0412e22352a90` |
| RN | `RN-LND-LEGAL-001` | `2461e043000e6d44` |
| RN | `RN-LND-LEGAL-002` | `02cfdaab2c3711b5` |
| RN | `RN-LND-LEGAL-003` | `2518ec70b2b3c721` |
| RN | `RN-LND-LEGAL-007` | `c9f0b351242ca079` |
| Tela | `landing-page/LandingPrivacidade` | `79274577d03c826b` |
| Componente | `Accordion` | `630532d0a271b2d3` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `ConsentBanner` | `96b2177a2d454a24` |
| Componente | `SiteFooter` | `71263947a27618fc` |
| Componente | `SiteHeader` | `562c1669c8022c4b` |
| Fluxo | `landing-page/01-visitante-ate-o-app` | `18bd8944295ad770` |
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
| 2026-12-10 | base alterada; status implementada → a atualizar | RF `RF-LND-LEGAL-001` (8c732723→515c0feb); Tela `landing-page/LandingPrivacidade` (4b8f05e9→79274577) |
| 2026-12-10 | status a atualizar → implementada |  |
