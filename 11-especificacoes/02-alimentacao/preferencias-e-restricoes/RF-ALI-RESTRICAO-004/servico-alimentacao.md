---
id: ESP-RF-ALI-RESTRICAO-004-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Thread Implementar módulo de alimentação
rf: RF-ALI-RESTRICAO-004
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 311781b6f2e11d54
atualizado: 2026-12-25
---

# RF-ALI-RESTRICAO-004 · servico-alimentacao — Cardápio respeita as restrições de quem come

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-RESTRICAO-004](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes/historias-de-usuario/README.md#rf-ali-restricao-004--cardápio-respeita-as-restrições-de-quem-come) · capacidade `preferencias-e-restricoes` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como quem planeja o cardápio, quero que o app não proponha receitas que alguém da família não pode comer, para não ter que conferir cada refeição.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-12-r03 (2026-12-13) |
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
| `CMD-GenerateWeeklyMenu` | trata no `command-side` (handler + agregado + outbox) | [GenerateWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-RESTRICAO-004` | **Cardápio:** ao gerar, uma receita só entra numa refeição se for compatível com as restrições de **todos os membros que comem aquela refeição** (por padrão, todos os membros da família). Receita parcialmente informada entra, com o aviso de que faltam dados. As preferências pontuais de `RN-ALI-CARDAPIO-008` continuam valendo e se somam. |
| `RN-ALI-RESTRICAO-005` | Quando as restrições deixam receitas de menos, o app gera o melhor possível e avisa (`RN-ALI-CARDAPIO-007`), dizendo quais restrições mais limitaram. Troca manual por receita incompatível pede confirmação e nomeia o membro afetado. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-002](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0050](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0050-geracao-do-cardapio-por-otimizacao-no-servico.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Receita com alérgeno fica de fora | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-restricao-004.test.ts` |
| C02 Dieta de um membro | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-restricao-004.test.ts` |
| C03 Poucas receitas compatíveis | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-restricao-004.test.ts` |
| C04 Troca manual de receita | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-restricao-004.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-RESTRICAO-004] <título do cenário>`, para `grep -r RF-ALI-RESTRICAO-004 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-RESTRICAO-004.md](../../../../06-qualidade/validacoes/02-alimentacao/preferencias-e-restricoes/RF-ALI-RESTRICAO-004.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-RESTRICAO-004 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-RESTRICAO-004` | `7750a392223a7656` |
| Cenário | `Dieta de um membro` | `be2fb4b9e2ead150` |
| Cenário | `Poucas receitas compatíveis` | `787f33ca957d9d0d` |
| Cenário | `Receita com alérgeno fica de fora` | `a28469371f2917ac` |
| Cenário | `Troca manual de receita` | `d0bc066e5b2038b2` |
| RN | `RN-ALI-RESTRICAO-004` | `a3ac75127e827f05` |
| RN | `RN-ALI-RESTRICAO-005` | `cab1be7c239b0a6e` |
| Contrato | `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` | `3a8813e230071cd8` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | status a fazer → em implementação | Thread Implementar módulo de alimentação |
| 2026-12-14 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` (ba89d172→3b1200bd) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` (3b1200bd→ef9f23e8) |
| 2026-12-25 | base alterada | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` (ef9f23e8→3a8813e2) |
| 2026-12-25 | status a atualizar → implementada |  |
