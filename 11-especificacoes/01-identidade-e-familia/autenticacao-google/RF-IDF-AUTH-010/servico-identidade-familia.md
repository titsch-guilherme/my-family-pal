---
id: ESP-RF-IDF-AUTH-010-servico-identidade-familia
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-IDF-AUTH-010
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [servico-identidade-familia]
base: 943989c462985b1b
atualizado: 2026-12-09
---

# RF-IDF-AUTH-010 · servico-identidade-familia — Excluir conta (item "Excluir conta" no perfil)

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-AUTH-010](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/historias-de-usuario/README.md#rf-idf-auth-010--excluir-conta) · capacidade `autenticacao-google` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como usuário, quero excluir minha conta pelo meu perfil, para exercer meu direito de apagar meus dados.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-08-r02 (2026-12-08) |
| Auditoria de prontidão do RF | ⛔ | Componentes aprovados: NavigationRail (alterado depois da aprovação) |
| Schemas dos contratos em `codigo/contratos` | ✅ | 4 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-identidade-familia family` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IDF-P-13 |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-identidade-familia/` (gerado); rota base `/api/family`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-identidade-familia](../../../../04-componentes/servicos-cqrs/servico-identidade-familia/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-DeleteUserAccount` | trata no `command-side` (handler + agregado + outbox) | [DeleteUserAccount.v1.json](../../../../codigo/contratos/family/commands/DeleteUserAccount.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `EVT-MemberLeft` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [MemberLeft.v1.json](../../../../codigo/contratos/family/events/MemberLeft.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `EVT-FamilyDeleted` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [FamilyDeleted.v1.json](../../../../codigo/contratos/family/events/FamilyDeleted.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `EVT-UserAccountDeleted` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [UserAccountDeleted.v1.json](../../../../codigo/contratos/family/events/UserAccountDeleted.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-AUTH-010` | "Excluir conta" fica no perfil do próprio usuário, ao lado de "Sair da família" e "Sair da conta". Exige reautenticação e confirmação reforçada que explica o efeito: a conta e **os dados do usuário dentro da família** (metas, objetivos, progresso, treinos, histórico do assistente) são excluídos; o destino do conteúdo compartilhado que ele criou (ex.: receitas) está **em aberto** (PQ-215, adiada até a implementação). Se o usuário é o **único administrador** ou o **único adulto ativo**, a **família deixa de existir**: ela é excluída com todos os perfis de dependentes, membros pendentes, convites e dados, e os outros adultos perdem o acesso a ela (decidido em 2026-12-07, PQ-204); a confirmação reforçada diz isso explicitamente e lista quem será afetado. Prazo e forma de exclusão: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`. Só o próprio usuário exclui a conta; dependente com conta vinculada não tem a opção (o responsável desvincula ou remove o perfil). Executa `CMD-DeleteUserAccount` (`EVT-UserAccountDeleted`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-006](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-SEG-009](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Itens no perfil | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-auth-010.test.ts` |
| C02 Excluir conta | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-auth-010.test.ts` |
| C03 Único administrador ou único adulto ativo | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-auth-010.test.ts` |
| C04 Dependente com conta vinculada | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-auth-010.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-AUTH-010] <título do cenário>`, para `grep -r RF-IDF-AUTH-010 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-AUTH-010.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/autenticacao-google/RF-IDF-AUTH-010.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-AUTH-010 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-AUTH-010` | `8b25b258b07d4e0e` |
| Cenário | `Dependente com conta vinculada` | `9e2d48df9a52baed` |
| Cenário | `Excluir conta` | `cde7e3b8b57a7131` |
| Cenário | `Itens no perfil` | `8f0c6b573cfbcd30` |
| Cenário | `Único administrador ou único adulto ativo` | `02ac8a739b55ccd9` |
| RN | `RN-IDF-AUTH-010` | `c631014375e4afce` |
| Contrato | `codigo/contratos/family/commands/DeleteUserAccount.v1.json` | `86061ee1f7bd28de` |
| Contrato | `codigo/contratos/family/events/FamilyDeleted.v1.json` | `25ebecdada9bf7da` |
| Contrato | `codigo/contratos/family/events/MemberLeft.v1.json` | `1879332691fb9709` |
| Contrato | `codigo/contratos/family/events/UserAccountDeleted.v1.json` | `851068bc53d56295` |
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
