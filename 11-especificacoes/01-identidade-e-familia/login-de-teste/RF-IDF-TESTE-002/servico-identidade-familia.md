---
id: ESP-RF-IDF-TESTE-002-servico-identidade-familia
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-IDF-TESTE-002
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [servico-identidade-familia]
base: 0d10328e7e14634f
atualizado: 2026-12-13
---

# RF-IDF-TESTE-002 · servico-identidade-familia — Conta de teste entra pelo login de e-mail e senha do produto

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-TESTE-002](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario/README.md#rf-idf-teste-002--conta-de-teste-entra-pelo-login-de-e-mail-e-senha-do-produto) · capacidade `login-de-teste` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como teste automatizado, quero entrar no app com o e-mail e a senha da conta de teste pelo mesmo formulário que as pessoas usam, para que o E2E percorra o login de verdade sem passar pela tela do Google.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r24 (2026-12-14) |
| Auditoria de prontidão do RF | ⛔ | Tela desenhada: Nenhuma tela em 05-design/telas/<etapa>/identidade-e-familia/ cita o RF. Matriz: 11 Login (com o toggle ligado, telas novas a desenhar) |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-identidade-familia family` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-identidade-familia/` (gerado); rota base `/api/family`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-identidade-familia](../../../../04-componentes/servicos-cqrs/servico-identidade-familia/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: —.

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-TESTE-005` | Depois do login, a conta de teste é uma conta comum: mesmos tokens e claims, mesmas regras de termos, família, convites, papéis e exclusão (`RF-IDF-AUTH-*`, `RF-IDF-FAMILIA-*`, `RF-IDF-CONVITE-*`, `RF-IDF-MEMBRO-*`). Nenhum serviço trata conta de teste de modo especial fora desta capacidade. |
| `RN-IDF-TESTE-006` | A conta de teste entra pelo login de e-mail e senha do produto, que aparece pela regra `RN-IDF-SENHA-011` (toggles de servidor e de interface). Não há formulário, aviso nem texto exclusivos de conta de teste; as chaves `intro.test*` do catálogo de textos saem quando os textos do login do produto entrarem. |
| `RN-IDF-TESTE-007` | Mensagens de falha e bloqueio por tentativas são as do login do produto (`RN-IDF-SENHA-007`, `-008`). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-SEG-019](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md), [RNF-MANUT-016](../../../../02-requisitos-nao-funcionais/01-sistema/manutenibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0066](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0066-e2e-caixa-preta-e-login-de-teste.md) (aprovado), [ADR-0071](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0071-login-por-email-e-senha-atras-de-toggle.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Mesmo formulário do produto | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-002.test.ts` |
| C02 Entrar com a conta de teste | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-002.test.ts` |
| C03 Sessão igual à de qualquer conta | cobre | Unitário, Mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-002.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-TESTE-002] <título do cenário>`, para `grep -r RF-IDF-TESTE-002 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-TESTE-002.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/login-de-teste/RF-IDF-TESTE-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-TESTE-002 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-TESTE-002` | `c5e747b9e30223fd` |
| Cenário | `Entrar com a conta de teste` | `e7b2118b73773354` |
| Cenário | `Mesmo formulário do produto` | `4a10377f77995745` |
| Cenário | `Sessão igual à de qualquer conta` | `a60f1f99c27c3696` |
| RN | `RN-IDF-TESTE-005` | `78d987e2758a273e` |
| RN | `RN-IDF-TESTE-006` | `3d8d95de68bb2a74` |
| RN | `RN-IDF-TESTE-007` | `9810d6e15676504d` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | base alterada | Cenário `Build de prod` (removido); Cenário `Campos vazios` (removido); Cenário `E-mail ou senha incorretos` (removido); Cenário `Entrar com a conta de teste` (f907cb37→e7b2118b); Cenário `Formulário visível na build de dev com o toggle ligado` (removido); Cenário `Mesmo formulário do produto` (novo); Cenário `Sessão igual à de qualquer conta` (novo); Cenário `Sessão igual à do login com Google` (removido); Cenário `Toggle desligado` (removido); Contrato `codigo/contratos/family/queries/GetFeatureFlags.v1.json` (removido); RF `RF-IDF-TESTE-002` (dfab439c→c5e747b9); RN `RN-IDF-TESTE-006` (ac29e516→3d8d95de); RN `RN-IDF-TESTE-007` (b838dabc→9810d6e1) |
