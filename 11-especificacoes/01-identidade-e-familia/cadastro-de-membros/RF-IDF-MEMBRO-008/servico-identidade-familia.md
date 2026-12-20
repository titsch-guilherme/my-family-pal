---
id: ESP-RF-IDF-MEMBRO-008-servico-identidade-familia
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-MEMBRO-008
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [servico-identidade-familia]
base: d4968d00d6c49b5a
atualizado: 2026-12-19
---

# RF-IDF-MEMBRO-008 · servico-identidade-familia — Perfil de membro adulto

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-MEMBRO-008](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario/README.md#rf-idf-membro-008--perfil-de-membro-adulto) · capacidade `cadastro-de-membros` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como membro, quero ver o perfil de um adulto da família, para saber o papel dele e, como administrador, gerenciá-lo.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-17-r28 (2026-12-18) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-identidade-familia family` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IDF-P-25, IDF-P-31 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-identidade-familia/` (gerado); rota base `/api/family`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-identidade-familia](../../../../04-componentes/servicos-cqrs/servico-identidade-familia/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetMemberProfile` | responde no `query-side` (projeção) | [GetMemberProfile.v1.json](../../../../codigo/contratos/family/queries/GetMemberProfile.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-MEMBRO-011` | Avatar: foto da conta Google quando houver conta; caso contrário, inicial do nome sobre cor gerada pelo app. |
| `RN-IDF-MEMBRO-014` | **Zona de perigo** (r27, `BL-IDF-PERFIL-01`; decidido pelo responsável em 2026-12-14): no perfil de um adulto, as ações que apagam dados ou tiram o acesso ficam juntas numa seção própria, a última da tela, com o título "Zona de perigo" na cor de perigo (Card `mfp-card--danger`) e, abaixo de cada botão, uma linha que diz o que ele apaga ou tira. No **próprio perfil**: "Sair da família" (`RF-IDF-FAMILIA-008`) e "Excluir conta" (`RF-IDF-AUTH-010`). No **perfil de outro adulto**, para o administrador: "Remover da família" (`RF-IDF-FAMILIA-005`). Não há a ação "Excluir família": a família só deixa de existir pelos casos já previstos (último adulto sai ou exclui a conta). "Sair da conta" não apaga nada e fica fora da zona; "Remover papel de administrador" também. Sem ação destrutiva para mostrar, a seção não aparece. A confirmação de cada ação não muda. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0020](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0020-persistencia-dynamodb-tabela-por-servico.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Administrador abre perfil de adulto | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-membro-008.test.ts` |
| C02 Usuário abre o próprio perfil | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-membro-008.test.ts` |
| C03 Zona de perigo separa as ações que apagam ou tiram o acesso | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-membro-008.test.ts` |
| C04 Perfil sem ação destrutiva não mostra a zona | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-membro-008.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-MEMBRO-008] <título do cenário>`, para `grep -r RF-IDF-MEMBRO-008 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-MEMBRO-008.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/cadastro-de-membros/RF-IDF-MEMBRO-008.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-MEMBRO-008 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-MEMBRO-008` | `dda1df554317878f` |
| Cenário | `Administrador abre perfil de adulto` | `d0baa30437a512ee` |
| Cenário | `Perfil sem ação destrutiva não mostra a zona` | `7ab5829bc4fc2357` |
| Cenário | `Usuário abre o próprio perfil` | `96549a367b286858` |
| Cenário | `Zona de perigo separa as ações que apagam ou tiram o acesso` | `df0be92e7edea8ed` |
| RN | `RN-IDF-MEMBRO-011` | `6b3ed7c6c992ecee` |
| RN | `RN-IDF-MEMBRO-014` | `66a84b6c262344b1` |
| Contrato | `codigo/contratos/family/queries/GetMemberProfile.v1.json` | `9803632076c0fa6e` |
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
| 2026-12-17 | base alterada; status implementada → a atualizar | Cenário `Administrador abre perfil de adulto` (fca70e89→d0baa304); Cenário `Perfil sem ação destrutiva não mostra a zona` (novo); Cenário `Usuário abre o próprio perfil` (9996e3e2→96549a36); Cenário `Zona de perigo separa as ações que apagam ou tiram o acesso` (novo); RF `RF-IDF-MEMBRO-008` (7aaba40c→dda1df55); RN `RN-IDF-MEMBRO-014` (novo) |
| 2026-12-19 | base alterada | Contrato `codigo/contratos/family/queries/GetMemberProfile.v1.json` (4c12e8e3→98036320) |
