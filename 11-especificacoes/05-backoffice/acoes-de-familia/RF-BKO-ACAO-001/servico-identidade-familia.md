---
id: ESP-RF-BKO-ACAO-001-servico-identidade-familia
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Implementar as ações de família no backoffice
rf: RF-BKO-ACAO-001
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acoes-de-familia/historias-de-usuario, 10-revisoes-de-requisitos/05-backoffice]
afeta: [servico-identidade-familia]
base: 344c9f1ed519a28d
atualizado: 2026-12-24
---

# RF-BKO-ACAO-001 · servico-identidade-familia — Bloquear e desbloquear usuário

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-BKO-ACAO-001](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acoes-de-familia/historias-de-usuario/README.md#rf-bko-acao-001--bloquear-e-desbloquear-usuário) · capacidade `acoes-de-familia` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como operadora de suporte, quero bloquear uma conta que viola as regras de uso, para proteger a plataforma e as famílias.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r01 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: BKO-P-23 |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-identidade-familia/` (gerado); rota base `/api/family`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-identidade-familia](../../../../04-componentes/servicos-cqrs/servico-identidade-familia/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-AdminBlockUser` | trata no `command-side` (handler + agregado + outbox) | [AdminBlockUser.v1.json](../../../../codigo/contratos/family/admin/commands/AdminBlockUser.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminUnblockUser` | trata no `command-side` (handler + agregado + outbox) | [AdminUnblockUser.v1.json](../../../../codigo/contratos/family/admin/commands/AdminUnblockUser.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-BKO-ACAO-003` | **Bloqueio:** usuário e família têm os estados Ativo e Bloqueado. Bloquear encerra as sessões, impede novo login e, na família, impede aceitar convites; nenhum dado é alterado. O app mostra a conta bloqueada com o contato do suporte. Bloquear e desbloquear exigem motivo. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acoes-de-familia/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-SEG-009](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md), [RNF-OBS-007](../../../../02-requisitos-nao-funcionais/01-sistema/observabilidade/README.md), [RNF-ADMIN-PRIV-001](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0060](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0060-identidade-dos-operadores-sso-passkey-e-mfa.md) (aprovado), [ADR-0061](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0061-api-de-gestao-contrato-unico-espelho-administrativo-e-lotes.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Bloquear com um clique | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-acao-001.test.ts` |
| C02 O que a usuária vê | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-acao-001.test.ts` |
| C03 Desbloquear | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-acao-001.test.ts` |
| C04 Dados preservados | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-acao-001.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-BKO-ACAO-001] <título do cenário>`, para `grep -r RF-BKO-ACAO-001 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-BKO-ACAO-001.md](../../../../06-qualidade/validacoes/05-backoffice/acoes-de-familia/RF-BKO-ACAO-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-BKO-ACAO-001 --componentes id-fam,admin`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-BKO-ACAO-001` | `1a2aad6a8969aeab` |
| Cenário | `Bloquear com um clique` | `b3146db2feb2181a` |
| Cenário | `Dados preservados` | `c42939bcaa94bb4e` |
| Cenário | `Desbloquear` | `1af36df9ef55b0e9` |
| Cenário | `O que a usuária vê` | `705676cd25f2ca6c` |
| RN | `RN-BKO-ACAO-003` | `faa7f08fe4b9f8d3` |
| Contrato | `codigo/contratos/family/admin/commands/AdminBlockUser.v1.json` | `38f7f1ff500aaa9f` |
| Contrato | `codigo/contratos/family/admin/commands/AdminUnblockUser.v1.json` | `8e11ee33fe0f95da` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-23 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | status a fazer → em implementação | Implementar as ações de família no backoffice |
