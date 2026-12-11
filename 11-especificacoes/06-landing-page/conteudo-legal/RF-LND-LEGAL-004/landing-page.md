---
id: ESP-RF-LND-LEGAL-004-landing-page
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Claude (thread do projeto)
rf: RF-LND-LEGAL-004
componente: landing-page
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/historias-de-usuario, 10-revisoes-de-requisitos/06-landing-page]
afeta: [landing-page]
base: 855f5f471337373b
atualizado: 2026-12-10
---

# RF-LND-LEGAL-004 · landing-page — Página pública de exclusão de conta

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-LND-LEGAL-004](../../../../01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/historias-de-usuario/README.md#rf-lnd-legal-004--página-pública-de-exclusão-de-conta) · capacidade `conteudo-legal` · visão do RF: [README](README.md) · fila: [_por-componente/landing-page.md](../../_por-componente/landing-page.md)

> Como usuário que quer apagar os meus dados (inclusive quem já desinstalou o app), quero uma página pública que explique como excluir a conta e o que é excluído, para exercer o meu direito sem depender de reinstalar o app.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-08-r02 (2026-12-09) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | LandingExcluirConta |
| Componentes do design system em `3-aprovado` | ✅ | 8 componentes |
| Fluxos em `3-aprovado` | ✅ | 01-visitante-ate-o-app |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: LND-P-03, LND-P-13 |

**Pronta.**

## 2. Onde implementar

- **Módulo:** módulo `invite-fallback` em `codigo/apps/landing-page/src/modules/invite-fallback/` (já existe na fundação).
- **Camadas:** `{domain,application,adapters/outbound,adapters/inbound/ui,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/landing-page](../../../../03-arquitetura/02-por-componente/landing-page/README.md) · ficha [04-componentes/landing-page](../../../../04-componentes/landing-page/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-DeleteUserAccount` | envia (`POST`, com `Idempotency-Key` por tentativa) | [DeleteUserAccount.v1.json](../../../../codigo/contratos/family/commands/DeleteUserAccount.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [LandingExcluirConta](../../../../05-design/telas/2-em-revisao/landing-page/LandingExcluirConta/README.md) | `padrao`, `consentimento` | compact, medium, expanded, large | [LandingExcluirConta.dc.html](../../../../05-design/telas/2-em-revisao/landing-page/LandingExcluirConta/LandingExcluirConta.dc.html) | 3-aprovado |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/web-app.md](../../../00-design-system/ActionDock/web-app.md) | 3-aprovado |
| Banner | [Banner/web-app.md](../../../00-design-system/Banner/web-app.md) | 3-aprovado |
| Button | [Button/web-app.md](../../../00-design-system/Button/web-app.md) | 3-aprovado |
| Card | [Card/web-app.md](../../../00-design-system/Card/web-app.md) | 3-aprovado |
| Checkbox | [Checkbox/web-app.md](../../../00-design-system/Checkbox/web-app.md) | 3-aprovado |
| ConsentBanner | [ConsentBanner/web-app.md](../../../00-design-system/ConsentBanner/web-app.md) | 3-aprovado |
| SiteFooter | [SiteFooter/web-app.md](../../../00-design-system/SiteFooter/web-app.md) | 3-aprovado |
| SiteHeader | [SiteHeader/web-app.md](../../../00-design-system/SiteHeader/web-app.md) | 3-aprovado |

**Fluxos:** [01-visitante-ate-o-app](../../../../05-design/fluxos/3-aprovado/landing-page/01-visitante-ate-o-app/README.md).

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-LND-LEGAL-005` | A página de exclusão de conta é informativa: não coleta dados, não tem formulário e não executa a exclusão. O ato acontece no app ou no `web-app`, autenticado, com reautenticação e confirmação reforçada (`RF-IDF-AUTH-010`). |
| `RN-LND-LEGAL-006` | Os endereços `/privacy/`, `/terms/` e `/delete-account/` (e os equivalentes em pt-BR sob `/pt-br/`, com os mesmos slugs, LND-P-02) são estáveis. Se precisarem mudar, o endereço antigo redireciona de forma permanente. |
| `RN-LND-LEGAL-008` | O que a página de exclusão diz sobre o que é excluído, os prazos e os casos de família e de dependente segue `RN-IDF-AUTH-010`, `RF-IDF-FAMILIA-007` e `RNF-PRIV-006`; mudança nessas regras pede revisão da página. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/06-landing-page/capacidades/conteudo-legal/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-PRIV-006](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-012](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Nível | Teste esperado |
|---|---|---|---|
| C01 Conteúdo da página | cobre | unidade + componente | `codigo/apps/landing-page/tests/rf-lnd-legal-004.test.tsx` |
| C02 Excluir pelo navegador | cobre | unidade + componente | `codigo/apps/landing-page/tests/rf-lnd-legal-004.test.tsx` |
| C03 A página não exclui nada | provável N/A | unidade + componente | `codigo/apps/landing-page/tests/rf-lnd-legal-004.test.tsx` |
| C04 Perfil de dependente | cobre | unidade + componente | `codigo/apps/landing-page/tests/rf-lnd-legal-004.test.tsx` |
| C05 Sem acesso à conta Google | cobre | unidade + componente | `codigo/apps/landing-page/tests/rf-lnd-legal-004.test.tsx` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-LND-LEGAL-004] <título do cenário>`, para `grep -r RF-LND-LEGAL-004 codigo/` achar todos.

- **Níveis:** unidade e componente (Vitest + Testing Library), pré-renderização. Onde roda: CI ci-landing-page ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Verificar antes do PR:** `pnpm --filter @mfp/landing-page typecheck test lint build` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-LND-LEGAL-004.md](../../../../06-qualidade/validacoes/06-landing-page/conteudo-legal/RF-LND-LEGAL-004.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-LND-LEGAL-004 --componentes web,land`. Cada componente preenche as próprias linhas (`Componente` = `land`), acrescenta a execução e, no fim, `revalidar` e `indice 06-landing-page --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/landing-page.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-LND-LEGAL-004` | `559264a04a3d4c40` |
| Cenário | `A página não exclui nada` | `5e2e8f950279b7c9` |
| Cenário | `Conteúdo da página` | `0619d077cbf38692` |
| Cenário | `Excluir pelo navegador` | `86b5991e2eb58b53` |
| Cenário | `Perfil de dependente` | `04c9fa99490cb752` |
| Cenário | `Sem acesso à conta Google` | `710bd3e976686cbd` |
| RN | `RN-LND-LEGAL-005` | `989f578b00b4e5f5` |
| RN | `RN-LND-LEGAL-006` | `7a338e9d89ed2470` |
| RN | `RN-LND-LEGAL-008` | `43a7e91d8023d6d7` |
| Contrato | `codigo/contratos/family/commands/DeleteUserAccount.v1.json` | `86061ee1f7bd28de` |
| Tela | `landing-page/LandingExcluirConta` | `617fa1551cdc48ab` |
| Componente | `ActionDock` | `8b6041c420c15255` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Card` | `b02205848c0fef54` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `ConsentBanner` | `96b2177a2d454a24` |
| Componente | `SiteFooter` | `71263947a27618fc` |
| Componente | `SiteHeader` | `562c1669c8022c4b` |
| Fluxo | `landing-page/01-visitante-ate-o-app` | `18bd8944295ad770` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
- Implementado no commit `e2b9264` (branch `claude/project-thread-c521po`). Módulo real: `marketing`; o campo "Módulo" acima (`invite-fallback`) veio do padrão do gerador.
- Testes agrupados por capacidade em `codigo/apps/landing-page/tests/rf-lnd-legal.test.tsx` (em vez de um arquivo por RF), cada um chamado `[RF-LND-LEGAL-004] <cenário>`.
- Registro de validação: `06-qualidade/validacoes/06-landing-page/conteudo-legal/RF-LND-LEGAL-004.md`.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do RF aprovado |
| 2026-12-08 | status a fazer → implementada | Claude (thread do projeto) |
| 2026-12-10 | base alterada; status implementada → a atualizar | RF `RF-LND-LEGAL-004` (4bfe1616→559264a0); Tela `landing-page/LandingExcluirConta` (df3d19e2→617fa155) |
| 2026-12-10 | status a atualizar → implementada |  |
