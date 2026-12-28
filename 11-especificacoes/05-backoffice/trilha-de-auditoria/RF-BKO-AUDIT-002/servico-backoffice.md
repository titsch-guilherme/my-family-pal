---
id: ESP-RF-BKO-AUDIT-002-servico-backoffice
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-BKO-AUDIT-002
componente: servico-backoffice
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/trilha-de-auditoria/historias-de-usuario, 10-revisoes-de-requisitos/05-backoffice]
afeta: [servico-backoffice]
base: f1ea70f15ddf60eb
atualizado: 2026-12-24
---

# RF-BKO-AUDIT-002 · servico-backoffice — Consultar a trilha

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-BKO-AUDIT-002](../../../../01-requisitos-funcionais/05-backoffice/capacidades/trilha-de-auditoria/historias-de-usuario/README.md#rf-bko-audit-002--consultar-a-trilha) · capacidade `trilha-de-auditoria` · visão do RF: [README](README.md) · fila: [_por-componente/servico-backoffice.md](../../_por-componente/servico-backoffice.md)

> Como administrador da plataforma, quero filtrar a trilha, para investigar um acesso ou responder a um titular.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r01 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: BKO-P-26 |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-backoffice/` (gerado); rota base `/api/backoffice`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-backoffice](../../../../04-componentes/servicos-cqrs/servico-backoffice/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-AdminSearchAuditLog` | responde no `query-side` (projeção) | [AdminSearchAuditLog.v1.json](../../../../codigo/contratos/backoffice/admin/queries/AdminSearchAuditLog.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminExportAuditLog` | trata no `command-side` (handler + agregado + outbox) | [AdminExportAuditLog.v1.json](../../../../codigo/contratos/backoffice/admin/commands/AdminExportAuditLog.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-BKO-AUDIT-003` | **Quem consulta:** Administrador da plataforma e Leitura veem tudo; Suporte e Curador veem só as próprias ações. Consultar a trilha também é registrado. A trilha dos operadores de teste só aparece para eles (`RN-BKO-ACESSO-011`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/05-backoffice/capacidades/trilha-de-auditoria/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-OBS-007](../../../../02-requisitos-nao-funcionais/01-sistema/observabilidade/README.md), [RNF-PRIV-013](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0010](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0010-logging-e-tracing.md) (aprovado), [ADR-0014](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0014-privacidade-retencao-e-amostragem-da-telemetria.md) (aprovado), [ADR-0061](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0061-api-de-gestao-contrato-unico-espelho-administrativo-e-lotes.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Filtros | provável N/A | Mockado | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/rf-bko-audit-002.test.ts` |
| C02 Próprias ações | provável N/A | Mockado | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/rf-bko-audit-002.test.ts` |
| C03 Exportar para o titular | provável N/A | Unitário, Mockado | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/rf-bko-audit-002.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-BKO-AUDIT-002] <título do cenário>`, para `grep -r RF-BKO-AUDIT-002 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-BKO-AUDIT-002.md](../../../../06-qualidade/validacoes/05-backoffice/trilha-de-auditoria/RF-BKO-AUDIT-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-BKO-AUDIT-002 --componentes bko,admin`. Cada componente preenche as próprias linhas (`Componente` = `bko`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-BKO-AUDIT-002` | `16d393357e66cbc2` |
| Cenário | `Exportar para o titular` | `dec09e459a4e242e` |
| Cenário | `Filtros` | `9b1e60d7bfe96b87` |
| Cenário | `Próprias ações` | `78ab540dc11f4b95` |
| RN | `RN-BKO-AUDIT-003` | `a562a28c6e93b297` |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminExportAuditLog.v1.json` | `8efabb3c1ed7585d` |
| Contrato | `codigo/contratos/backoffice/admin/queries/AdminSearchAuditLog.v1.json` | `70962c862bb78e81` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | status a fazer → implementada |  |
