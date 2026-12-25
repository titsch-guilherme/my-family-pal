---
id: ESP-RF-IDF-SOBRE-005-servico-alimentacao
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-IDF-SOBRE-005
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [servico-alimentacao]
base: 406ccfecc5af24cc
atualizado: 2026-12-25
---

# RF-IDF-SOBRE-005 · servico-alimentacao — Atribuições de dados e conteúdo

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-SOBRE-005](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario/README.md#rf-idf-sobre-005--atribuições-de-dados-e-conteúdo) · capacidade `sobre-o-app` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como usuário, quero saber de onde vêm os dados nutricionais do catálogo, para confiar na informação; como equipe do produto, quero cumprir as atribuições exigidas pelas fontes.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ⛔ | aprovado e alterado depois |
| Auditoria de prontidão do RF | ⛔ | Requisito aprovado: aprovado em 2026-12-13-r13 e alterado depois: aprovação invalidada; `reabrir --propagar` volta o status (doc: `aprovado`).; Sem sugestão a confirmar: IDF-P-39; Casos de teste com camada: aprovado em 2026-12-13-r19 e alterado depois: aprovação invalidada; `reabrir --propagar` volta o status (Unitário 2, Mockado 2, Screenshot 5, E2E 4); Telas aprovadas: SobreApp (alterada depois da aprovação) |
| Perguntas em aberto ligadas ao RF | ⛔ | abertas: IDF-P-39 |

**Bloqueada:** resolva os itens ⛔ antes de começar.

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
| `RN-IDF-SOBRE-006` | A seção "Dados e conteúdo" lista **cada fonte externa** que tem itens no catálogo base de prod (hoje Open Food Facts, sob ODbL e Database Contents License, e USDA FoodData Central, CC0 1.0), com o texto de atribuição, o link da fonte e o link da licença. Fonte nova ganha atribuição antes de os itens chegarem a prod. A atribuição no detalhe do alimento continua no módulo 02 (ADR-0046). Os textos de atribuição ficam no catálogo de textos; os nomes das fontes não se traduzem. |
| `RN-IDF-SOBRE-008` | Perguntas frequentes e licenças funcionam sem conexão (conteúdo empacotado). Só os links externos (termos, política, fonte e licença de dados, e-mail de suporte) dependem de conexão; sem ela, seguem `RF-APP-DADOS-004`. |
| `RN-IDF-SOBRE-009` | **Cópia aberta do Open Food Facts:** (a) o cartão da fonte tem o link "Baixar os dados", que baixa um arquivo público com os produtos do Open Food Facts como estão no nosso catálogo, inclusive as correções da equipe. (b) O arquivo é um só, com endereço fixo e igual em todos os ambientes, sem conta, cadastro nem custo, e traz dentro o nome da fonte, a licença (ODbL) e o link dela. (c) Ele nunca leva dado de família: nem as cópias que as famílias editaram, nem o que elas registraram. (d) É refeito a cada versão nova da carga, antes de ela chegar a prod, e uma vez por mês quando a equipe corrigiu algum produto [sugestão IDF-P-39]. (e) O link só entra numa versão do app publicada em prod com o arquivo já no ar. O USDA FoodData Central é de domínio público e não pede cópia aberta. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0046](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0046-catalogo-base-de-alimentos-fontes-e-licencas.md) (aprovado), [ADR-0074](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0074-cargas-de-dados-como-artefato-aplicado-no-deploy.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Seção de dados acima das bibliotecas | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-idf-sobre-005.test.ts` |
| C02 Open Food Facts | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-idf-sobre-005.test.ts` |
| C03 USDA FoodData Central | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-idf-sobre-005.test.ts` |
| C04 Links externos | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-idf-sobre-005.test.ts` |
| C05 Nova fonte de dados | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-idf-sobre-005.test.ts` |
| C06 Baixar a cópia aberta | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-idf-sobre-005.test.ts` |
| C07 A cópia aberta acompanha o catálogo | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-idf-sobre-005.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-SOBRE-005] <título do cenário>`, para `grep -r RF-IDF-SOBRE-005 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-SOBRE-005.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/sobre-o-app/RF-IDF-SOBRE-005.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-SOBRE-005 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-SOBRE-005` | `b26ed0e657e6c05a` |
| Cenário | `A cópia aberta acompanha o catálogo` | `7c218b37780f3961` |
| Cenário | `Baixar a cópia aberta` | `fb2fcba204cef94a` |
| Cenário | `Links externos` | `de8af591fcbbc539` |
| Cenário | `Nova fonte de dados` | `918a5c98826c1820` |
| Cenário | `Open Food Facts` | `29b5e5ef0fd04ffb` |
| Cenário | `Seção de dados acima das bibliotecas` | `a7c0057b53140229` |
| Cenário | `USDA FoodData Central` | `c8d6cc7b711419e9` |
| RN | `RN-IDF-SOBRE-006` | `2ccc00dc9bb75e4c` |
| RN | `RN-IDF-SOBRE-008` | `6b02687032a6f7a8` |
| RN | `RN-IDF-SOBRE-009` | `e5aea0f0d05f2d89` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-25 | criada | gerada a partir do RF aprovado |
| 2026-12-25 | base alterada | RN `RN-IDF-SOBRE-008` (8b87cd02→6b026870) |
