---
id: ESP-RF-IDF-TESTE-001-servico-identidade-familia
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-TESTE-001
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [servico-identidade-familia]
base: e97c9bfb71025fd6
atualizado: 2026-12-13
---

# RF-IDF-TESTE-001 · servico-identidade-familia — Criar conta de teste por API

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-TESTE-001](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario/README.md#rf-idf-teste-001--criar-conta-de-teste-por-api) · capacidade `login-de-teste` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como teste automatizado, quero criar uma conta nova e vazia antes de abrir o app, para que cada jornada comece do zero, sem depender de dados deixados por outra execução.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r17 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-identidade-familia family` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-identidade-familia/` (gerado); rota base `/api/family`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-identidade-familia](../../../../04-componentes/servicos-cqrs/servico-identidade-familia/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-CreateTestAccount` | trata no `command-side` (handler + agregado + outbox) | [CreateTestAccount.v1.json](../../../../codigo/contratos/family/commands/CreateTestAccount.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-TESTE-001` | Conta de teste só nasce por `CMD-CreateTestAccount`, **já com o e-mail confirmado** (não passa por `RF-IDF-SENHA-002`). O cadastro pela tela (`RF-IDF-SENHA-001`) não cria conta de teste: o domínio de teste é recusado lá (`RN-IDF-SENHA-012`). |
| `RN-IDF-TESTE-002` | O e-mail é **gerado pelo servidor** (`e2e-<id único>@e2e.my-family-pal.test`); quem chama envia só a senha (12 a 64 caracteres) e o nome de exibição (1 a 60 caracteres). O domínio `.test` é reservado (RFC 2606): nenhuma mensagem é enviada e não há colisão com conta Google. |
| `RN-IDF-TESTE-003` | `CMD-CreateTestAccount` e `CMD-DeleteTestAccount` exigem a **chave de teste** no cabeçalho `x-mfp-test-key`, guardada no Secrets Manager do ambiente e comparada em tempo constante. Sem chave válida: 401, sem dizer o motivo. A chave e as senhas nunca entram no repositório nem nos logs. |
| `RN-IDF-TESTE-004` | A capacidade só existe onde a configuração de infraestrutura do ambiente a liga (`testAccounts`), e a configuração de **prod não pode ligá-la** (o `synth` falha). Onde existe, depende do toggle `auth.password-sign-in.enabled` do AppConfig, lido com cache de até 60 s; com o toggle desligado ou ilegível, tudo é recusado (padrão seguro). |
| `RN-IDF-TESTE-008` | Teto de **200** contas de teste vivas por ambiente; acima disso `CreateTestAccount` responde 429 até o expurgo ou a exclusão liberar espaço. A rota segue o limite de requisições do estágio da API (HTTP API não aceita limite por rota sem acoplar a pilha da API à do serviço). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-SEG-019](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md), [RNF-MANUT-016](../../../../02-requisitos-nao-funcionais/01-sistema/manutenibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0013](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0013-feature-toggles.md) (aprovado), [ADR-0066](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0066-e2e-caixa-preta-e-login-de-teste.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Conta criada pelo pré-voo | cobre | Unitário, Mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-001.test.ts` |
| C02 Conta nasce vazia | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-001.test.ts` |
| C03 Chave ausente ou errada | cobre | Mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-001.test.ts` |
| C04 Quem chama não escolhe o e-mail | cobre | Mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-001.test.ts` |
| C05 Senha fraca | cobre | Unitário, Mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-001.test.ts` |
| C06 Teto de contas de teste | provável N/A | Unitário, Mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-001.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-TESTE-001] <título do cenário>`, para `grep -r RF-IDF-TESTE-001 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-TESTE-001.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/login-de-teste/RF-IDF-TESTE-001.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-TESTE-001 --componentes id-fam`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-TESTE-001` | `d40e3c12c08ced51` |
| Cenário | `Chave ausente ou errada` | `7169adba2bf99e04` |
| Cenário | `Conta criada pelo pré-voo` | `63a184169953c579` |
| Cenário | `Conta nasce vazia` | `841f0aee2f0bc055` |
| Cenário | `Quem chama não escolhe o e-mail` | `aab9cbcb45c47b7f` |
| Cenário | `Senha fraca` | `5549666909aaf8ec` |
| Cenário | `Teto de contas de teste` | `044cb7e763d2f951` |
| RN | `RN-IDF-TESTE-001` | `62f4a196b9f1f563` |
| RN | `RN-IDF-TESTE-002` | `250ee663c059dc6f` |
| RN | `RN-IDF-TESTE-003` | `2af804d667c99f5f` |
| RN | `RN-IDF-TESTE-004` | `52fb3be5dca0f07f` |
| RN | `RN-IDF-TESTE-008` | `b13fd2106374c44d` |
| Contrato | `codigo/contratos/family/commands/CreateTestAccount.v1.json` | `0a036a0db8448662` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | base alterada | RN `RN-IDF-TESTE-001` (a50aa9f5→62f4a196) |
