---
id: ESP-RF-ALI-ALIMENTO-021-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Definir porções no alimento composto
rf: RF-ALI-ALIMENTO-021
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 2520ff634cb79100
atualizado: 2026-12-25
---

# RF-ALI-ALIMENTO-021 · servico-alimentacao — Dividir o alimento composto em porções

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-ALIMENTO-021](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-021--dividir-o-alimento-composto-em-porções) · capacidade `catalogo-de-alimentos` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto, quero dizer quantas porções rende o que preparei com os ingredientes, para registrar a porção que comi em vez da panela inteira.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-25-r30 (2026-12-25) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |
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
| `CMD-CreateCompositeFood` | trata no `command-side` (handler + agregado + outbox) | [CreateCompositeFood.v1.json](../../../../codigo/contratos/nutrition/commands/CreateCompositeFood.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-UpdateCompositeFood` | trata no `command-side` (handler + agregado + outbox) | [UpdateCompositeFood.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateCompositeFood.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetFood` | responde no `query-side` (projeção) | [GetFood.v1.json](../../../../codigo/contratos/nutrition/queries/GetFood.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-ALIMENTO-023` | **Porções do alimento composto** (completa a `RN-ALI-ALIMENTO-020`): a pessoa diz quantas porções os ingredientes rendem, em **Rende (porções)**, de 1 a 50, só número inteiro, como nas receitas (`RN-ALI-RECEITA-002`). O campo vem com **1**, e com 1 a porção é a soma dos ingredientes, como na `RN-ALI-ALIMENTO-020`. Com mais de 1, a **porção** é essa soma dividida pelo número de porções: o peso, as calorias, os macros e os outros nutrientes. O nome da porção dá nome a **uma** porção, e ela é a medida padrão do alimento; os valores por 100 g não mudam com o número de porções. O limite de 5 kg vale para uma porção, não para a panela inteira. Mudar o número de porções vale como editar o alimento: a medida padrão passa a ter o peso novo, e as receitas, os outros compostos e os alimentos do dia a dia que usam essa medida são recalculados; os registros do diário já feitos e os cardápios que já existem ficam como estavam. No cardápio e na lista de compras, uma porção conta só a parte dela de cada ingrediente. Os compostos cadastrados antes desta regra rendem 1 porção. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-DESEMP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0046](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0046-catalogo-base-de-alimentos-fontes-e-licencas.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Panela dividida em porções | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-021.test.ts` |
| C02 Registrar uma porção no diário | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-021.test.ts` |
| C03 Uma porção quando nada é informado | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-021.test.ts` |
| C04 Mudar as porções de um alimento que já existe | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-021.test.ts` |
| C05 Número de porções inválido | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-021.test.ts` |
| C06 Só a parte da porção na lista de compras | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-021.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-ALIMENTO-021] <título do cenário>`, para `grep -r RF-ALI-ALIMENTO-021 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-ALIMENTO-021.md](../../../../06-qualidade/validacoes/02-alimentacao/catalogo-de-alimentos/RF-ALI-ALIMENTO-021.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-ALIMENTO-021 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-ALIMENTO-021` | `95b06425c92ca68d` |
| Cenário | `Mudar as porções de um alimento que já existe` | `bae57f26c8c3eba3` |
| Cenário | `Número de porções inválido` | `bc8e4b859295999c` |
| Cenário | `Panela dividida em porções` | `4de5dcade150163f` |
| Cenário | `Registrar uma porção no diário` | `60de922617e7a6b7` |
| Cenário | `Só a parte da porção na lista de compras` | `42764152571fec5e` |
| Cenário | `Uma porção quando nada é informado` | `c855afa3b56e6d1a` |
| RN | `RN-ALI-ALIMENTO-023` | `c4f6e4145675ed4c` |
| Contrato | `codigo/contratos/nutrition/commands/CreateCompositeFood.v1.json` | `6bfc0beff2ed4542` |
| Contrato | `codigo/contratos/nutrition/commands/UpdateCompositeFood.v1.json` | `683d21d668c19c25` |
| Contrato | `codigo/contratos/nutrition/queries/GetFood.v1.json` | `26b293bf63b451fd` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-25 | criada | gerada a partir do RF aprovado |
| 2026-12-25 | status a fazer → em implementação | Definir porções no alimento composto |
| 2026-12-25 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/commands/CreateCompositeFood.v1.json` (cd133b7c→6bfc0bef); Contrato `codigo/contratos/nutrition/commands/UpdateCompositeFood.v1.json` (28d1b8e2→683d21d6); Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (c549be9b→26b293bf) |
| 2026-12-25 | status a atualizar → implementada |  |
