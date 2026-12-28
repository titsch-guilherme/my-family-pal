---
id: ESP-RF-BKO-API-003-web-admin-app
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-BKO-API-003
componente: web-admin-app
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario, 10-revisoes-de-requisitos/05-backoffice]
afeta: [web-admin-app]
base: 23c48d0ff8c68857
atualizado: 2026-12-28
---

# RF-BKO-API-003 · web-admin-app — Gerir o cardápio de uma família pela API

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-BKO-API-003](../../../../01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/historias-de-usuario/README.md#rf-bko-api-003--gerir-o-cardápio-de-uma-família-pela-api) · capacidade `api-de-gestao` · visão do RF: [README](README.md) · fila: [_por-componente/web-admin-app.md](../../_por-componente/web-admin-app.md)

> Como operadora, quero ler e corrigir o cardápio de uma família pela API, para resolver um problema de cardápio sem pedir que a família refaça tudo.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r01 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Telas em `3-aprovado` | ⚠️ | RF sem tela desenhada (confirme se a interface é do sistema) |
| Componentes do design system em `3-aprovado` | ✅ | 0 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: BKO-P-15 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Módulo:** módulo `api-de-gestao` em `codigo/apps/web-admin-app/src/modules/api-de-gestao/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/web-admin-app](../../../../03-arquitetura/02-por-componente/web-admin-app/README.md) · ficha [04-componentes/web-admin-app](../../../../04-componentes/web-admin-app/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-AdminGetWeeklyMenu` | consulta (`GET`); respeita a consistência eventual | [AdminGetWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/admin/queries/AdminGetWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminGenerateWeeklyMenu` | envia (`POST`, com `Idempotency-Key` por tentativa) | [AdminGenerateWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/admin/commands/AdminGenerateWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminUpdateMenuMeal` | envia (`POST`, com `Idempotency-Key` por tentativa) | [AdminUpdateMenuMeal.v1.json](../../../../codigo/contratos/nutrition/admin/commands/AdminUpdateMenuMeal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Interface: telas, design system e fluxos

Nenhuma tela desenhada liga este RF (interface do sistema ou comportamento sem tela).

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-BKO-API-002` | **Uma operação, três canais:** toda operação do backoffice (consulta, ação de família, alteração de dados de membro, catálogo, operadores, trilha) existe na API de gestão; o frontend e o MCP só chamam a API. Consultas e comandos sobre uma família exigem motivo (`RN-BKO-VISAO-002`); dados sensíveis seguem `RN-BKO-VISAO-005` também na API. |
| `RN-BKO-API-003` | **Espelho administrativo:** a alteração de dados de membro e família usa os mesmos casos de uso dos comandos do app (cardápio, receitas, alimentos, metas, restrições, treinos, objetivos), com as mesmas validações, recálculos e eventos. Muda só quem autoriza (papel de operador em vez de membro da família) e quem é o autor (`actor.type = operator`). O backoffice nunca escreve direto no banco. |
| `RN-BKO-API-004` | **Autor visível:** o que a equipe cria ou altera aparece para a família com o autor "Equipe My Family Pal", sem o nome do operador; a trilha guarda o operador, o motivo e o canal. Na v1 a família não recebe aviso no app. Registros feitos pelo próprio membro (diário, sessões de treino, progresso) são só leitura para o operador. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/05-backoffice/capacidades/api-de-gestao/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-ADMIN-API-001](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md), [RNF-ADMIN-API-003](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md), [RNF-ADMIN-API-004](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md), [RNF-PRIV-013](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0060](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0060-identidade-dos-operadores-sso-passkey-e-mfa.md) (aprovado), [ADR-0061](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0061-api-de-gestao-contrato-unico-espelho-administrativo-e-lotes.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Ler o cardápio | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/web-admin-app/tests/rf-bko-api-003.test.tsx` |
| C02 Trocar uma refeição | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/web-admin-app/tests/rf-bko-api-003.test.tsx` |
| C03 Gerar de novo | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/web-admin-app/tests/rf-bko-api-003.test.tsx` |
| C04 Regra do domínio recusa | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/web-admin-app/tests/rf-bko-api-003.test.tsx` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-BKO-API-003] <título do cenário>`, para `grep -r RF-BKO-API-003 codigo/` achar todos.

- **Níveis:** unidade e componente (Vitest + Testing Library) em `tests/`. Onde roda: CI ci-web-admin-app ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter @mfp/web-admin-app run "/^(typecheck|test|lint|build)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-BKO-API-003.md](../../../../06-qualidade/validacoes/05-backoffice/api-de-gestao/RF-BKO-API-003.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-BKO-API-003 --componentes id-fam,ali,sau,admin`. Cada componente preenche as próprias linhas (`Componente` = `admin`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/web-admin-app.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-BKO-API-003` | `a82347a5d1bed5af` |
| Cenário | `Gerar de novo` | `6dcc1b31e4117289` |
| Cenário | `Ler o cardápio` | `c04bc845f72f3a96` |
| Cenário | `Regra do domínio recusa` | `2d15704a0e579a37` |
| Cenário | `Trocar uma refeição` | `94b5a2449f72fcb5` |
| RN | `RN-BKO-API-002` | `933161c47de7b3c4` |
| RN | `RN-BKO-API-003` | `190af76fb9438660` |
| RN | `RN-BKO-API-004` | `5ac71c2723639dca` |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminGenerateWeeklyMenu.v1.json` | `701da4c40f8ce2df` |
| Contrato | `codigo/contratos/nutrition/admin/commands/AdminUpdateMenuMeal.v1.json` | `04ea1911938470dd` |
| Contrato | `codigo/contratos/nutrition/admin/queries/AdminGetWeeklyMenu.v1.json` | `fe42738911308afe` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-23 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/admin/commands/AdminUpdateMenuMeal.v1.json` (77d6b23d→ea794166); Contrato `codigo/contratos/nutrition/admin/queries/AdminGetWeeklyMenu.v1.json` (71983af8→1b48096b) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/admin/queries/AdminGetWeeklyMenu.v1.json` (1b48096b→604bb16f) |
| 2026-12-25 | base alterada | Contrato `codigo/contratos/nutrition/admin/commands/AdminGenerateWeeklyMenu.v1.json` (f3ef6a45→fd0f63d3); Contrato `codigo/contratos/nutrition/admin/commands/AdminUpdateMenuMeal.v1.json` (ea794166→deaebdea); Contrato `codigo/contratos/nutrition/admin/queries/AdminGetWeeklyMenu.v1.json` (604bb16f→655a1034) |
| 2026-12-28 | base alterada | Contrato `codigo/contratos/nutrition/admin/commands/AdminGenerateWeeklyMenu.v1.json` (fd0f63d3→701da4c4); Contrato `codigo/contratos/nutrition/admin/commands/AdminUpdateMenuMeal.v1.json` (deaebdea→04ea1911); Contrato `codigo/contratos/nutrition/admin/queries/AdminGetWeeklyMenu.v1.json` (655a1034→fe427389) |
