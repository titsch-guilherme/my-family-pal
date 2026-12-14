---
id: ESP-RF-IDF-SENHA-001-servico-identidade-familia
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-SENHA-001
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [servico-identidade-familia]
base: 2b587a3f708246be
atualizado: 2026-12-14
---

# RF-IDF-SENHA-001 · servico-identidade-familia — Criar conta com e-mail e senha

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-SENHA-001](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/historias-de-usuario/README.md#rf-idf-senha-001--criar-conta-com-e-mail-e-senha) · capacidade `autenticacao-email-senha` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como visitante que não quer usar a conta Google, quero criar uma conta com meu e-mail e uma senha, para usar o app sem depender de outro provedor.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r24 (2026-12-14) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-identidade-familia family` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IDF-P-22 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-identidade-familia/` (gerado); rota base `/api/family`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-identidade-familia](../../../../04-componentes/servicos-cqrs/servico-identidade-familia/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-SignUpWithPassword` | trata no `command-side` (handler + agregado + outbox) | [SignUpWithPassword.v1.json](../../../../codigo/contratos/family/commands/SignUpWithPassword.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-SENHA-001` | Conta de e-mail e senha é uma conta do app como a conta Google. Onde os RFs e as regras de `autenticacao-google`, `convites`, `gestao-de-familia` e `cadastro-de-membros` dizem "conta Google" (entrar, aceitar convite, vincular conta a um dependente, excluir conta), vale **qualquer conta do app**, Google ou e-mail e senha. A exceção é o que depende do Google por natureza: a foto da conta Google no primeiro acesso (`RN-IDF-AUTH-003`) e a aba do Google (`RN-IDF-AUTH-012`). Conta de senha começa sem foto. |
| `RN-IDF-SENHA-002` | O cadastro pede só **nome** (1 a 60 caracteres), **e-mail** e **senha**, mais o aceite dos Termos de Uso e da Política de Privacidade, registrado como em `RN-IDF-AUTH-011`. Nada além de nome e e-mail é coletado na criação da conta (Diretriz 4.8 da App Store, primeiro critério). |
| `RN-IDF-SENHA-003` | O e-mail é guardado e comparado em minúsculas, sem espaços nas pontas. Criar conta com e-mail que já tem conta (de senha ou Google) **não diz isso na tela**: o app segue para a tela do código, e o dono do e-mail recebe um aviso com o caminho para entrar ou recuperar a senha. Assim a tela não revela quem tem conta. Cadastro **não confirmado** não conta como conta: se o e-mail tem só um cadastro de senha não confirmado criado **há mais de 15 minutos**, o novo cadastro o substitui (nome e senha novos) e o código vai para o e-mail; com menos de 15 minutos, o cadastro pendente fica e o novo recebe a mesma resposta, sem código. Assim um cadastro feito com o e-mail de outra pessoa não prende o e-mail nem confirma a senha de quem o fez. Os textos do aviso e dos códigos estão em [Textos dos e-mails](#textos-dos-e-mails). |
| `RN-IDF-SENHA-004` | Senha: de **10 a 64 caracteres**, qualquer caractere (espaço e emoji inclusive), **sem regra de composição** (não exige maiúscula, número nem símbolo) e sem troca periódica obrigatória. É recusada se for igual ao e-mail ou à parte antes do "@", ou se estiver na lista de senhas mais comuns mantida no serviço. As mesmas regras valem no app (para avisar cedo) e no servidor (para valer de verdade), no cadastro, em "Esqueci a senha" e em "Trocar senha": o tamanho também é imposto pela política do pool do Cognito; as demais regras, pelo `servico-identidade-familia`, que é o único caminho de cadastro, nova senha e troca de senha (ADR-0071). |
| `RN-IDF-SENHA-005` | A conta nasce **com o e-mail não confirmado** e não entra até confirmar. Conta não confirmada em **7 dias** é apagada por uma rotina diária, e o e-mail volta a ficar livre. Antes disso, um novo cadastro com o mesmo e-mail pode substituí-la (`RN-IDF-SENHA-003`). Ao confirmar o código, o app entra com a senha que a pessoa digitou no cadastro; se ela não entrar (o cadastro confirmado era de outra pessoa com o mesmo e-mail), o app leva direto a "Esqueci minha senha", e a dona do e-mail cria uma nova senha. |
| `RN-IDF-SENHA-010` | **Google primeiro, senha depois:** e-mail que já entra só com Google não ganha conta de senha pelo cadastro (`RN-IDF-SENHA-003`); o aviso por e-mail manda usar "Continuar com Google". Criar senha para conta Google segue no backlog (`BL-IDF-AUTH-03`). Excluir a conta remove os dois meios de entrada. |
| `RN-IDF-SENHA-011` | O login por e-mail e senha aparece só quando as **duas** condições valem: (a) o toggle de servidor `auth.password-sign-in.enabled` (AWS AppConfig) está ligado no ambiente; (b) o toggle de interface está ligado: nos apps, `auth_password_sign_in_ui_enabled` do Firebase Remote Config do projeto do ambiente; no web, o próprio `auth.password-sign-in.enabled`, recebido por `QRY-GetFeatureFlags`. Falha na leitura vale como desligado. Com (a) desligado, o servidor recusa cadastro, login por senha, pedido de código e renovação de sessão de conta que só tem senha; o login com Google não muda. **Dev e prod usam a mesma regra e a mesma build**; o que muda é o valor dos toggles em cada ambiente. |
| `RN-IDF-SENHA-012` | **Dev:** o cadastro só aceita e-mails da lista de convidados de dev (a mesma das contas Google, `/mfp/dev/auth/allowed-emails`). **Todos os ambientes:** o domínio `e2e.my-family-pal.test` é reservado para contas de teste criadas pela API (`RF-IDF-TESTE-001`, só em dev) e é recusado no cadastro pela tela. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-SEG-019](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md), [RNF-SEG-020](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0013](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0013-feature-toggles.md) (aprovado), [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado), [ADR-0071](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0071-login-por-email-e-senha-atras-de-toggle.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Entrada para criar conta | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha-001.test.ts` |
| C02 Criar conta | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha-001.test.ts` |
| C03 Só nome e e-mail | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha-001.test.ts` |
| C04 E-mail já cadastrado | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha-001.test.ts` |
| C05 E-mail que já entra com Google | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha-001.test.ts` |
| C06 Termos não aceitos | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha-001.test.ts` |
| C07 Senha fora das regras | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha-001.test.ts` |
| C08 E-mail em formato inválido | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha-001.test.ts` |
| C09 Ambiente de dev só para convidados | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha-001.test.ts` |
| C10 Domínio de teste reservado | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-senha-001.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-SENHA-001] <título do cenário>`, para `grep -r RF-IDF-SENHA-001 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/01-identidade-e-familia/autenticacao-email-senha/RF-IDF-SENHA-001.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-SENHA-001 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-SENHA-001` | `d9ebfc800d3c053c` |
| Cenário | `Ambiente de dev só para convidados` | `0a0fef65ea4a7a05` |
| Cenário | `Criar conta` | `6cb216e06a537fa3` |
| Cenário | `Domínio de teste reservado` | `efc17bec82f04d0e` |
| Cenário | `E-mail em formato inválido` | `0eb8021a3abe45a2` |
| Cenário | `E-mail já cadastrado` | `ca1836a7dc2c1c59` |
| Cenário | `E-mail que já entra com Google` | `4a192b9c309b6354` |
| Cenário | `Entrada para criar conta` | `53e158c557232b49` |
| Cenário | `Senha fora das regras` | `bf0f9c2f8ff3f8c4` |
| Cenário | `Só nome e e-mail` | `2869ec4c56b8274d` |
| Cenário | `Termos não aceitos` | `aae3513a41909ee6` |
| RN | `RN-IDF-SENHA-001` | `262e9e4836e2e7b6` |
| RN | `RN-IDF-SENHA-002` | `f6f9a00ee91ec097` |
| RN | `RN-IDF-SENHA-003` | `225e7362bcc52846` |
| RN | `RN-IDF-SENHA-004` | `36cf02e1ed7aa856` |
| RN | `RN-IDF-SENHA-005` | `a54bfed8d80d28dc` |
| RN | `RN-IDF-SENHA-010` | `e1079f78bb4b43c8` |
| RN | `RN-IDF-SENHA-011` | `4e2aff0e8b09bb1e` |
| RN | `RN-IDF-SENHA-012` | `917dbc77ae4f461a` |
| Contrato | `codigo/contratos/family/commands/SignUpWithPassword.v1.json` | `9567335747e8b558` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do RF aprovado |
| 2026-12-14 | base alterada | Contrato `codigo/contratos/family/commands/SignUpWithPassword.v1.json` (novo); RN `RN-IDF-SENHA-003` (a1431727→225e7362); RN `RN-IDF-SENHA-005` (eb9c541d→a54bfed8) |
