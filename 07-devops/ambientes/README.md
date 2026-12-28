---
id: DEVOPS-AMBIENTES
status: aprovado
deriva_de: [98-prompt/2026-12-07-001-initial-review.md (itens 4 e 4.1.1), 03-arquitetura/01-sistema/02-decisoes-adr/0001-estrategia-multi-conta-aws.md, 03-arquitetura/01-sistema/02-decisoes-adr/0003-dominio-e-roteamento-por-path.md, 02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade, 03-arquitetura/01-sistema/02-decisoes-adr/0002-regiao-aws-primaria.md, 03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md, 03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md, 02-requisitos-nao-funcionais/01-sistema/custos, 08-governanca/atas-e-decisoes/2026-12-07-revisao-do-responsavel.md]
afeta: [landing-page, web-app, web-admin-app, app-android, app-ios, api-agente, servicos-cqrs, codigo/infra, codigo/ambiente-local]
atualizado: 2026-12-24
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# Ambientes

Hoje existem dois ambientes na AWS: **`prod`** e **`dev`**. A estrutura permite adicionar `test` e `performance-test` só com configuração (conta + arquivo `envs/<ambiente>.ts` + subzona DNS). Além deles, há o ambiente **`local`** (planejado), de desenvolvimento, que roda na máquina de cada desenvolvedor sem conta AWS (seção 5). Arquitetura em [`03-arquitetura/01-sistema/07-infraestrutura`](../../03-arquitetura/01-sistema/07-infraestrutura/README.md).

Todos os ambientes AWS ficam numa **região única, `us-east-1`** (PQ-067, [ADR-0002](../../03-arquitetura/01-sistema/02-decisoes-adr/0002-regiao-aws-primaria.md)), que também é a região do edge (CloudFront, ACM, WAF) e, por enquanto, da inferência do LLM (PQ-053).

## 1. Matriz de ambientes

| | `prod` | `dev` | `local` (planejado) | `test` (futuro) | `performance-test` (futuro) |
|---|---|---|---|---|---|
| Finalidade | Usuários reais | Integração contínua, testes manuais e E2E | Desenvolvimento, mudanças transversais e testes com dispositivo antes do PR ([ADR-0035](../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md)) | Homologação antes de prod (se necessário) | Testes de carga |
| Conta AWS | `mfp-prod` | `mfp-dev` | Nenhuma (emuladores em Docker; perfil `hibrido-dev` usa o Cognito e o LLM de `mfp-dev`) | `mfp-test` | `mfp-perf` |
| OU | `Workloads/Prod` | `Workloads/NonProd` | — | `Workloads/NonProd` | `Workloads/NonProd` |
| Região | `us-east-1` (única; inclui o edge) | `us-east-1` | Máquina do desenvolvedor (`AWS_REGION=us-east-1` nos SDKs) | `us-east-1` | `us-east-1` |
| Landing / web-app | `my-family-pal.com`, `my-family-pal.com/app` | `dev.my-family-pal.com`, `dev.my-family-pal.com/app` | `http://localhost:4000`, `/app` | `test.my-family-pal.com` | `performance-test.my-family-pal.com` |
| API / assistente | `my-family-pal.com/api`, `/agent` | `dev.my-family-pal.com/api`, `/agent` | `http://localhost:4000/api`, `/agent` (borda local) | idem com `test.` | idem com `performance-test.` |
| Backoffice | `admin.my-family-pal.com` | `admin.dev.my-family-pal.com` | `http://admin.localhost:4000` | `admin.test.…` | `admin.performance-test.…` |
| Login | `auth.my-family-pal.com` | `auth.dev.my-family-pal.com` | Emissor OIDC local `http://localhost:4010` (personas sintéticas) | `auth.test.…` | `auth.performance-test.…` |
| Zona DNS | apex na `mfp-shared` | `dev.my-family-pal.com` na `mfp-dev` | — | na própria conta | na própria conta |
| Dados | Reais (pessoais e de saúde) | **Somente sintéticos** e contas de teste | **Somente sintéticos** (seed versionado) | Sintéticos | Sintéticos em volume |
| Cognito / Google | Pool próprio; cliente OAuth do Google próprio; aberto a qualquer conta Google | Pool próprio; **só contas Google convidadas** (PQ-073): gatilho *Pre sign-up* recusa e-mail fora da allowlist e o *pre-token* revalida a cada token; lista no parâmetro SSM `/mfp/dev/auth/allowed-emails`, mantida fora do repositório; ligado por `auth.restrictToAllowlist: true` ([ADR-0015](../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md)) | Sem Cognito: emissor OIDC local; no perfil `hibrido-dev`, o pool de `dev` (e-mail do desenvolvedor na allowlist) | Próprio | Próprio (usuários sintéticos) |
| WAF | Regras gerenciadas e rate limit | Rate limit; **allowlist de IP opcional** (IP set na web ACL), só se houver abuso ou varredura (PQ-073) | — | Como `dev` | Como `dev` |
| Firebase | Projeto próprio | Projeto próprio | Desligado (ou projeto de `dev` em modo de depuração) | Opcional | Não |
| Apps móveis | Variante de produção nas lojas | Variante dev (distribuição interna) apontando para `dev.` | Configuração local só de depuração (emulador `10.0.2.2:4000`, simulador `localhost:4000`) | Variante test | - |
| Deploy | Após aprovação manual (`deploy-prod.yml`) | Automático após merge em `main` (`deploy-dev.yml`) | `pnpm local:up` (sem deploy) | Automático ou manual | Sob demanda |
| Pode ser destruído e recriado | Não | Sim (dados descartáveis) | Sim (`pnpm local:reset`) | Sim | Sim (desligar após o teste) |
| Indexação por buscadores | Sim (landing) | Não (`noindex`) | — | Não | Não |
| Orçamento (AWS Budgets) | **US$ 50/mês** (PQ-068) | **US$ 40/mês** (PQ-068); inclui o LLM usado com `--llm dev` no ambiente local | US$ 0 (sem conta) | A definir | Por campanha |

Orçamentos: AWS Budgets criados na conta pagadora `mfp-management`, **um por conta de workload**, com alertas em 50%, 80% e 100% do valor real e em 100% do previsto, por e-mail ao responsável (RNF-CUSTOS-003/009; [`contas-e-isolamento.md`](../../03-arquitetura/01-sistema/07-infraestrutura/contas-e-isolamento.md)). Acompanhamento no dashboard de custos ([`operacao`](../operacao/README.md#11-dashboard-de-custos)). Os dois orçamentos de hoje, `mfp-dev-mensal` e `mfp-prod-mensal`, foram criados pelo console em 2026-12-12 (DEC-023), cada um filtrado pela conta vinculada. Na mesma data, a assinatura padrão do Cost Anomaly Detection (`Default-Services-Subscription`, resumo diário por e-mail) passou a alertar a partir de US$ 5 de impacto (RNF-CUSTOS-004).

Estado em `dev` (2026-12-10): orçamento `mfp-dev-monthly` (US$ 40/mês desde 2026-12-24, `DEC-1653`; custo) criado na própria conta de `dev`, com alertas por e-mail ao responsável em **80% e 100% do valor real**, por escolha do responsável. Só alerta: não há ação automática de bloqueio (a AWS não tem teto rígido; uma *Budget Action* com SCP, aplicada pela conta de gerenciamento, só impediria criar recursos novos). O e-mail fica fora do repositório.

### 1.1 Recursos provisionados (identificadores)

O repositório é **público**: aqui ficam só identificadores que já são públicos por natureza (os projetos Google/Firebase vão embutidos na configuração dos apps). IDs de conta e de organização AWS ficam **fora do repositório**, no `.env` local (ignorado pelo git; modelo em [`.env.example`](../../.env.example)) e, no CI, nas variáveis dos GitHub Environments. Credenciais nunca entram em nenhum dos dois arquivos.

| Recurso | `prod` | `dev` | Variável no `.env` |
|---|---|---|---|
| Conta AWS | `mfp-prod` (OU `Workloads/Prod`, criada em 2026-12-12) | Conta "My-family-pal-dev" (planejado `mfp-dev`; OU `Workloads/NonProd`) | `MFP_AWS_ACCOUNT_PROD`, `MFP_AWS_ACCOUNT_DEV` |
| Organização AWS e conta de gerenciamento | `mfp-management` (conta "guilherme.ti") | idem | `MFP_AWS_ORG_ID`, `MFP_AWS_ACCOUNT_MANAGEMENT` |
| Contas de suporte | `mfp-shared` (OU `Infrastructure`) e `mfp-security` (OU `Security`), criadas em 2026-12-12 | idem | `MFP_AWS_ACCOUNT_SHARED`, `MFP_AWS_ACCOUNT_SECURITY` |
| Perfil do AWS CLI (Identity Center) | `mfp-prod` (`ReadOnly`) | `mfp-dev` (`PlatformAdmin`) | `MFP_AWS_PROFILE_*`; também `mfp-shared` (`PlatformAdmin`), `mfp-security` (`SecurityAudit`) e `mfp-management` (`Billing`, só custos e orçamentos) |
| Projeto Google Cloud (OAuth, APIs) | `my-family-pal` | `my-family-pal-dev` | `MFP_GCP_PROJECT_PROD`, `MFP_GCP_PROJECT_DEV` |
| Projeto Firebase | `my-family-pal` (mesmo projeto do Google Cloud) | `my-family-pal-dev` (mesmo projeto do Google Cloud) | idem |
| Alias no Firebase CLI ([`.firebaserc`](../../.firebaserc)) | `prod` | `dev` (padrão) | — |
| Apps no Firebase (Android e iOS) | `com.myfamilypal.app` | `com.myfamilypal.app.dev` (App Distribution, grupo `dev-testers`) | ids em [`ci-cd/distribuicao-dos-apps`](../ci-cd/distribuicao-dos-apps.md) |
| Cliente OAuth do Google **Web** (IdP Google do Cognito, ADR-0015) | `mfp-prod-cognito`: `540724368760-fncnndl45nk8ps4omh60a7f8guiqfhfd.apps.googleusercontent.com` (criado em 2026-12-13); secret em `mfp/prod/identity/google-client-secret` | `969619362715-rsgji82blmf49ahmn4t7q6vmksrr83rc.apps.googleusercontent.com`; secret em `mfp/dev/identity/google-client-secret` (Secrets Manager) | — |
| Clientes OAuth do Google Android e iOS | Android `540724368760-eubqgnpfdkjriqi6m3vi77oo5ruqibvk…` (pacote `com.myfamilypal.app`; SHA-1 da chave de upload de prod desde 2026-12-13, ADR-0057; o certificado de app signing do Play entra num segundo cliente quando o app existir na Play Console); iOS `540724368760-tcnnbn7083f1rjhgnlq4cgrt0p1rudmh…` (bundle `com.myfamilypal.app`). Criados em 2026-12-13 | Android `969619362715-kas40eiqsgrsrtlqvpjuonsj0e54de4f…` (pacote `com.myfamilypal.app.dev`, SHA-1 do keystore de debug local); iOS `969619362715-hpepc8ahovbt1u6ima3p5p8q7c8ut0p6…` (bundle `com.myfamilypal.app.dev`). Não usados pelo login atual: os apps entram pelo login gerenciado do Cognito | — |

O e-mail de root de cada conta segue o padrão `guilherme.ti+mfp-<conta>@outlook.com` (o mesmo da `dev`). A organização, as OUs (`Security`, `Infrastructure`, `Workloads/NonProd`, `Workloads/Prod`, `Suspended`), as contas e as atribuições do Identity Center foram criadas pelo console em 2026-12-12, porque o IaC da organização ainda não existia. Desde 2026-12-12 ele existe (apps `org` e `platform` de [`codigo/infra`](../../codigo/infra/README.md), configuração em `envs/org.ts`) e adota esses recursos com `cdk import` ([`infra-como-codigo` §4.1](../infra-como-codigo/README.md#41-adoção-da-organização-criada-à-mão-e-ordem-de-deploy)); o import e o deploy ainda dependem do ok do responsável. Até lá, continuam faltando na AWS, pela [ADR-0001](../../03-arquitetura/01-sistema/02-decisoes-adr/0001-estrategia-multi-conta-aws.md): SCPs e RCPs, os permission sets `Developer` e `BreakGlass` e a elevação temporária em `prod`, a gestão centralizada de root, e o CloudTrail organizacional e o GuardDuty na `mfp-security`. O permission set `Billing` existe desde 2026-12-12, atribuído só na `mfp-management`, onde o acesso de usuários e roles IAM às informações de billing foi ativado para que ele funcione sem root.

Um projeto Google por ambiente serve Google Cloud e Firebase ao mesmo tempo (decisão do responsável, 2026-12-08). Para quem opera: `gcloud` aponta para o projeto de `dev` por padrão; `firebase use dev|prod` troca o ambiente; o AWS CLI usa um perfil do IAM Identity Center na conta do ambiente (`MFP_AWS_PROFILE_DEV`).

## 2. Quem acessa (IAM Identity Center)

| Perfil | `prod` | `dev` e demais não produtivos |
|---|---|---|
| Responsável pelo produto | `ReadOnly` no dia a dia; `PlatformAdmin` por elevação temporária; `BreakGlass` em incidente | `PlatformAdmin` |
| Desenvolvedores | `ReadOnly` (se aprovado) | `Developer` |
| Pipeline (GitHub Actions) | `mfp-ci-plan` em PRs; `mfp-ci-deploy` só no Environment `prod` aprovado | `mfp-ci-plan` / `mfp-ci-deploy` |
| Auditoria | `SecurityAudit` | `SecurityAudit` |
| Suporte do backoffice (operadores) | Acesso ao **web-admin-app**, não à AWS | Idem em `dev` |

Testadores de `dev` (pessoas ou contas de teste) entram no app só se o e-mail estiver na allowlist do pool de `dev`; incluir ou remover alguém é mudar o parâmetro SSM, sem deploy.

Detalhes de permission sets e guardrails: [`contas-e-isolamento.md`](../../03-arquitetura/01-sistema/07-infraestrutura/contas-e-isolamento.md#3-acesso-humano-iam-identity-center).

## 3. Como adicionar um ambiente

1. Em `codigo/infra/envs/org.ts`, adicionar a conta (`mfp-<env>`) na OU `Workloads/NonProd`; PR + deploy da app `org`. O StackSet de baseline aplica OIDC, roles de CI e bootstrap do CDK automaticamente.
2. Criar `codigo/infra/envs/<env>.ts` copiando `dev.ts` e ajustando conta, domínio (`<env>.my-family-pal.com`), orçamento e opções (ex.: `auth.restrictToAllowlist`). A região continua `us-east-1`.
3. Na `mfp-shared`, o IaC adiciona o registro `NS <env>` delegando a subzona (já previsto pela lista de ambientes).
4. Criar o GitHub Environment `<env>` (e revisores, se for o caso) e adicionar o ambiente à matriz dos workflows de deploy ([`ci-cd`](../ci-cd/README.md)).
5. Fora da AWS: cliente OAuth do Google com as URLs de callback do novo host; projeto Firebase, se necessário; variante dos apps, se necessário.
6. Rodar o pipeline. Nenhuma mudança de código de aplicação é necessária.

Remover: desligar o Environment, destruir as pilhas (as com dados exigem confirmação), remover a delegação DNS e mover a conta para a OU `Suspended` antes de encerrá-la.

## 4. Regras de dados entre ambientes

- **Nunca copiar dados de produção para outros ambientes** (dados de saúde e de dependentes; LGPD). Reprodução de problemas usa dados sintéticos ou anonimização formal aprovada.
- Ambientes não produtivos usam geradores de dados de teste mantidos em `codigo/` (responsabilidade de `06-qualidade`).
- Chaves, segredos, clientes OAuth e projetos Firebase são **exclusivos de cada ambiente**.
- O ambiente `local` usa **só** o seed sintético de `codigo/ambiente-local/seed/`; nunca importa dados de `dev` ou `prod`, e as evidências anexadas aos PRs mostram só esses dados.
- Logs de `dev` têm retenção curta (14 dias, RNF-CUSTOS-007); ver [`padroes-obrigatorios.md`](../../03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/padroes-obrigatorios.md).

## 5. Ambiente `local` (desenvolvimento)

Não é um ambiente AWS: é o sistema inteiro rodando na máquina do desenvolvedor, para mudanças transversais e testes com dispositivo **sem depender do `dev`** (decisão do responsável, 2026-12-07; [ADR-0035](../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md), proposto).

| Item | Como é |
|---|---|
| Composição | Serviços e `api-agente` como processos Node; frontends em dev server; DynamoDB Local, ElasticMQ e emissor OIDC local em Docker; borda local com o mesmo mapa de paths do domínio real |
| Perfis | `memoria` (sem Docker), `completo` (padrão), `hibrido-dev` (login real e/ou LLM de `dev`) |
| Comandos | `pnpm local:up`, `local:seed`, `local:status`, `local:logs`, `local:down`, `local:reset` em `codigo/` |
| Configuração | `SERVICE_ENV=local` (único valor em que o ator de desenvolvimento `x-dev-actor` é aceito, além de `test`); `config.json` local dos frontends |
| Paralelismo | `MFP_LOCAL_PORT_OFFSET` para vários ambientes na mesma máquina (worktrees, agentes) |
| Limites | IAM, API Gateway, CloudFront/WAF, runtime Lambda/AgentCore, semântica exata de eventos, links universais, telemetria e custo só em `dev` ([ADR-0035 §7](../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md#7-limites-o-que-só-se-verifica-no-dev)) |

Passo a passo: [`codigo/ambiente-local`](../../codigo/ambiente-local/README.md).

## Perguntas em aberto

1. ~~`dev` acessível a qualquer conta Google ou só a contas convidadas/allowlist?~~ Respondida (PQ-073): só contas Google convidadas, com WAF/allowlist de IP possível.
2. Haverá um ambiente `test` antes do lançamento, ou `dev` + aprovação manual basta?
3. ~~Orçamento mensal de `prod`.~~ Respondida (PQ-068): `prod` US$ 50/mês, `dev` US$ 40/mês.
4. ~~Distribuição da variante dev dos apps: faixa interna da Play Console e TestFlight a partir da máquina do desenvolvedor (ADR-0036) bastam, ou entra o Firebase App Distribution?~~ Respondida (2026-12-13, ADR-0057): Firebase App Distribution.

## Login por e-mail e senha e contas de teste E2E

O login por e-mail e senha do produto existe nos dois ambientes e é decidido pelas flags ([ADR-0071](../../03-arquitetura/01-sistema/02-decisoes-adr/0071-login-por-email-e-senha-atras-de-toggle.md), capacidade [`autenticacao-email-senha`](../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-email-senha/README.md)). As contas de teste E2E continuam só em dev. Regras em [ADR-0066](../../03-arquitetura/01-sistema/02-decisoes-adr/0066-e2e-caixa-preta-e-login-de-teste.md) e na capacidade [`login-de-teste`](../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste/README.md).

| Item | dev | prod |
|---|---|---|
| `auth.testAccounts` (`codigo/infra/envs`) | `true` | `false` (a validação do CDK recusa `true`) |
| Fluxo `USER_PASSWORD_AUTH` nos clientes do Cognito, autocadastro com código por e-mail, política de senha de 10 caracteres | ligado | ligado (os gatilhos recusam enquanto a flag estiver desligada) |
| Remetente dos códigos de e-mail do Cognito | padrão do Cognito | SES, `no-reply@my-family-pal.com` (sair do sandbox antes de ligar a flag) |
| Segredo `mfp/<env>/identity/sign-up-signing-key` (assinatura do autocadastro pelo serviço) | existe | existe |
| Rotas `CMD-CreateTestAccount`, `CMD-DeleteTestAccount` e `CMD-SetTestAccountMcpAccess` | existem, com chave | não existem |
| App client `mcp-e2e` e parâmetro `/mfp/<env>/auth/mcp-test-client-id` (RF-IA-MCP-009) | existem | não existem |
| Expurgo diário de contas de teste com mais de 24 h | existe | não existe |
| Flag `auth.password-sign-in.enabled` (AppConfig, perfil `flags` de `mfp-<env>-flags`) | ligada pelo catálogo | desligada pelo catálogo, até o OK do responsável |
| Parâmetro `auth_password_sign_in_ui_enabled` (Firebase Remote Config) | `true` em `my-family-pal-dev` | `false` em `my-family-pal`, até o OK do responsável |

Chave de teste: o CDK gera o segredo `mfp/dev/identity/test-account-key`. Para rodar o E2E no Mac, leia o valor e guarde no `.env` local (fora do git), sem colar em thread, log ou arquivo versionado:

```bash
printf 'MFP_E2E_TEST_KEY=%s\n' "$(aws secretsmanager get-secret-value --profile mfp-dev --secret-id mfp/dev/identity/test-account-key --query SecretString --output text)" >> .env
```

Para desligar o login de teste sem publicar código: mude a flag no AppConfig (o servidor passa a recusar criação, login e renovação de sessão) e o parâmetro do Remote Config (o formulário some dos apps).

