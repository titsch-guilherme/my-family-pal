---
id: ESP-RF-ALI-ALIMENTO-018-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Fazer os itens da alimentação da lista
rf: RF-ALI-ALIMENTO-018
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 421fde31a168d28f
atualizado: 2026-12-26
---

# RF-ALI-ALIMENTO-018 · servico-alimentacao — Cadastrar alimento composto

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-ALIMENTO-018](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-018--cadastrar-alimento-composto) · capacidade `catalogo-de-alimentos` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto, quero montar um alimento a partir de outros alimentos, para registrar de uma vez o que preparo sempre igual (o café com leite, a vitamina) sem fazer a conta dos valores.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-19-r19 (2026-12-19) |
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
| `RN-ALI-ALIMENTO-020` | **Alimento composto:** um alimento da família feito de outros alimentos (da família, do catálogo base ou outros compostos, sem ciclo), cada um com a quantidade numa medida dele, como os ingredientes de uma receita (`RN-ALI-RECEITA-003`). A **porção** é a soma dos ingredientes, com um nome dado pela pessoa ("1 xícara"); mL contam como g. Calorias, macros e os outros nutrientes da porção são a soma dos ingredientes e o app os guarda por 100 g, como no cadastro por porção (`RN-ALI-ALIMENTO-018`). Precisa de ao menos 1 ingrediente. Alérgenos e dietas vêm dos ingredientes (`RN-ALI-RESTRICAO-003`). Editar um ingrediente recalcula o composto; os registros do diário já feitos guardam os valores do momento do registro. Na busca, no diário e nos alimentos do dia a dia (`RN-ALI-MACRO-017`) o composto se comporta como um alimento da família; nas refeições geradas do cardápio ele entra pelas refeições marcadas nele, como qualquer alimento (`RN-ALI-ALIMENTO-021`). |
| `RN-ALI-ALIMENTO-021` | **Refeições do alimento no cardápio:** a família marca em quais refeições um alimento pode entrar quando o cardápio é gerado, com os mesmos grupos das receitas (`RN-ALI-RECEITA-002`, `RN-ALI-CARDAPIO-003`): **Café da manhã**, **Almoço e jantar** e **Lanches**. Vale para os alimentos do catálogo base, os da família e os compostos (`RN-ALI-ALIMENTO-020`). A marcação é da família: no catálogo base ela não altera o alimento nem o copia para a família. Sem nenhuma marcada (o padrão), o alimento não entra no cardápio gerado, só no diário. No cardápio, o alimento marcado entra como uma receita de 1 porção, a medida padrão do alimento (`RN-ALI-ALIMENTO-013`), com as porções de cada membro calculadas pela `RN-ALI-CARDAPIO-004` e o mesmo limite de 2 vezes por semana (`RN-ALI-CARDAPIO-006`). Alérgenos e dietas do alimento valem como os de uma receita (`RN-ALI-RESTRICAO-003`). Quem marca é qualquer membro adulto; dependente com conta só vê. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-DESEMP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0046](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0046-catalogo-base-de-alimentos-fontes-e-licencas.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Valores pelos ingredientes | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-018.test.ts` |
| C02 Aparece na busca do diário | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-018.test.ts` |
| C03 Entra no cardápio no café da manhã e nos lanches | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-018.test.ts` |
| C04 Entra no cardápio como alimento do dia a dia | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-018.test.ts` |
| C05 Ingrediente editado | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-018.test.ts` |
| C06 Sem ingredientes | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-018.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-ALIMENTO-018] <título do cenário>`, para `grep -r RF-ALI-ALIMENTO-018 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-ALIMENTO-018.md](../../../../06-qualidade/validacoes/02-alimentacao/catalogo-de-alimentos/RF-ALI-ALIMENTO-018.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-ALIMENTO-018 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-ALIMENTO-018` | `7ebaea6b4804cb26` |
| Cenário | `Aparece na busca do diário` | `0dd85c1d0115cc60` |
| Cenário | `Entra no cardápio como alimento do dia a dia` | `15758962c18e8110` |
| Cenário | `Entra no cardápio no café da manhã e nos lanches` | `dfafe228c312cf09` |
| Cenário | `Ingrediente editado` | `63c752f39d9ba3b9` |
| Cenário | `Sem ingredientes` | `6925697bb003083c` |
| Cenário | `Valores pelos ingredientes` | `ac0ddd29534622ff` |
| RN | `RN-ALI-ALIMENTO-020` | `258b354a9c023fad` |
| RN | `RN-ALI-ALIMENTO-021` | `150df074b350ce06` |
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
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/commands/CreateCompositeFood.v1.json` (novo); Contrato `codigo/contratos/nutrition/commands/UpdateCompositeFood.v1.json` (novo); Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (novo) |
| 2026-12-24 | status a fazer → em implementação | Fazer os itens da alimentação da lista |
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (03cf7f9e→2a65da75) |
| 2026-12-24 | status a atualizar → implementada |  |
| 2026-12-24 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/nutrition/commands/CreateCompositeFood.v1.json` (aedf88d3→cd133b7c); Contrato `codigo/contratos/nutrition/commands/UpdateCompositeFood.v1.json` (e9ad2884→28d1b8e2); Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (2a65da75→73d0541b) |
| 2026-12-24 | status a atualizar → implementada |  |
| 2026-12-25 | base alterada; status implementada → a atualizar | RN `RN-ALI-ALIMENTO-020` (novo); RN `RN-ALI-ALIMENTO-021` (novo) |
| 2026-12-25 | status a atualizar → implementada |  |
| 2026-12-25 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (73d0541b→486cb941) |
| 2026-12-25 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (486cb941→c549be9b) |
| 2026-12-25 | status a atualizar → implementada |  |
| 2026-12-26 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/nutrition/commands/CreateCompositeFood.v1.json` (cd133b7c→6bfc0bef); Contrato `codigo/contratos/nutrition/commands/UpdateCompositeFood.v1.json` (28d1b8e2→683d21d6); Contrato `codigo/contratos/nutrition/queries/GetFood.v1.json` (c549be9b→26b293bf) |
| 2026-12-26 | status a atualizar → implementada |  |
