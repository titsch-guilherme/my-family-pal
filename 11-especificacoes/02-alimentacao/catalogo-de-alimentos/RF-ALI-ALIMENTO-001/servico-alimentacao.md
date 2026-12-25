---
id: ESP-RF-ALI-ALIMENTO-001-servico-alimentacao
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: thread Implementar módulo de alimentação
rf: RF-ALI-ALIMENTO-001
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: dfb9664b88d7f942
atualizado: 2026-12-24
---

# RF-ALI-ALIMENTO-001 · servico-alimentacao — Buscar alimento por nome

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-ALIMENTO-001](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-001--buscar-alimento-por-nome) · capacidade `catalogo-de-alimentos` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto, quero buscar um alimento digitando o nome, para usá-lo em uma receita ou conferir seus valores.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ⛔ | aprovado e alterado depois |
| Auditoria de prontidão do RF | ⛔ | Requisito aprovado: aprovado em 2026-12-19-r18 e alterado depois: aprovação invalidada; `reabrir --propagar` volta o status (doc: `aprovado`).; Telas aprovadas: Alimentos (alterada depois da aprovação) |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-12 |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-SearchFoods` | responde no `query-side` (projeção) | [SearchFoods.v1.json](../../../../codigo/contratos/nutrition/queries/SearchFoods.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-ALIMENTO-001` | O **catálogo base** é mantido só por operadores. Para as famílias é somente leitura. Um item desativado deixa de aparecer nas buscas, mas continua válido em alimentos da família e receitas que já o usam. |
| `RN-ALI-ALIMENTO-007` | A busca por nome ignora maiúsculas e acentos, exige ao menos 2 caracteres, procura em nome e marca, mostra a origem de cada item e lista primeiro os da família. Os itens do catálogo base vêm por relevância (a palavra no começo do nome pesa mais, palavra inteira antes de começo de palavra; papinhas, fast food e pratos de restaurante descem, sem sumir) e a busca tolera erro de digitação em palavras com mais de 4 letras. No idioma pt-BR, a busca procura no nome em português do item base e usa o nome em inglês como sinônimo; o item aparece com o nome no idioma do app. |
| `RN-ALI-ALIMENTO-012` | **Catálogo base inicial dos EUA:** o catálogo base começa com alimentos do mercado americano (fonte candidata: USDA FoodData Central para alimentos genéricos e Open Food Facts para produtos com código de barras; a escolha final e a licença seguem em `ALI-P-12` e na arquitetura). Nomes e textos do catálogo ficam em en-US inicialmente; a internacionalização da interface é tratada em `02-requisitos-nao-funcionais/01-sistema/internacionalizacao`. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-DESEMP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0020](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0020-persistencia-dynamodb-tabela-por-servico.md) (aprovado), [ADR-0046](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0046-catalogo-base-de-alimentos-fontes-e-licencas.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Busca encontra itens do catálogo base e da família | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-001.test.ts` |
| C02 Busca sem resultado | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-001.test.ts` |
| C03 Busca curta demais | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-001.test.ts` |
| C04 Favoritos primeiro no Adicionar alimento (decidido em 2026-12-18, DEC-742) | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-alimento-001.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-ALIMENTO-001] <título do cenário>`, para `grep -r RF-ALI-ALIMENTO-001 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-ALIMENTO-001.md](../../../../06-qualidade/validacoes/02-alimentacao/catalogo-de-alimentos/RF-ALI-ALIMENTO-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-ALIMENTO-001 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-ALIMENTO-001` | `a3b393f6f190d25c` |
| Cenário | `Busca curta demais` | `651d5ab7c64f10f7` |
| Cenário | `Busca encontra itens do catálogo base e da família` | `e5df137646406fdc` |
| Cenário | `Busca sem resultado` | `60afebe51f0e1275` |
| Cenário | `Favoritos primeiro no Adicionar alimento (decidido em 2026-12-18, DEC-742)` | `086954eadce66116` |
| RN | `RN-ALI-ALIMENTO-001` | `7eb8e5bff4fed9cd` |
| RN | `RN-ALI-ALIMENTO-007` | `c708f7431c9453f6` |
| RN | `RN-ALI-ALIMENTO-012` | `e28eee5fdee080a2` |
| Contrato | `codigo/contratos/nutrition/queries/SearchFoods.v1.json` | `a656e74fefed95c9` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Cenário `Busca sem resultado` (b3ddce2f→60afebe5); Contrato `codigo/contratos/nutrition/queries/SearchFoods.v1.json` (54c91a0e→b917e689) |
| 2026-12-13 | status a fazer → em implementação | thread Implementar módulo de alimentação |
| 2026-12-13 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/queries/SearchFoods.v1.json` (b917e689→4e589120) |
| 2026-12-13 | status a atualizar → em implementação | thread Implementar módulo de alimentação |
| 2026-12-22 | base alterada; status em implementação → a atualizar | Cenário `Favoritos primeiro no Adicionar alimento (decidido em 2026-12-18, DEC-742)` (novo); RF `RF-ALI-ALIMENTO-001` (9922dc28→a3b393f6) |
| 2026-12-23 | base alterada | Contrato `codigo/contratos/nutrition/queries/SearchFoods.v1.json` (4e589120→a656e74f); RN `RN-ALI-ALIMENTO-007` (98c21af4→c708f743) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/queries/SearchFoods.v1.json` (4e589120→7c04ec88) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/queries/SearchFoods.v1.json` (7c04ec88→a656e74f) |
| 2026-12-24 | base alterada | Cenário `Favoritos primeiro no Adicionar alimento (decidido em 2026-12-18, DEC-742)` (b903ba2a→086954ea) |
