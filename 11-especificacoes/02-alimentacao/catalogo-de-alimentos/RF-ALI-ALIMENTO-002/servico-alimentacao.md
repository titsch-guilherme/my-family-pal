---
id: ESP-RF-ALI-ALIMENTO-002-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-ALI-ALIMENTO-002
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: cfea270c949d8ef6
atualizado: 2026-12-26
---

# RF-ALI-ALIMENTO-002 · servico-alimentacao — Buscar alimento por código de barras

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-ALIMENTO-002](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-002--buscar-alimento-por-código-de-barras) · capacidade `catalogo-de-alimentos` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto, quero apontar a câmera para o código de barras de uma embalagem, ou digitá-lo, para encontrar o alimento sem digitar nome e valores.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-12-r02 (2026-12-12) |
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
| `QRY-LookupFoodByBarcode` | responde no `query-side` (projeção) | [LookupFoodByBarcode.v1.json](../../../../codigo/contratos/nutrition/queries/LookupFoodByBarcode.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-ALIMENTO-006` | **Código de barras:** de 8 a 14 dígitos (formatos EAN-8, UPC-A, EAN-13 e GTIN-14). O dígito verificador é conferido nos itens carregados das fontes, e o item com o dígito errado fica fora. No código lido ou digitado pela família vale só o tamanho, porque a loja também imprime códigos próprios. Único no catálogo base e único no catálogo de cada família. A busca por código procura primeiro no catálogo da família e depois no base. |
| `RN-ALI-ALIMENTO-008` | A leitura do código pela câmera depende de permissão do sistema; sem ela, o código pode ser digitado. O produto não encontrado leva ao cadastro com o código preenchido. [sugestão ALI-P-12]: o produto cadastrado pode ser sugerido ao catálogo base (fila de revisão do operador). |
| `RN-ALI-ALIMENTO-012` | **Catálogo base inicial dos EUA:** o catálogo base começa com alimentos do mercado americano (fonte candidata: USDA FoodData Central para alimentos genéricos e Open Food Facts para produtos com código de barras; a escolha final e a licença seguem em `ALI-P-12` e na arquitetura). Nomes e textos do catálogo ficam em en-US inicialmente; a internacionalização da interface é tratada em `02-requisitos-nao-funcionais/01-sistema/internacionalizacao`. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-DESEMP-009](../../../../02-requisitos-nao-funcionais/01-sistema/desempenho/README.md), [RNF-DISP-005](../../../../02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0020](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0020-persistencia-dynamodb-tabela-por-servico.md) (aprovado), [ADR-0046](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0046-catalogo-base-de-alimentos-fontes-e-licencas.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado), [ADR-0048](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0048-leitor-de-codigo-de-barras.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Produto encontrado pela câmera | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-002.test.ts` |
| C02 Código digitado | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-002.test.ts` |
| C03 Acesso à câmera negado | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-002.test.ts` |
| C04 Código inválido | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-002.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-ALIMENTO-002] <título do cenário>`, para `grep -r RF-ALI-ALIMENTO-002 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-ALIMENTO-002.md](../../../../06-qualidade/validacoes/02-alimentacao/catalogo-de-alimentos/RF-ALI-ALIMENTO-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-ALIMENTO-002 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-ALIMENTO-002` | `353e8daf0e55e2da` |
| Cenário | `Acesso à câmera negado` | `78826813aea19329` |
| Cenário | `Código digitado` | `06af8b3c8bbe8c03` |
| Cenário | `Código inválido` | `5068e1b24567a326` |
| Cenário | `Produto encontrado pela câmera` | `82494969c1b8851f` |
| RN | `RN-ALI-ALIMENTO-006` | `8d33bf3954ceab8f` |
| RN | `RN-ALI-ALIMENTO-008` | `947745bb1e41f6d5` |
| RN | `RN-ALI-ALIMENTO-012` | `e28eee5fdee080a2` |
| Contrato | `codigo/contratos/nutrition/queries/LookupFoodByBarcode.v1.json` | `986eab8274f2b607` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-23 | base alterada | Contrato `codigo/contratos/nutrition/queries/LookupFoodByBarcode.v1.json` (92e08ab3→986eab82) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/queries/LookupFoodByBarcode.v1.json` (92e08ab3→986eab82) |
| 2026-12-25 | status a fazer → implementada |  |
| 2026-12-26 | base alterada; status implementada → a atualizar | RN `RN-ALI-ALIMENTO-006` (a1cfa03a→8d33bf39) |
| 2026-12-26 | status a atualizar → implementada |  |
