---
id: ESP-RF-BKO-ACAO-008-servico-identidade-familia
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Implementar as ações de família no backoffice
rf: RF-BKO-ACAO-008
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acoes-de-familia/historias-de-usuario, 10-revisoes-de-requisitos/05-backoffice]
afeta: [servico-identidade-familia]
base: 5559a6f6cce3d395
atualizado: 2026-12-24
---

# RF-BKO-ACAO-008 · servico-identidade-familia — Excluir a conta a pedido do titular

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-BKO-ACAO-008](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acoes-de-familia/historias-de-usuario/README.md#rf-bko-acao-008--excluir-a-conta-a-pedido-do-titular) · capacidade `acoes-de-familia` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como administrador da plataforma, quero excluir a conta de quem pediu e não consegue fazer isso pelo app, para cumprir o pedido de exclusão.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r01 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-identidade-familia/` (gerado); rota base `/api/family`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-identidade-familia](../../../../04-componentes/servicos-cqrs/servico-identidade-familia/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-AdminDeleteUserAccount` | trata no `command-side` (handler + agregado + outbox) | [AdminDeleteUserAccount.v1.json](../../../../codigo/contratos/family/admin/commands/AdminDeleteUserAccount.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-BKO-ACAO-002` | **Classes de ação:** reversíveis (bloquear e desbloquear usuário ou família, promover, cancelar convite) oferecem "Desfazer" por 10 segundos; sem desfazer mas sem perda de dados (encerrar sessões, exportar dados) avisam e não pedem passkey; irreversíveis (remover membro, excluir conta) pedem passkey recente (`RN-BKO-ACESSO-005`) e a digitação do nome ou do e-mail do alvo. |
| `RN-BKO-ACAO-004` | **Mesmas regras do módulo 01:** promover, remover membro e excluir conta seguem as regras de família (`RN-IDF-FAMILIA-*`, `RN-IDF-AUTH-010`): dependente não é promovido; o último administrador ativo não é removido nem excluído sem que outro adulto seja promovido antes; remover dependente exclui os dados dele. O operador é o autor (`actor.type = operator`) e a família vê "Equipe My Family Pal" na própria linha do tempo. |
| `RN-BKO-ACAO-005` | **Pedidos do titular:** só o Administrador da plataforma exporta dados ou exclui conta; o número do pedido é obrigatório e fica na trilha com a data do pedido e o prazo; a exportação reúne os dados do usuário em todos os serviços num arquivo legível por máquina, disponível por 7 dias só para quem a gerou. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acoes-de-familia/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-SEG-009](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md), [RNF-OBS-007](../../../../02-requisitos-nao-funcionais/01-sistema/observabilidade/README.md), [RNF-ADMIN-PRIV-001](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0060](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0060-identidade-dos-operadores-sso-passkey-e-mfa.md) (aprovado), [ADR-0061](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0061-api-de-gestao-contrato-unico-espelho-administrativo-e-lotes.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Excluir conta | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-acao-008.test.ts` |
| C02 Único administrador com outros adultos | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-acao-008.test.ts` |
| C03 Sem desfazer | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-bko-acao-008.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-BKO-ACAO-008] <título do cenário>`, para `grep -r RF-BKO-ACAO-008 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-BKO-ACAO-008.md](../../../../06-qualidade/validacoes/05-backoffice/acoes-de-familia/RF-BKO-ACAO-008.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-BKO-ACAO-008 --componentes id-fam,admin`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-BKO-ACAO-008` | `6e21a87e8bb7767a` |
| Cenário | `Excluir conta` | `c3ea5f2c1b91dd70` |
| Cenário | `Sem desfazer` | `aa6bb5bf2390ca03` |
| Cenário | `Único administrador com outros adultos` | `329ccbc3e46f681d` |
| RN | `RN-BKO-ACAO-002` | `31d12048dd707698` |
| RN | `RN-BKO-ACAO-004` | `197983932f6f9c80` |
| RN | `RN-BKO-ACAO-005` | `b304a608f5d008cb` |
| Contrato | `codigo/contratos/family/admin/commands/AdminDeleteUserAccount.v1.json` | `e36db12c67100b10` |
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
