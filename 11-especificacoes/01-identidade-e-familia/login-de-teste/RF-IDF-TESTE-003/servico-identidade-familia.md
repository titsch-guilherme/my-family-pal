---
id: ESP-RF-IDF-TESTE-003-servico-identidade-familia
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-TESTE-003
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [servico-identidade-familia]
base: be9f1cfd987b9ce6
atualizado: 2026-12-13
---

# RF-IDF-TESTE-003 · servico-identidade-familia — Contas de teste só em dev e só com o toggle ligado

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-TESTE-003](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/historias-de-usuario/README.md#rf-idf-teste-003--contas-de-teste-só-em-dev-e-só-com-o-toggle-ligado) · capacidade `login-de-teste` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como responsável pelo produto, quero que a criação e a limpeza de contas de teste por API sejam recusadas pelo servidor quando não deveriam existir, para que nenhuma conta escape da verificação de e-mail fora do ambiente de teste.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r24 (2026-12-14) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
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
| `QRY-GetFeatureFlags` | responde no `query-side` (projeção) | [GetFeatureFlags.v1.json](../../../../codigo/contratos/family/queries/GetFeatureFlags.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-TESTE-003` | `CMD-CreateTestAccount` e `CMD-DeleteTestAccount` exigem a **chave de teste** no cabeçalho `x-mfp-test-key`, guardada no Secrets Manager do ambiente e comparada em tempo constante. Sem chave válida: 401, sem dizer o motivo. A chave e as senhas nunca entram no repositório nem nos logs. |
| `RN-IDF-TESTE-004` | A capacidade só existe onde a configuração de infraestrutura do ambiente a liga (`testAccounts`), e a configuração de **prod não pode ligá-la** (o `synth` falha). Onde existe, depende do toggle `auth.password-sign-in.enabled` do AppConfig, lido com cache de até 60 s; com o toggle desligado ou ilegível, tudo é recusado (padrão seguro). |
| `RN-IDF-TESTE-009` | A recusa vale no servidor em todas as emissões de token: conta do domínio de teste só nasce pela API, só em dev; login e renovação de conta de teste só com o toggle ligado. A lista de convidados de dev vale para contas Google e para o cadastro por senha (`RN-IDF-SENHA-012`); a conta de teste passa pelo domínio reservado mais o toggle. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-SEG-019](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0013](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0013-feature-toggles.md) (aprovado), [ADR-0066](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0066-e2e-caixa-preta-e-login-de-teste.md) (aprovado), [ADR-0071](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0071-login-por-email-e-senha-atras-de-toggle.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Prod não tem a API de contas de teste | cobre | Mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-003.test.ts` |
| C02 Toggle desligado em dev recusa a criação | cobre | Mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-003.test.ts` |
| C03 Toggle desligado em dev recusa o login e a renovação | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-003.test.ts` |
| C04 Domínio de teste só pela API | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-003.test.ts` |
| C05 Conta Google não é afetada | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-teste-003.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-TESTE-003] <título do cenário>`, para `grep -r RF-IDF-TESTE-003 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-TESTE-003.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/login-de-teste/RF-IDF-TESTE-003.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-TESTE-003 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-TESTE-003` | `d2a2195ac8d20cb7` |
| Cenário | `Conta Google não é afetada` | `1fa06d1043740850` |
| Cenário | `Domínio de teste só pela API` | `45c1fe55ba645908` |
| Cenário | `Prod não tem a API de contas de teste` | `6b163b3b0aa4280c` |
| Cenário | `Toggle desligado em dev recusa a criação` | `a2f1fce928093db6` |
| Cenário | `Toggle desligado em dev recusa o login e a renovação` | `46983d21a71a5382` |
| RN | `RN-IDF-TESTE-003` | `2af804d667c99f5f` |
| RN | `RN-IDF-TESTE-004` | `52fb3be5dca0f07f` |
| RN | `RN-IDF-TESTE-009` | `2dd4a52a42c19d43` |
| Contrato | `codigo/contratos/family/commands/CreateTestAccount.v1.json` | `0a036a0db8448662` |
| Contrato | `codigo/contratos/family/queries/GetFeatureFlags.v1.json` | `73b9b541db5b7576` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | base alterada | Cenário `Domínio de teste só pela API` (novo); Cenário `Prod não tem a API de contas de teste` (novo); Cenário `Prod não tem o caminho` (removido); Cenário `Senha só para contas de teste` (removido); RF `RF-IDF-TESTE-003` (693295f4→d2a2195a); RN `RN-IDF-TESTE-009` (e4d11e23→2dd4a52a) |
