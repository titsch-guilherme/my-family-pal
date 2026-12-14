---
id: ESP-RF-IDF-CONVITE-005-servico-identidade-familia
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-CONVITE-005
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [servico-identidade-familia]
base: 4f5576ea5704262e
atualizado: 2026-12-09
---

# RF-IDF-CONVITE-005 · servico-identidade-familia — Validade e uso único do convite

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-CONVITE-005](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-005--validade-e-uso-único-do-convite-decidido-em-2026-12-07-pq-020) · capacidade `convites` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como administrador, quero que o link expire e só possa ser usado uma vez, para que um link encaminhado ou esquecido não dê acesso à família.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-08-r02 (2026-12-08) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-identidade-familia family` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IDF-P-01 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-identidade-familia/` (gerado); rota base `/api/family`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-identidade-familia](../../../../04-componentes/servicos-cqrs/servico-identidade-familia/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-ExpireInvite` | trata no `command-side` (handler + agregado + outbox) | [ExpireInvite.v1.json](../../../../codigo/contratos/family/commands/ExpireInvite.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `EVT-InviteExpired` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [InviteExpired.v1.json](../../../../codigo/contratos/family/events/InviteExpired.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-CONVITE-007` | O convite vale **7 dias** a partir da criação. |
| `RN-IDF-CONVITE-008` | O convite é de **uso único**: depois de aceito, passa a "usado" e o link fica indisponível. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-SEG-014](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0023](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0023-convites-por-link-universal-e-deferred-deep-link.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Validade exibida ao compartilhar | cobre | Unitário, Mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-005.test.ts` |
| C02 Convite expira | cobre | Unitário, Mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-005.test.ts` |
| C03 Uso único | provável N/A | Unitário, Mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-convite-005.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-CONVITE-005] <título do cenário>`, para `grep -r RF-IDF-CONVITE-005 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-CONVITE-005.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/convites/RF-IDF-CONVITE-005.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-CONVITE-005 --componentes id-fam`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-CONVITE-005` | `44836bdd3b10cb97` |
| Cenário | `Convite expira` | `305fb5859ad2ba18` |
| Cenário | `Uso único` | `bbbea3ace324fcbf` |
| Cenário | `Validade exibida ao compartilhar` | `5ba1d1f52faa9626` |
| RN | `RN-IDF-CONVITE-007` | `55b6c3972d2cb470` |
| RN | `RN-IDF-CONVITE-008` | `53b19ee45336fdcf` |
| Contrato | `codigo/contratos/family/commands/ExpireInvite.v1.json` | `dbe8adced358c582` |
| Contrato | `codigo/contratos/family/events/InviteExpired.v1.json` | `90377938d72ec828` |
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
| 2026-12-09 | status implementada → implementada |  |
