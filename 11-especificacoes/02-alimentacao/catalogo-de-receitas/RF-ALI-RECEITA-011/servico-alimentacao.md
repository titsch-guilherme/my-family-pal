---
id: ESP-RF-ALI-RECEITA-011-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-ALI-RECEITA-011
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 9b5be66dca04930e
atualizado: 2026-12-24
---

# RF-ALI-RECEITA-011 · servico-alimentacao — Gerar o catálogo base de receitas e aplicá-lo no deploy

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-RECEITA-011](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario/README.md#rf-ali-receita-011--gerar-o-catálogo-base-de-receitas-e-aplicá-lo-no-deploy) · capacidade `catalogo-de-receitas` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como equipe do produto, quero gerar o catálogo base de receitas a partir da planilha do responsável e aplicá-lo pelo deploy, para as famílias terem receitas prontas desde a primeira versão.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-19-r19 (2026-12-19) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: —.

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-RECEITA-011` | **Receitas do app (catálogo base de receitas):** mantidas só pela equipe do produto; para as famílias são somente leitura, como o catálogo base de alimentos (`RN-ALI-ALIMENTO-001`). Cada receita tem só **nome genérico do prato** (sem marca), **rendimento**, **refeições em que se aplica** e **ingredientes com quantidade**, cada um ligado a um alimento do catálogo base; sem modo de preparo, tempo nem foto (DEC-521). O endereço da receita original é um dado interno, que nunca aparece no app nem no assistente. Valores por porção calculados como numa receita da família (`RN-ALI-RECEITA-010`). As receitas do app **não entram no cardápio** enquanto não forem adicionadas à família (`RN-ALI-CARDAPIO-006`) e aparecem em Receitas no filtro "Do app", com o mesmo filtro de refeição. |
| `RN-ALI-RECEITA-013` | **Carga do catálogo base de receitas:** um script gera o artefato `catalogo-base-de-receitas` a partir da planilha do responsável (fora do repositório, DEC-521), depois de aplicada a carga de alimentos (`RN-ALI-ALIMENTO-019`). Cada ingrediente é ligado a um alimento do catálogo base, com a quantidade e a medida convertidas (xícara, colher, unidade, dente para gramas ou mL); o ingrediente que não casa com nenhum alimento e a receita com algum ingrediente sem par ficam numa **lista para revisão** e não entram. As refeições de cada receita vêm das abas de planejamento da planilha (onde o prato aparece: café da manhã, almoço, jantar); sem planejamento, almoço e jantar. O artefato é aplicado pelo deploy como o de alimentos (ADR-0074): idempotente, a versão nova inativa o que saiu sem apagar e não mexe nas cópias das famílias. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-DESEMP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado), [ADR-0074](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0074-cargas-de-dados-como-artefato-aplicado-no-deploy.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Gerar o artefato | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-011.test.ts` |
| C02 Ingrediente sem par | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-011.test.ts` |
| C03 Refeições pela planilha | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-011.test.ts` |
| C04 Carga aplicada no deploy | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-011.test.ts` |
| C05 Versão nova sem uma receita | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-receita-011.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-RECEITA-011] <título do cenário>`, para `grep -r RF-ALI-RECEITA-011 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-RECEITA-011.md](../../../../06-qualidade/validacoes/02-alimentacao/catalogo-de-receitas/RF-ALI-RECEITA-011.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-RECEITA-011 --componentes ali`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-RECEITA-011` | `b86e4d9156fbdec0` |
| Cenário | `Carga aplicada no deploy` | `497fca18142a08bd` |
| Cenário | `Gerar o artefato` | `4e241722bac55d37` |
| Cenário | `Ingrediente sem par` | `d7379cfc10d60981` |
| Cenário | `Refeições pela planilha` | `c857a35c76ae3be1` |
| Cenário | `Versão nova sem uma receita` | `0733a64db1f9b781` |
| RN | `RN-ALI-RECEITA-011` | `e891117b37373a08` |
| RN | `RN-ALI-RECEITA-013` | `daf04ec072c74ae2` |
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
| 2026-12-24 | status implementada → implementada |  |
