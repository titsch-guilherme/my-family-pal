---
id: ESP-RF-BKO-MCPMEM-001-servico-identidade-familia
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Fechar o MCP do backoffice
rf: RF-BKO-MCPMEM-001
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-mcp-de-membros/historias-de-usuario, 10-revisoes-de-requisitos/05-backoffice]
afeta: [servico-identidade-familia]
base: b9977825fa4aa569
atualizado: 2026-12-28
---

# RF-BKO-MCPMEM-001 · servico-identidade-familia — Liberar o MCP para um membro

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-BKO-MCPMEM-001](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-mcp-de-membros/historias-de-usuario/README.md#rf-bko-mcpmem-001--liberar-o-mcp-para-um-membro) · capacidade `acesso-mcp-de-membros` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como administrador da plataforma, quero liberar o MCP para um membro específico, para abrir o serviço aos poucos e só a quem eu escolher.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-22-r07 (2026-12-22) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-identidade-familia/` (gerado); rota base `/api/family`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-identidade-familia](../../../../04-componentes/servicos-cqrs/servico-identidade-familia/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-AdminListMemberMcpAccess` | responde no `query-side` (projeção) | [AdminListMemberMcpAccess.v1.json](../../../../codigo/contratos/family/admin/queries/AdminListMemberMcpAccess.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-AdminGrantMemberMcpAccess` | trata no `command-side` (handler + agregado + outbox) | [AdminGrantMemberMcpAccess.v1.json](../../../../codigo/contratos/family/admin/commands/AdminGrantMemberMcpAccess.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-BKO-MCPMEM-001` | **Um membro por vez:** cada operação libera ou retira um único membro de uma família. Não há operação por família, por lista nem por regra automática de liberação. |
| `RN-BKO-MCPMEM-002` | **Quem altera:** só o Administrador da plataforma. Suporte e Leitura consultam; o Curador não vê. Liberar pede motivo e passkey, porque abre dados de uma família a um cliente de terceiros. Retirar pede motivo e confirmação, sem passkey, para ser rápido. |
| `RN-BKO-MCPMEM-003` | **Quem pode ser liberado:** adulto ativo com conta. Dependente, membro pendente e conta bloqueada são recusados pelo serviço, mesmo se a chamada vier da API ou do MCP do backoffice. |
| `RN-BKO-MCPMEM-005` | **Registro:** cada mudança entra na trilha com membro, motivo, operador ou "sistema", canal e hora. A lista mostra o último uso, e nunca o conteúdo pedido pelo membro. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-mcp-de-membros/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-MCPMEM-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/mcp-membros/README.md), [RNF-ADMIN-SEG-005](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0061](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0061-api-de-gestao-contrato-unico-espelho-administrativo-e-lotes.md) (aprovado), [ADR-0084](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0084-servidor-mcp-para-membros.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Liberar | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-mcpmem-001.test.ts` |
| C02 Só aquele membro | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-mcpmem-001.test.ts` |
| C03 Sem liberação em grupo | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-mcpmem-001.test.ts` |
| C04 Dependente | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-mcpmem-001.test.ts` |
| C05 Suporte não libera | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-mcpmem-001.test.ts` |
| C06 Trilha | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-mcpmem-001.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-BKO-MCPMEM-001] <título do cenário>`, para `grep -r RF-BKO-MCPMEM-001 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-BKO-MCPMEM-001.md](../../../../06-qualidade/validacoes/05-backoffice/acesso-mcp-de-membros/RF-BKO-MCPMEM-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-BKO-MCPMEM-001 --componentes id-fam,admin`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-BKO-MCPMEM-001` | `e2b9783355826f60` |
| Cenário | `Dependente` | `f119b8962bc05bb2` |
| Cenário | `Liberar` | `dd1cb5417200d0cb` |
| Cenário | `Sem liberação em grupo` | `df4f890219347a1e` |
| Cenário | `Suporte não libera` | `fa59fdf62ebd20e9` |
| Cenário | `Só aquele membro` | `090c36655d142589` |
| Cenário | `Trilha` | `95b82f15a707b573` |
| RN | `RN-BKO-MCPMEM-001` | `f1a62cdcaeb1189a` |
| RN | `RN-BKO-MCPMEM-002` | `6484b3c81c2ec67b` |
| RN | `RN-BKO-MCPMEM-003` | `7943ec2017bb5895` |
| RN | `RN-BKO-MCPMEM-005` | `c82a874f6f2a3b18` |
| Contrato | `codigo/contratos/family/admin/commands/AdminGrantMemberMcpAccess.v1.json` | `b8d31b323a66533c` |
| Contrato | `codigo/contratos/family/admin/queries/AdminListMemberMcpAccess.v1.json` | `053b40a46cb3219a` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-23 | criada | gerada a partir do RF aprovado |
| 2026-12-28 | status a fazer → implementada | Fechar o MCP do backoffice |
| 2026-12-28 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/family/admin/queries/AdminListMemberMcpAccess.v1.json` (62f8dcd9→053b40a4) |
| 2026-12-28 | status a atualizar → implementada |  |
