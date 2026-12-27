---
id: ESP-RF-ALI-RECEITA-012-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Implementar o ingrediente flexível na receita
rf: RF-ALI-RECEITA-012
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: c2611261a41de565
atualizado: 2026-12-25
---

# RF-ALI-RECEITA-012 · servico-alimentacao — Marcar um ingrediente como flexível

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-RECEITA-012](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario/README.md#rf-ali-receita-012--marcar-um-ingrediente-como-flexível) · capacidade `catalogo-de-receitas` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto, quero dizer quais ingredientes de uma receita podem mudar de quantidade, para que o cardápio ajuste o prato à meta de cada pessoa sem descaracterizar a receita.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-22-r20 (2026-12-23) |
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
| `CMD-CreateRecipe` | trata no `command-side` (handler + agregado + outbox) | [CreateRecipe.v1.json](../../../../codigo/contratos/nutrition/commands/CreateRecipe.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-UpdateRecipe` | trata no `command-side` (handler + agregado + outbox) | [UpdateRecipe.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateRecipe.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `QRY-GetRecipe` | responde no `query-side` (projeção) | [GetRecipe.v1.json](../../../../codigo/contratos/nutrition/queries/GetRecipe.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-RECEITA-014` | **Ingrediente flexível:** ao adicionar ou editar um ingrediente, o membro adulto pode marcá-lo como **flexível**: o cardápio pode aumentar ou diminuir a quantidade dele para chegar à meta de cada membro (`RN-ALI-CARDAPIO-017`). Vem **desmarcado**; uma receita pode ter nenhum, um ou vários. Só vale para ingrediente com calorias (o sal, por exemplo, não oferece a opção). A marca é da receita, não do alimento: o mesmo arroz pode ser flexível numa receita e fixo em outra. A quantidade escrita na receita continua sendo a referência, e as calorias e os macros por porção da receita (`RN-ALI-RECEITA-004`) não mudam com a marca. Marcar ou desmarcar vale como edição da receita: os cardápios existentes não mudam (`RN-ALI-RECEITA-006`). As receitas do app chegam à família sem ingrediente flexível (`RN-ALI-RECEITA-012`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-CONS-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Marcar como flexível | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-012.test.ts` |
| C02 Ingrediente novo vem fixo | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-012.test.ts` |
| C03 Desmarcar | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-012.test.ts` |
| C04 Ingrediente sem calorias | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-012.test.ts` |
| C05 Cardápio que já existe | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-012.test.ts` |
| C06 Receita trazida do app | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-012.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-RECEITA-012] <título do cenário>`, para `grep -r RF-ALI-RECEITA-012 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-RECEITA-012.md](../../../../06-qualidade/validacoes/02-alimentacao/catalogo-de-receitas/RF-ALI-RECEITA-012.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-RECEITA-012 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-RECEITA-012` | `d94b218f68a736c5` |
| Cenário | `Cardápio que já existe` | `46a54d760aafa427` |
| Cenário | `Desmarcar` | `18f63891eec0327a` |
| Cenário | `Ingrediente novo vem fixo` | `019ca2c2a01f33e7` |
| Cenário | `Ingrediente sem calorias` | `83522f2686693d70` |
| Cenário | `Marcar como flexível` | `e049ec95520278d3` |
| Cenário | `Receita trazida do app` | `1373e54f1e5eb92a` |
| RN | `RN-ALI-RECEITA-014` | `816f619703486d0f` |
| Contrato | `codigo/contratos/nutrition/commands/CreateRecipe.v1.json` | `2e1fd4831be42988` |
| Contrato | `codigo/contratos/nutrition/commands/UpdateRecipe.v1.json` | `7d2140c22bb5038a` |
| Contrato | `codigo/contratos/nutrition/queries/GetRecipe.v1.json` | `e66916f4f79d851e` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-22 | criada | gerada a partir do RF aprovado |
| 2026-12-23 | base alterada | Contrato `codigo/contratos/nutrition/commands/CreateRecipe.v1.json` (14214927→75b812f8); Contrato `codigo/contratos/nutrition/commands/UpdateRecipe.v1.json` (95ef1fbc→786d9afb); Contrato `codigo/contratos/nutrition/queries/GetRecipe.v1.json` (978db001→3128604c) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetRecipe.v1.json` (978db001→3128604c) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/commands/CreateRecipe.v1.json` (14214927→75b812f8); Contrato `codigo/contratos/nutrition/commands/UpdateRecipe.v1.json` (95ef1fbc→786d9afb) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/commands/CreateRecipe.v1.json` (75b812f8→2e1fd483); Contrato `codigo/contratos/nutrition/commands/UpdateRecipe.v1.json` (786d9afb→7d2140c2); Contrato `codigo/contratos/nutrition/queries/GetRecipe.v1.json` (3128604c→e66916f4) |
| 2026-12-24 | status a fazer → em implementação | Implementar o ingrediente flexível na receita |
| 2026-12-25 | status em implementação → implementada |  |
