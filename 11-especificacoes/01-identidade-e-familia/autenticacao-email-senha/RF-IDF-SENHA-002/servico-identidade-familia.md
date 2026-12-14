---
id: ESP-RF-IDF-SENHA-002-servico-identidade-familia
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-SENHA-002
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [servico-identidade-familia]
base: 0f74e80ab5a32cef
atualizado: 2026-12-14
---

# RF-IDF-SENHA-002 · servico-identidade-familia — Confirmar o e-mail com código

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-SENHA-002](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario/README.md#rf-idf-senha-002--confirmar-o-e-mail-com-código) · capacidade `autenticacao-email-senha` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como pessoa que acabou de criar a conta, quero confirmar meu e-mail com um código, para provar que o e-mail é meu e poder entrar.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r24 (2026-12-14) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-identidade-familia family` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IDF-P-22, IDF-P-23 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-identidade-familia/` (gerado); rota base `/api/family`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-identidade-familia](../../../../04-componentes/servicos-cqrs/servico-identidade-familia/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: — (Cognito).

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-SENHA-005` | A conta nasce **com o e-mail não confirmado** e não entra até confirmar. Conta não confirmada em **7 dias** é apagada por uma rotina diária, e o e-mail volta a ficar livre. Antes disso, um novo cadastro com o mesmo e-mail pode substituí-la (`RN-IDF-SENHA-003`). Ao confirmar o código, o app entra com a senha que a pessoa digitou no cadastro; se ela não entrar (o cadastro confirmado era de outra pessoa com o mesmo e-mail), o app leva direto a "Esqueci minha senha", e a dona do e-mail cria uma nova senha. |
| `RN-IDF-SENHA-006` | Os códigos têm **6 dígitos** e chegam por e-mail, no idioma do app de quem pediu (en-US ou pt-BR). Código de confirmação vale **24 horas**; código de nova senha vale **1 hora**. Pedir um código novo invalida o anterior do mesmo tipo. "Reenviar código" fica indisponível por 60 s depois de cada envio. Os e-mails saem de `no-reply@my-family-pal.com` (prod) e `no-reply@dev.my-family-pal.com` (dev). |
| `RN-IDF-SENHA-011` | O login por e-mail e senha aparece só quando as **duas** condições valem: (a) o toggle de servidor `auth.password-sign-in.enabled` (AWS AppConfig) está ligado no ambiente; (b) o toggle de interface está ligado: nos apps, `auth_password_sign_in_ui_enabled` do Firebase Remote Config do projeto do ambiente; no web, o próprio `auth.password-sign-in.enabled`, recebido por `QRY-GetFeatureFlags`. Falha na leitura vale como desligado. Com (a) desligado, o servidor recusa cadastro, login por senha, pedido de código e renovação de sessão de conta que só tem senha; o login com Google não muda. **Dev e prod usam a mesma regra e a mesma build**; o que muda é o valor dos toggles em cada ambiente. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-SEG-020](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0013](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0013-feature-toggles.md) (aprovado), [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado), [ADR-0071](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0071-login-por-email-e-senha-atras-de-toggle.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Confirmar com o código | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha-002.test.ts` |
| C02 Código errado | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha-002.test.ts` |
| C03 Código vencido | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha-002.test.ts` |
| C04 Reenviar o código | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha-002.test.ts` |
| C05 Conta não confirmada tenta entrar | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha-002.test.ts` |
| C06 Conta nunca confirmada | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha-002.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-SENHA-002] <título do cenário>`, para `grep -r RF-IDF-SENHA-002 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/01-identidade-e-familia/autenticacao-email-senha/RF-IDF-SENHA-002.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-SENHA-002 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-SENHA-002` | `70d57196ff02b294` |
| Cenário | `Confirmar com o código` | `707b3a7ed90721b9` |
| Cenário | `Conta nunca confirmada` | `74ab4741c935af7d` |
| Cenário | `Conta não confirmada tenta entrar` | `df7414a1a9965af7` |
| Cenário | `Código errado` | `b4e1a7ecac3b57a6` |
| Cenário | `Código vencido` | `7dd0f290141b530a` |
| Cenário | `Reenviar o código` | `4f401561ebfcaf36` |
| RN | `RN-IDF-SENHA-005` | `a54bfed8d80d28dc` |
| RN | `RN-IDF-SENHA-006` | `0cb41c2b5610a81b` |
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
| 2026-12-14 | base alterada | RN `RN-IDF-SENHA-005` (eb9c541d→a54bfed8) |
