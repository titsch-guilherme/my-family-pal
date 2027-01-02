---
id: ESP-RF-ALI-CARDAPIO-020-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-ALI-CARDAPIO-020
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 26ca7e7a143e483c
atualizado: 2027-01-02
---

# RF-ALI-CARDAPIO-020 · servico-alimentacao — Descartar o cardápio da semana

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-CARDAPIO-020](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-020--descartar-o-cardápio-da-semana) · capacidade `cardapio-semanal` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto, quero descartar o cardápio inteiro da semana, para recomeçar do zero ou deixar a semana sem cardápio.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-27-r35 (2026-12-27) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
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
| `QRY-GetWeeklyMenu` | responde no `query-side` (projeção) | [GetWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/queries/GetWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-CARDAPIO-025` | **Descartar o cardápio:** "Mais ações" traz "Descartar o cardápio", que apaga o cardápio **da semana aberta**, em Rascunho ou Aprovado, para toda a família, depois de uma confirmação que diz a semana. **Não dá para desfazer.** A semana volta ao estado sem cardápio e outro pode ser criado, sem pedir para substituir. Vale na semana atual e nas futuras; semana passada é só consulta (`RN-ALI-CARDAPIO-011`). **Não mudam:** os cardápios das outras semanas, os registros do diário (que guardam os próprios valores) e a montagem guardada no aparelho (`RN-ALI-CARDAPIO-022`). **Lista de compras:** sai de "a comprar" o que só esse cardápio pedia; os comprados e os itens escritos ficam (`RN-ALI-COMPRAS-007`, `-008`). O cardápio descartado não aparece em "Repetir uma semana", e o guia de primeiro uso não volta (`RN-ALI-CARDAPIO-014`). Limpar e descartar são ações de membro adulto e pedem conexão (`RN-ALI-CARDAPIO-013`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-DESEMP-001](../../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md), [RNF-CQRS-CONS-002](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0050](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0050-geracao-do-cardapio-por-otimizacao-no-servico.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Descartar | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-cardapio-020.test.ts` |
| C02 Cancelar | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-cardapio-020.test.ts` |
| C03 O diário não muda | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-cardapio-020.test.ts` |
| C04 A lista de compras acompanha | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-cardapio-020.test.ts` |
| C05 Criar outro depois de descartar | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-cardapio-020.test.ts` |
| C06 Falha ao descartar | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-cardapio-020.test.ts` |
| C07 Sem permissão ou semana passada | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-cardapio-020.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-CARDAPIO-020] <título do cenário>`, para `grep -r RF-ALI-CARDAPIO-020 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/02-alimentacao/cardapio-semanal/RF-ALI-CARDAPIO-020.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-CARDAPIO-020 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-CARDAPIO-020` | `a8a81d05d344c66b` |
| Cenário | `A lista de compras acompanha` | `d2e291d8aabb6384` |
| Cenário | `Cancelar` | `f98ff5a8c7cb8e9a` |
| Cenário | `Criar outro depois de descartar` | `26a053e98100573d` |
| Cenário | `Descartar` | `29a33fbb155b8ebc` |
| Cenário | `Falha ao descartar` | `ff1712b09bca1b12` |
| Cenário | `O diário não muda` | `3530fa21e9b94d1c` |
| Cenário | `Sem permissão ou semana passada` | `e51b11faea7bdd79` |
| RN | `RN-ALI-CARDAPIO-025` | `e787a9f34d0b5ac5` |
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
