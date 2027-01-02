---
id: ESP-RF-ALI-CARDAPIO-019-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-ALI-CARDAPIO-019
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 02b830da1d90a769
atualizado: 2027-01-02
---

# RF-ALI-CARDAPIO-019 · servico-alimentacao — Limpar o planejamento de um dia

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-CARDAPIO-019](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-019--limpar-o-planejamento-de-um-dia) · capacidade `cardapio-semanal` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto, quero tirar todas as refeições de um dia do cardápio de uma vez, para replanejar aquele dia sem remover refeição por refeição nem mexer no resto da semana.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-27-r35 (2026-12-27) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-UpdateMenuMeal` | trata no `command-side` (handler + agregado + outbox) | [UpdateMenuMeal.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetWeeklyMenu` | responde no `query-side` (projeção) | [GetWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-CARDAPIO-024` | **Limpar o dia:** "Mais ações" do Cardápio traz "Limpar <dia>", que tira **todas as refeições do dia aberto**, depois de uma confirmação que diz o dia e quantas refeições saem. Vale na semana atual e nas futuras, em Rascunho e em Aprovado; o aprovado continua Aprovado, com a alteração registrada (`RN-ALI-CARDAPIO-002`). Os outros dias não mudam. A ação não aparece no dia sem refeições. No dia de uma semana que pode ser editada, cada refeição sem prato aparece como "Sem refeição", com "Escolher", que abre a escolha da receita ou do alimento e calcula as quantidades de cada membro (`RN-ALI-CARDAPIO-004`, `-009`, `-019`). O dia limpo de propósito não gera o aviso de refeição vazia (`RN-ALI-CARDAPIO-015`). **Diário:** os registros já feitos não mudam. **Lista de compras:** recalcula, como em qualquer ajuste do aprovado (`RN-ALI-COMPRAS-007`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-DESEMP-001](../../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md), [RNF-CQRS-CONS-002](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0050](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0050-geracao-do-cardapio-por-otimizacao-no-servico.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Limpar o dia | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-019.test.ts` |
| C02 Cancelar | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-019.test.ts` |
| C03 Escolher de novo depois de limpar | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-019.test.ts` |
| C04 O diário não muda | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-019.test.ts` |
| C05 A lista de compras acompanha | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-019.test.ts` |
| C06 Dia já vazio | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-019.test.ts` |
| C07 Sem permissão ou semana passada | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-019.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-CARDAPIO-019] <título do cenário>`, para `grep -r RF-ALI-CARDAPIO-019 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/02-alimentacao/cardapio-semanal/RF-ALI-CARDAPIO-019.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-CARDAPIO-019 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-CARDAPIO-019` | `ba251c5c48092e94` |
| Cenário | `A lista de compras acompanha` | `b6785b44f11f0857` |
| Cenário | `Cancelar` | `db72d4612b5b40ce` |
| Cenário | `Dia já vazio` | `e82c452ba296dd74` |
| Cenário | `Escolher de novo depois de limpar` | `1326b9ae3a1d16fe` |
| Cenário | `Limpar o dia` | `1b49af8a6bda7510` |
| Cenário | `O diário não muda` | `e6e5be87ed8cef52` |
| Cenário | `Sem permissão ou semana passada` | `5f65175a010a9aa3` |
| RN | `RN-ALI-CARDAPIO-024` | `fa47e0be0478577e` |
| Contrato | `codigo/contratos/nutrition/commands/UpdateMenuMeal.v1.json` | `1bfd143954422b0b` |
| Contrato | `codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json` | `d973f4eabe4f64a3` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-27 | criada | gerada a partir do RF aprovado |
| 2027-01-02 | status a fazer → implementada |  |
