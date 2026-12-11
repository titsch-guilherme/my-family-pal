---
id: ESP-RF-LND-LEGAL-002-app-ios
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-LND-LEGAL-002
componente: app-ios
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/historias-de-usuario, 10-revisoes-de-requisitos/06-landing-page]
afeta: [app-ios]
base: 43b2dc8643beb1d7
atualizado: 2026-12-10
---

# RF-LND-LEGAL-002 · app-ios — Termos de uso públicos

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-LND-LEGAL-002](../../../../01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/historias-de-usuario/README.md#rf-lnd-legal-002--termos-de-uso-públicos) · capacidade `conteudo-legal` · visão do RF: [README](README.md) · fila: [_por-componente/app-ios.md](../../_por-componente/app-ios.md)

> Como visitante ou usuário, quero ler os Termos de uso numa página pública, para saber as regras de uso antes de aceitá-las no primeiro acesso.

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

- **Módulo:** `MFPFeatureConteudo-legal` em `codigo/apps/app-ios/Packages/Features/Conteudo-legal/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `Sources/MFPFeatureConteudo-legal/{Domain,Application,Adapters/Outbound,Adapters/Inbound,DI}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/app-ios](../../../../03-arquitetura/02-por-componente/app-ios/README.md) · ficha [04-componentes/app-ios](../../../../04-componentes/app-ios/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: —.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [LandingPrivacidade](../../../../05-design/telas/2-em-revisao/landing-page/LandingPrivacidade/README.md) | `privacidade`, `termos`, `consentimento` | compact, medium, expanded, large | [LandingPrivacidade.dc.html](../../../../05-design/telas/2-em-revisao/landing-page/LandingPrivacidade/LandingPrivacidade.dc.html) | 3-aprovado |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| Accordion | [Accordion/app-ios.md](../../../00-design-system/Accordion/app-ios.md) | 3-aprovado |
| Banner | [Banner/app-ios.md](../../../00-design-system/Banner/app-ios.md) | 3-aprovado |
| Button | [Button/app-ios.md](../../../00-design-system/Button/app-ios.md) | 3-aprovado |
| Checkbox | [Checkbox/app-ios.md](../../../00-design-system/Checkbox/app-ios.md) | 3-aprovado |
| ConsentBanner | [ConsentBanner/app-ios.md](../../../00-design-system/ConsentBanner/app-ios.md) | 3-aprovado |
| SiteFooter | [SiteFooter/app-ios.md](../../../00-design-system/SiteFooter/app-ios.md) | 3-aprovado |
| SiteHeader | [SiteHeader/app-ios.md](../../../00-design-system/SiteHeader/app-ios.md) | 3-aprovado |

**Fluxos:** [01-visitante-ate-o-app](../../../../05-design/fluxos/3-aprovado/landing-page/01-visitante-ate-o-app/README.md).

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-LND-LEGAL-001` | O conteúdo da Política de privacidade e dos Termos de uso é definido pelo responsável (PQ-179, PQ-205) e, quando possível, validado juridicamente (PQ-050, adiada). Este módulo define onde e como os textos aparecem, não o que dizem. |
| `RN-LND-LEGAL-002` | As páginas legais existem e se comportam igual em todos os ambientes (`prod` e `dev`), no endereço do próprio ambiente. Enquanto o texto não for aprovado pelo responsável, a página mostra a versão provisória identificada como tal; o lançamento em `prod` só acontece com a versão aprovada. `dev` não é indexado. |
| `RN-LND-LEGAL-003` | Os textos existem em en-US e pt-BR com a mesma versão. Qual idioma prevalece em caso de divergência é dito no próprio texto (PQ-179). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-PRIV-011](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** —.

## 7. Critérios de aceite → testes

| Critério | Sugestão | Nível | Teste esperado |
|---|---|---|---|
| C01 Página pública | cobre | unidade + UI | `codigo/apps/app-ios/Packages/Features/Conteudo-legal/Tests/MFPFeatureConteudo-legalTests/RfLndLegal002Tests.swift` |
| C02 Link do aceite no primeiro acesso | cobre | unidade + UI | `codigo/apps/app-ios/Packages/Features/Conteudo-legal/Tests/MFPFeatureConteudo-legalTests/RfLndLegal002Tests.swift` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-LND-LEGAL-002] <título do cenário>`, para `grep -r RF-LND-LEGAL-002 codigo/` achar todos.

- **Níveis:** unidade (Swift Testing) em `Tests/`; UI no simulador (local, MCP do Xcode, evidência no PR). Onde roda: Local simulador iOS ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Verificar antes do PR:** `scripts/verify.sh` e testes no simulador (em `codigo/apps/app-ios`, Mac) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-LND-LEGAL-002.md](../../../../06-qualidade/validacoes/06-landing-page/conteudo-legal/RF-LND-LEGAL-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-LND-LEGAL-002 --componentes and,ios,web,land`. Cada componente preenche as próprias linhas (`Componente` = `ios`), acrescenta a execução e, no fim, `revalidar` e `indice 06-landing-page --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/app-ios.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-LND-LEGAL-002` | `9bb65b1545043c11` |
| Cenário | `Link do aceite no primeiro acesso` | `43263ff79cb0533e` |
| Cenário | `Página pública` | `9d99aff137e10efd` |
| RN | `RN-LND-LEGAL-001` | `2461e043000e6d44` |
| RN | `RN-LND-LEGAL-002` | `02cfdaab2c3711b5` |
| RN | `RN-LND-LEGAL-003` | `2518ec70b2b3c721` |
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
| 2026-12-10 | base alterada; status implementada → a atualizar | RF `RF-LND-LEGAL-002` (7a0b25a0→9bb65b15); Tela `landing-page/LandingPrivacidade` (4b8f05e9→79274577) |
| 2026-12-10 | status a atualizar → implementada |  |
