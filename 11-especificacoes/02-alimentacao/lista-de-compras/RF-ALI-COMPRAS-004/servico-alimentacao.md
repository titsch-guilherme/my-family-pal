---
id: ESP-RF-ALI-COMPRAS-004-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-ALI-COMPRAS-004
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 44bc7e5e791d4cb9
atualizado: 2026-12-25
---

# RF-ALI-COMPRAS-004 · servico-alimentacao — Adicionar, editar e remover um item

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-COMPRAS-004](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/historias-de-usuario/README.md#rf-ali-compras-004--adicionar-editar-e-remover-um-item) · capacidade `lista-de-compras` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro da família, quero escrever, corrigir e apagar itens direto na lista, para anotar qualquer coisa da casa, não só o que vem do cardápio.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-24-r22 (2026-12-24) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 5 publicados |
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
| `CMD-AddShoppingItems` | trata no `command-side` (handler + agregado + outbox) | [AddShoppingItems.v1.json](../../../../codigo/contratos/nutrition/commands/AddShoppingItems.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-UpdateShoppingItem` | trata no `command-side` (handler + agregado + outbox) | [UpdateShoppingItem.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateShoppingItem.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-RemoveShoppingItem` | trata no `command-side` (handler + agregado + outbox) | [RemoveShoppingItem.v1.json](../../../../codigo/contratos/nutrition/commands/RemoveShoppingItem.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-RestoreShoppingItems` | trata no `command-side` (handler + agregado + outbox) | [RestoreShoppingItems.v1.json](../../../../codigo/contratos/nutrition/commands/RestoreShoppingItems.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `EVT-ShoppingListUpdated` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [ShoppingListUpdated.v1.json](../../../../codigo/contratos/nutrition/events/ShoppingListUpdated.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-COMPRAS-002` | **Dois tipos de item, com a mesma aparência.** O **item do cardápio** é um alimento com a quantidade ao lado, calculada pelo app. O **item escrito** é um texto livre de 1 a 120 caracteres; se a pessoa quer uma quantidade, escreve no texto ("Leite 2 L"). Confirmar no teclado ou sair do campo salva. O app não tenta ligar um item escrito a um alimento, então "Frango" escrito e "Peito de frango" do cardápio são duas linhas. |
| `RN-ALI-COMPRAS-008` | **O que a pessoa mexeu é dela:** o item do cardápio **removido** ("já tenho em casa") não volta naquela semana, mesmo que o cardápio mude. O item do cardápio **editado** vira item escrito, com o texto que a pessoa deixou, e o app não o altera nem traz o alimento de novo naquela semana. Na semana seguinte, o alimento volta a entrar normalmente. |
| `RN-ALI-COMPRAS-016` | **Limite:** até 300 itens a comprar. No limite, "Adicionar item" explica que é preciso comprar ou remover algo; os itens do cardápio entram mesmo assim. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/lista-de-compras/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-DESEMP-002](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md), [RNF-PRIV-002](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Adicionar vários itens seguidos | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-004.test.ts` |
| C02 Texto vazio | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-004.test.ts` |
| C03 Editar um item escrito | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-004.test.ts` |
| C04 Editar um item do cardápio | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-004.test.ts` |
| C05 Remover e desfazer | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-004.test.ts` |
| C06 Lista no limite | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-compras-004.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-COMPRAS-004] <título do cenário>`, para `grep -r RF-ALI-COMPRAS-004 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-COMPRAS-004.md](../../../../06-qualidade/validacoes/02-alimentacao/lista-de-compras/RF-ALI-COMPRAS-004.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-COMPRAS-004 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-COMPRAS-004` | `93db14d65ddff93a` |
| Cenário | `Adicionar vários itens seguidos` | `c72ab68e1e38435b` |
| Cenário | `Editar um item do cardápio` | `2ff5221805720d2c` |
| Cenário | `Editar um item escrito` | `83b913c8d22c288a` |
| Cenário | `Lista no limite` | `1d599612450a5579` |
| Cenário | `Remover e desfazer` | `ae7b148ee3cacb15` |
| Cenário | `Texto vazio` | `8d1fc86de49956a5` |
| RN | `RN-ALI-COMPRAS-002` | `a6960a7de0e4ac08` |
| RN | `RN-ALI-COMPRAS-008` | `713d2d97052de5fd` |
| RN | `RN-ALI-COMPRAS-016` | `0b455d403e4492d2` |
| Contrato | `codigo/contratos/nutrition/commands/AddShoppingItems.v1.json` | `94032edf0395443f` |
| Contrato | `codigo/contratos/nutrition/commands/RemoveShoppingItem.v1.json` | `2f5ae4beaaa7058d` |
| Contrato | `codigo/contratos/nutrition/commands/RestoreShoppingItems.v1.json` | `b682459e0f1d862a` |
| Contrato | `codigo/contratos/nutrition/commands/UpdateShoppingItem.v1.json` | `37648dba0636948a` |
| Contrato | `codigo/contratos/nutrition/events/ShoppingListUpdated.v1.json` | `f18338984d67ae87` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | status a fazer → implementada |  |
| 2026-12-24 | status implementada → em implementação |  |
| 2026-12-25 | status em implementação → implementada |  |
