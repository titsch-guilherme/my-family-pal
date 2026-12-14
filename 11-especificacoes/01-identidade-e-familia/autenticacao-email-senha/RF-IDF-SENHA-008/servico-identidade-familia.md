---
id: ESP-RF-IDF-SENHA-008-servico-identidade-familia
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-SENHA-008
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [servico-identidade-familia]
base: 7ce94d704f108721
atualizado: 2026-12-13
---

# RF-IDF-SENHA-008 · servico-identidade-familia — Mesmo e-mail com Google e com senha

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-SENHA-008](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario/README.md#rf-idf-senha-008--mesmo-e-mail-com-google-e-com-senha) · capacidade `autenticacao-email-senha` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como pessoa que criou a conta com e-mail e senha, quero poder entrar depois com o Google do mesmo e-mail e cair na mesma conta, para não acabar com duas contas e duas famílias.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r24 (2026-12-14) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-identidade-familia family` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-identidade-familia/` (gerado); rota base `/api/family`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-identidade-familia](../../../../04-componentes/servicos-cqrs/servico-identidade-familia/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: — (gatilhos do Cognito).

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-SENHA-009` | **Senha primeiro, Google depois:** quando alguém entra com Google e o e-mail verificado da conta Google é o de uma conta de senha **com e-mail confirmado**, o Google é **ligado** a essa conta (mesmo usuário, mesmo identificador, mesma família). Se a conta de senha ainda não foi confirmada, ela é apagada e o login com Google segue com conta própria. |
| `RN-IDF-SENHA-010` | **Google primeiro, senha depois:** e-mail que já entra só com Google não ganha conta de senha pelo cadastro (`RN-IDF-SENHA-003`); o aviso por e-mail manda usar "Continuar com Google". Criar senha para conta Google segue no backlog (`BL-IDF-AUTH-03`). Excluir a conta remove os dois meios de entrada. |
| `RN-IDF-SENHA-011` | O login por e-mail e senha aparece só quando as **duas** condições valem: (a) o toggle de servidor `auth.password-sign-in.enabled` (AWS AppConfig) está ligado no ambiente; (b) o toggle de interface está ligado: nos apps, `auth_password_sign_in_ui_enabled` do Firebase Remote Config do projeto do ambiente; no web, o próprio `auth.password-sign-in.enabled`, recebido por `QRY-GetFeatureFlags`. Falha na leitura vale como desligado. Com (a) desligado, o servidor recusa cadastro, login por senha, pedido de código e renovação de sessão de conta que só tem senha; o login com Google não muda. **Dev e prod usam a mesma regra e a mesma build**; o que muda é o valor dos toggles em cada ambiente. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-SEG-019](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0013](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0013-feature-toggles.md) (aprovado), [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado), [ADR-0071](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0071-login-por-email-e-senha-atras-de-toggle.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Senha primeiro, Google depois | provável N/A | Unitário, Mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha-008.test.ts` |
| C02 Cadastro não confirmado não captura o e-mail | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha-008.test.ts` |
| C03 Google primeiro, senha depois | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha-008.test.ts` |
| C04 Excluir a conta ligada | cobre | Unitário, Mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha-008.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-SENHA-008] <título do cenário>`, para `grep -r RF-IDF-SENHA-008 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/01-identidade-e-familia/autenticacao-email-senha/RF-IDF-SENHA-008.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-SENHA-008 --componentes id-fam`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-SENHA-008` | `80a9d3728c141164` |
| Cenário | `Cadastro não confirmado não captura o e-mail` | `f2beada66c299743` |
| Cenário | `Excluir a conta ligada` | `03cece8eff2825ef` |
| Cenário | `Google primeiro, senha depois` | `adad43876cae60bb` |
| Cenário | `Senha primeiro, Google depois` | `834e8841bd7463c5` |
| RN | `RN-IDF-SENHA-009` | `aecf401ebf282ec8` |
| RN | `RN-IDF-SENHA-010` | `e1079f78bb4b43c8` |
| RN | `RN-IDF-SENHA-011` | `4e2aff0e8b09bb1e` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do RF aprovado |
