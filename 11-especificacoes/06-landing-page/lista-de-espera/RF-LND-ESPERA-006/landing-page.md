---
id: ESP-RF-LND-ESPERA-006-landing-page
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Claude (thread do projeto)
rf: RF-LND-ESPERA-006
componente: landing-page
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera/historias-de-usuario, 10-revisoes-de-requisitos/06-landing-page]
afeta: [landing-page]
base: 029885752606f627
atualizado: 2026-12-10
---

# RF-LND-ESPERA-006 · landing-page — Fim do modo lista de espera e retenção da inscrição

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-LND-ESPERA-006](../../../../01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera/historias-de-usuario/README.md#rf-lnd-espera-006--fim-do-modo-lista-de-espera-e-retenção-da-inscrição) · capacidade `lista-de-espera` · visão do RF: [README](README.md) · fila: [_por-componente/landing-page.md](../../_por-componente/landing-page.md)

> Como pessoa na lista, quero que a minha inscrição continue valendo até o lançamento, por mais que ele demore, e que eu possa sair quando quiser, para ser avisada quando o app estiver disponível (o aviso em si é um requisito futuro, PQ-238).

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-08-r02 (2026-12-09) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ✅ | EmailListaDeEspera, LandingListaDeEspera |
| Componentes do design system em `3-aprovado` | ✅ | 10 componentes |
| Fluxos em `3-aprovado` | ✅ | 03-lista-de-espera |

**Pronta.**

## 2. Onde implementar

- **Módulo:** módulo `invite-fallback` em `codigo/apps/landing-page/src/modules/invite-fallback/` (já existe na fundação).
- **Camadas:** `{domain,application,adapters/outbound,adapters/inbound/ui,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/landing-page](../../../../03-arquitetura/02-por-componente/landing-page/README.md) · ficha [04-componentes/landing-page](../../../../04-componentes/landing-page/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: nenhum (aviso de lançamento e contratos `*LaunchNotice*` reservados para requisito futuro, PQ-238).

## 4. Interface: telas, design system e fluxos

| Tela | Estados (`?state=`) | Tamanhos (`?size=`) | Protótipo | Etapa |
|---|---|---|---|---|
| [EmailListaDeEspera](../../../../05-design/telas/3-aprovado/landing-page/EmailListaDeEspera/README.md) | `confirmacao`, `confirmacao` | compact, medium, expanded, large | [EmailListaDeEspera.dc.html](../../../../05-design/telas/3-aprovado/landing-page/EmailListaDeEspera/EmailListaDeEspera.dc.html) | 3-aprovado |
| [LandingListaDeEspera](../../../../05-design/telas/2-em-revisao/landing-page/LandingListaDeEspera/README.md) | `confirmado`, `erro`, `lancado`, `confirmado` | compact, medium, expanded, large | [LandingListaDeEspera.dc.html](../../../../05-design/telas/2-em-revisao/landing-page/LandingListaDeEspera/LandingListaDeEspera.dc.html) | 3-aprovado |

**Componentes do design system** (implemente ou reutilize antes da tela; cada um tem a própria spec):

| Componente | Spec na plataforma | Etapa do design |
|---|---|---|
| ActionDock | [ActionDock/web-app.md](../../../00-design-system/ActionDock/web-app.md) | 3-aprovado |
| Badge | [Badge/web-app.md](../../../00-design-system/Badge/web-app.md) | 3-aprovado |
| Banner | [Banner/web-app.md](../../../00-design-system/Banner/web-app.md) | 3-aprovado |
| Button | [Button/web-app.md](../../../00-design-system/Button/web-app.md) | 3-aprovado |
| Checkbox | [Checkbox/web-app.md](../../../00-design-system/Checkbox/web-app.md) | 3-aprovado |
| ConsentBanner | [ConsentBanner/web-app.md](../../../00-design-system/ConsentBanner/web-app.md) | 3-aprovado |
| Field | [Field/web-app.md](../../../00-design-system/Field/web-app.md) | 3-aprovado |
| SiteFooter | [SiteFooter/web-app.md](../../../00-design-system/SiteFooter/web-app.md) | 3-aprovado |
| SiteHeader | [SiteHeader/web-app.md](../../../00-design-system/SiteHeader/web-app.md) | 3-aprovado |
| StoreBadge | [StoreBadge/web-app.md](../../../00-design-system/StoreBadge/web-app.md) | 3-aprovado |

**Fluxos:** [03-lista-de-espera](../../../../05-design/fluxos/3-aprovado/landing-page/03-lista-de-espera/README.md).

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-LND-ESPERA-006` | O e-mail é usado só para avisar do lançamento (como e quando, PQ-238). Qualquer outro uso (novidades, pesquisa) exige consentimento separado, que não faz parte desta capacidade. |
| `RN-LND-ESPERA-008` | A inscrição confirmada **não tem data de vencimento**: fica guardada até a pessoa sair da lista (`RN-LND-ESPERA-007`) ou até o endereço ser recusado pelo provedor de e-mail. Trocar a landing para o modo lançamento não apaga a lista. O aviso de lançamento e o destino da lista depois dele são definidos por requisito futuro (PQ-238). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-PRIV-007](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0037](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Nível | Teste esperado |
|---|---|---|---|
| C01 Inscrição confirmada sem data de vencimento | cobre | unidade + componente | `codigo/apps/landing-page/tests/rf-lnd-espera-006.test.tsx` |
| C02 Aviso de lançamento fora deste requisito | cobre | unidade + componente | `codigo/apps/landing-page/tests/rf-lnd-espera-006.test.tsx` |
| C03 Lista preservada na troca de modo | cobre | unidade + componente | `codigo/apps/landing-page/tests/rf-lnd-espera-006.test.tsx` |
| C04 Inscrição depois do lançamento | provável N/A | unidade + componente | `codigo/apps/landing-page/tests/rf-lnd-espera-006.test.tsx` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-LND-ESPERA-006] <título do cenário>`, para `grep -r RF-LND-ESPERA-006 codigo/` achar todos.

- **Níveis:** unidade e componente (Vitest + Testing Library), pré-renderização. Onde roda: CI ci-landing-page ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Verificar antes do PR:** `pnpm --filter @mfp/landing-page typecheck test lint build` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-LND-ESPERA-006.md](../../../../06-qualidade/validacoes/06-landing-page/lista-de-espera/RF-LND-ESPERA-006.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-LND-ESPERA-006 --componentes land`. Cada componente preenche as próprias linhas (`Componente` = `land`), acrescenta a execução e, no fim, `revalidar` e `indice 06-landing-page --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/landing-page.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-LND-ESPERA-006` | `73aa71d0a71c8399` |
| Cenário | `Aviso de lançamento fora deste requisito` | `e8076530972ff737` |
| Cenário | `Inscrição confirmada sem data de vencimento` | `732b6b97f77c32ef` |
| Cenário | `Inscrição depois do lançamento` | `6fbd099d20557fed` |
| Cenário | `Lista preservada na troca de modo` | `b6aaa92c960cf9e9` |
| RN | `RN-LND-ESPERA-006` | `2b5bc8276b924747` |
| RN | `RN-LND-ESPERA-008` | `ebefcce61267cc52` |
| Tela | `landing-page/EmailListaDeEspera` | `ccf01a8228cd67b2` |
| Tela | `landing-page/LandingListaDeEspera` | `43e2afb4d9dc8d48` |
| Componente | `ActionDock` | `8b6041c420c15255` |
| Componente | `Badge` | `ee6d5a9ea892e214` |
| Componente | `Banner` | `ccded58ba9b878c6` |
| Componente | `Button` | `14619664fcc3d575` |
| Componente | `Checkbox` | `ea5728feccf3b51b` |
| Componente | `ConsentBanner` | `96b2177a2d454a24` |
| Componente | `Field` | `d52ff7b13a7cc200` |
| Componente | `SiteFooter` | `71263947a27618fc` |
| Componente | `SiteHeader` | `562c1669c8022c4b` |
| Componente | `StoreBadge` | `bd2addcb7f7bd39d` |
| Fluxo | `landing-page/03-lista-de-espera` | `7db37ef3d05c6532` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
- Implementado no commit `e2b9264` (branch `claude/project-thread-c521po`). Módulo real: `waitlist`; o campo "Módulo" acima (`invite-fallback`) veio do padrão do gerador.
- Testes agrupados por capacidade em `codigo/apps/landing-page/tests/rf-lnd-espera.test.tsx` (em vez de um arquivo por RF), cada um chamado `[RF-LND-ESPERA-006] <cenário>`.
- Registro de validação: `06-qualidade/validacoes/06-landing-page/lista-de-espera/RF-LND-ESPERA-006.md`.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do RF aprovado |
| 2026-12-08 | status a fazer → implementada | Claude (thread do projeto) |
| 2026-12-10 | base alterada; status implementada → a atualizar | Componente `Field` (d0756c9f→d52ff7b1); RF `RF-LND-ESPERA-006` (465b55aa→73aa71d0); Tela `landing-page/EmailListaDeEspera` (0f671f11→ccf01a82); Tela `landing-page/LandingListaDeEspera` (64871ea4→43e2afb4) |
| 2026-12-10 | status a atualizar → implementada |  |
