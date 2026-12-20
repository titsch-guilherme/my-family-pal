---
id: ADR-0035
status: aprovado
deriva_de: [08-governanca/atas-e-decisoes/2026-12-07-revisao-do-responsavel.md (M-5), ADR-0003, ADR-0006, ADR-0007, ADR-0015, ADR-0017, ADR-0019, ADR-0020, ADR-0032, ADR-0033, ADR-0034, 02-requisitos-nao-funcionais/01-sistema/manutenibilidade, 02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade]
afeta: [codigo/ambiente-local, servicos-cqrs, api-agente, web-app, web-admin-app, landing-page, app-android, app-ios, 06-qualidade/estrategia-de-testes, 07-devops/ambientes, 07-devops/ci-cd]
atualizado: 2026-12-20
aprovado_em: 2026-12-20   # aprovação em lote do responsável (revisão de pendências do open-items, 19:24 UTC)
---

# ADR-0035 — Ambiente local completo: serviços como processos Node, emuladores em Docker, emissor OIDC local e borda local por path

Relação: **complementa** o [ADR-0033](0033-microsservicos-fastify-hexagonal.md) (cada lado do serviço já roda como servidor Fastify local com `pnpm dev`), o [ADR-0032](0032-frontends-web-react-hexagonal-e-microfrontends.md) (shell e remotes já têm dev server e portas fixas) e o [ADR-0034](0034-monorepo-js-pnpm-node-26.md) (um `pnpm install` em `codigo/`). Usado pelo [ADR-0036](0036-workflows-github-templates-de-pr-e-testes-locais.md): os testes locais com evidência no PR rodam contra este ambiente. Passo a passo: [`codigo/ambiente-local`](../../../codigo/ambiente-local/README.md).

## Contexto

- O responsável pediu (revisão de 2026-12-07, item "06 · Qualidade", decisão M-5 da [ata](../../../08-governanca/atas-e-decisoes/2026-12-07-revisao-do-responsavel.md)) uma estratégia para **subir todo o sistema localmente**, para que mudanças **transversais** (contrato + vários serviços + frontends + assistente) sejam desenvolvidas e testadas em paralelo **sem depender do ambiente `dev`**, que é compartilhado e só recebe código depois do merge ([ADR-0009](0009-ci-cd-github-actions-oidc.md)).
- Na mesma revisão: testes com emulador/simulador rodam **só localmente**, com evidência anexada ao PR (ADR-0036). Eles precisam de um back-end para conversar que não seja o `dev`.
- O que já existe na fundação (iteração 06):
  - Cada lado de serviço (`command-side`, `query-side`) sobe com `pnpm dev` (`node --watch src/main/server.ts`), escolhe `STORE=memory|dynamodb` por variável e aceita o ator de desenvolvimento no header `x-dev-actor` **só** com `SERVICE_ENV=local|test` (o `@mfp/service-kit` recusa em `prod`; regra em discussão na PQ-169). Em AWS, as claims chegam do autorizador JWT do API Gateway (`requestContext.authorizer.jwt.claims`).
  - O `web-app` tem portas fixas (shell `3000`, remotes `3101`–`3109`) e um `config.json` local com `auth.mode: "dev"` e adaptadores fake; o `web-admin-app` usa `3200`; a `landing-page` usa a porta padrão do Vite (`5173`).
  - O `api-agente` (ainda sem código) é um servidor HTTP com o contrato do AgentCore: `POST /invocations`, `GET /ping`, porta `8080` ([ADR-0007](0007-compute-api-agente.md)).
- Conflito de portas a resolver: o `_template-servico` usa `3000` (command) e `3001` (query) por padrão, a mesma porta do shell do `web-app`.
- Fluxo de eventos em AWS ([ADR-0019](0019-eventos-com-eventbridge-sqs-e-outbox.md)): outbox na tabela de escrita → DynamoDB Streams → EventBridge Pipes → barramento → regra → SQS → projetor. Localmente, alguém precisa fazer o papel de Streams + Pipes + regras + SQS.
- Estado das ferramentas em dezembro de 2026 (pesquisa desta iteração, fontes no fim):
  - **LocalStack**: a edição Community foi encerrada em 23/03/2026; a imagem única exige `LOCALSTACK_AUTH_TOKEN` e conta; o plano gratuito (Hobby) é **só para uso não comercial**; Cognito e outros serviços ficam nos planos pagos (Base a partir de US$ 39/mês). A última imagem sem token (4.14.0) está congelada, sem correções de segurança.
  - **Floci**: emulador MIT, sem conta, compatível com a porta `4566` do LocalStack; anuncia DynamoDB + Streams, SQS, EventBridge + Pipes e Cognito (user pools, JWKS). É novo (2026) e mantido pela comunidade; avaliações apontam lacunas de paridade.
  - **DynamoDB Local** (AWS, imagem `amazon/dynamodb-local`, linha 3.x): oficial, com suporte a Streams (fragmentos criados em ritmo diferente da nuvem).
  - **ElasticMQ** (SoftwareMill): fila em memória compatível com SQS, imagem nativa multi-arquitetura, persistência opcional; implementa um subconjunto da API do SQS.
  - **AWS SAM CLI** (`sam local start-api`): emula Lambda + API Gateway com um container por invocação; o runtime `nodejs26.x` **ainda não é suportado** (issue e PR abertos); não emula EventBridge nem SQS.
  - **cognito-local**: emula parte da API de User Pools, mas só o fluxo `USER_PASSWORD_AUTH`; **não** tem login gerenciado (Hosted UI), endpoints `/oauth2/*`, PKCE nem IdP federado (Google).
  - **mock-oauth2-server** (NAV, Noruega): servidor OAuth2/OIDC de teste em Docker, com fluxo authorization code + PKCE (S256), login interativo e claims por persona configuráveis (`requestMappings`).
  - **AgentCore**: o contrato local é o mesmo da nuvem (`/ping`, `/invocations`, porta 8080); a CLI tem `agentcore dev` para servir o agente localmente.
  - **Module Federation 2**: o host aponta cada remote para o `mf-manifest.json` do dev server (`http://localhost:<porta>/.../mf-manifest.json`); precisa de CORS no dev server e `uniqueName` por container (já atendidos pela configuração do `web-app`).

## Decisão

### 1. Composição: processos Node no host + emuladores em Docker

| Peça | Local | Por quê |
|---|---|---|
| Serviços CQRS (`command-side`, `query-side`) | **Processos Node** com `pnpm dev` (`node --watch`), `SERVICE_ENV=local`, `STORE=dynamodb` apontando para o DynamoDB Local (`AWS_ENDPOINT_URL_DYNAMODB`) | Já é o modo de execução local do ADR-0033; recarga instantânea e depuração (`--inspect`); o mesmo `buildApp` que roda na Lambda |
| Projetores (consumidores de SQS) | **Executor local** por serviço que faz *long polling* na fila do ElasticMQ e chama o **mesmo handler** da Lambda com um evento no formato SQS (lote e resposta parcial de lote) | O código de produção não muda; só a origem do evento |
| Persistência | **DynamoDB Local** (Docker, oficial da AWS) com tabelas `mfp-local-<servico>-write` / `-read` | Mesmo SDK e mesmos adaptadores do `dev`/`prod` ([ADR-0020](0020-persistencia-dynamodb-tabela-por-servico.md)) |
| Eventos | **ElasticMQ** (Docker) para as filas e um **roteador de eventos local** (Node, `codigo/ambiente-local/event-router`) que lê o DynamoDB Streams do DynamoDB Local, filtra os itens de outbox como o Pipe, monta o envelope CloudEvents e entrega nas filas conforme as **assinaturas** declaradas pelos serviços consumidores (padrão → fila, com DLQ) | Componentes maduros e gratuitos; as regras de roteamento são nossas de qualquer forma e passam a ter uma fonte única (item 5) |
| Identidade | **Emissor OIDC local** (mock-oauth2-server em Docker) com authorization code + PKCE e **personas** que recebem as mesmas claims que o gatilho *pre-token* do Cognito produz (`sub`, `email`, claims `mfp:*` de família, papel e `guardian_of` — [ADR-0015](0015-identidade-cognito-com-google-federado.md)) | Exercita o mesmo fluxo de login dos clientes (navegador + PKCE) sem Google nem conta AWS; troca de persona em segundos para testar a matriz de autorização |
| Borda | **Gateway local** (Node, `codigo/ambiente-local/gateway`) numa origem única (`http://localhost:4000`) com o **mesmo mapa de paths** da borda real ([ADR-0003](0003-dominio-e-roteamento-por-path.md)): `/` → landing, `/app/` → shell e remotes, `/api/<slug>/v1/commands/*` → `command-side`, `/api/<slug>/v1/queries/*` → `query-side`, `/agent/` → `api-agente`; `http://admin.localhost:4000` → `web-admin-app` | Mesma origem que em produção (sem CORS a mais, cookies e CSP parecidos); o gateway faz o papel do autorizador JWT do API Gateway: valida o token do emissor local pelo JWKS, recusa sem token onde a rota é protegida e repassa as claims ao serviço no header `x-dev-actor` (aceito só em `local`/`test`) |
| `api-agente` | **Processo Node** na porta `8080` com o contrato do AgentCore (`/ping`, `/invocations`); chama os serviços **pelo gateway** com o token do usuário, como em AWS ([ADR-0017](0017-assistente-com-capacidades-do-usuario.md)) | Mesmo contrato e mesmo caminho de autorização; `agentcore dev` é opcional, não obrigatório |
| LLM | Modo `mock` (padrão): adaptador determinístico da porta do LLM com respostas e chamadas de ferramenta roteirizadas. Modo `dev`: o provedor real na conta `mfp-dev` (região `us-east-1`; provedor conforme o [ADR-0024](0024-provedor-llm-amazon-bedrock.md), hoje adiado), com as credenciais SSO do desenvolvedor (perfil `Developer`) | Mock: grátis, offline, reprodutível. `dev`: só quando o comportamento do modelo importa (avaliação do assistente), e o custo entra no orçamento de `dev` (US$ 20/mês, PQ-068) |
| `web-app` | Shell (`3000`) e remotes (`3101`–`3109`) em `webpack serve`; um `config.json` local aponta os remotes para os `mf-manifest.json` dos dev servers, `apiBaseUrl`/`agentBaseUrl` vazios (mesma origem, via gateway) e o login para o emissor local. Remote que não interessa à mudança pode ser servido **já buildado** (estático, pelo gateway) para economizar memória | Mesmo mecanismo de descoberta do ADR-0032; a falha de um remote continua isolada |
| `web-admin-app` e `landing-page` | Vite dev server (`3200` e `3300`, porta fixa com `strictPort`) | Já é o padrão dos dois apps; a landing passa a ter porta fixa para não colidir |
| Apps nativos | Emulador Android e simulador iOS no Mac do desenvolvedor apontando para a borda local (`http://10.0.2.2:4000` no emulador Android; `http://localhost:4000` no simulador iOS), numa configuração **local** só de depuração (exceção de texto claro restrita ao host local: *network security config* no Android, `NSAllowsLocalNetworking` no iOS) | Permite rodar os testes com dispositivo (ADR-0036) contra um back-end controlado; links universais e App Links continuam só em `dev` |

### 2. Perfis

| Perfil | O que sobe | Uso |
|---|---|---|
| `memoria` | Só os processos pedidos, com `STORE=memory` e `auth.mode: "dev"`; **sem Docker** | Trabalho dentro de um serviço ou de um frontend; o mais rápido |
| `completo` (padrão) | Emuladores em Docker + gateway + roteador de eventos + todos os serviços, projetores, `api-agente` (LLM `mock`) e frontends | Mudanças transversais; testes de dispositivo; E2E local |
| `hibrido-dev` | `completo`, trocando o emissor local pelo **pool Cognito de `dev`** (login Google real; exige callbacks `http://localhost:4000/...` registrados no app client de `dev` e o e-mail do desenvolvedor na allowlist de `dev` — [ADR-0015](0015-identidade-cognito-com-google-federado.md), PQ-073) e/ou o LLM `mock` pelo LLM de `dev` | Verificar o login real ou o comportamento do modelo; depende do `dev` e de credenciais SSO |

Opções que valem para qualquer perfil: `--only <componentes>` (sobe só parte; o resto fica de fora ou estático) e `--llm mock|dev`.

### 3. Um comando para subir e derrubar

Scripts na raiz do workspace (`codigo/package.json`) chamando um orquestrador em `codigo/ambiente-local/scripts/` (Node 26, sem dependência nova obrigatória):

| Comando | Efeito |
|---|---|
| `pnpm local:up [--profile completo] [--only ...] [--llm mock]` | Confere pré-requisitos (Node 26.14.0, pnpm, Docker), sobe os emuladores (`docker compose`), cria tabelas e filas, inicia os processos com logs prefixados e espera o `/health` de cada um |
| `pnpm local:seed` | Carrega os dados sintéticos (item 4) |
| `pnpm local:status` | Lista o que está de pé, portas e URLs |
| `pnpm local:logs [componente]` | Segue os logs |
| `pnpm local:down` | Para processos e containers (mantém os volumes) |
| `pnpm local:reset` | `down` + apaga volumes + `up` + `seed` |

Ambientes em paralelo (vários *worktrees* do git, vários agentes de IA): variável `MFP_LOCAL_PORT_OFFSET` (soma um deslocamento a todas as portas) e nome de projeto do `docker compose` derivado da pasta.

### 4. Dados de seed

- **Somente sintéticos**, nunca dados reais nem cópia de `dev`/`prod` (regra 9 do `AGENTS.md`; [`privacidade-e-conformidade`](../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md)).
- Carregados **pelos próprios commands dos serviços** (pelo gateway, com o token da persona), não por escrita direta nas tabelas: o seed exercita o código real e não diverge quando o modelo de dados muda. Exceção: catálogo base de alimentos (dados de referência dos EUA primeiro, PQ-147), carregado pelo caminho do backoffice quando existir.
- Conjunto mínimo de personas e famílias (o mesmo das jornadas E2E de [`06-qualidade`](../../../06-qualidade/estrategia-de-testes/README.md)): família A com dois administradores, um adulto membro, um menor gerenciado sem conta, um menor com conta vinculada e um convite pendente; família B (para testar isolamento entre famílias); um usuário sem família; um operador do backoffice por papel.
- Arquivos versionados em `codigo/ambiente-local/seed/`; idempotentes (rodar duas vezes não duplica).

### 5. Fonte única para o que o IaC também declara

Para o ambiente local não divergir de `dev`/`prod`:
- **Tabelas** (chaves, índices, TTL, Streams) e **assinaturas de eventos** (evento → fila do consumidor, DLQ) de cada serviço ficam declaradas **uma vez**, como dados lidos tanto pela pilha CDK ([ADR-0008](0008-iac-aws-cdk-typescript.md)) quanto pelo bootstrap local e pelo roteador de eventos. Onde morar essa declaração (no pacote do serviço ou em `codigo/infra`) fica para a implementação da primeira pilha (pergunta 2).
- **Claims das personas** seguem o contrato do gatilho *pre-token* do Cognito; mudou o contrato, muda o mapeamento do emissor local no mesmo PR.

### 6. Uso em mudanças transversais

1. Branch com o contrato (`codigo/contratos`), os serviços e os frontends afetados.
2. `pnpm local:up --only <serviços e apps afetados>` (o resto estático ou fora) e `pnpm local:seed`.
3. Desenvolver com recarga a quente; rodar os testes de unidade de cada pacote e os testes ponta a ponta locais (Playwright para web; instrumentados em emulador/simulador para mobile; casos da avaliação do assistente com LLM `mock`).
4. Anexar as evidências ao PR, na seção "Ambiente local" do template (ADR-0036).
5. Depois do merge, o `dev` é a primeira integração com a AWS real (portão G2).

Ninguém precisa publicar em `dev` para testar a mudança de outra pessoa: cada desenvolvedor (ou agente) tem o próprio ambiente.

### 7. Limites: o que só se verifica no `dev`

| Fica para o `dev` | Motivo |
|---|---|
| Login gerenciado do Cognito, federação Google, gatilho *pre-token* real, restrição a contas convidadas (PQ-073) | Emissor local só imita as claims (o perfil `hibrido-dev` cobre parte) |
| Autorizador JWT, limites e logs do API Gateway; CloudFront (cache, Functions, cabeçalhos de segurança, SPA fallback), WAF | O gateway local só reproduz o roteamento por path e a validação do token |
| Permissões IAM de menor privilégio, SCPs, KMS | Não há IAM local; erro de permissão só aparece em AWS |
| Runtime `nodejs26.x` na Lambda, cold start, memória, timeouts, empacotamento esbuild executado na Lambda | Local é Node no host |
| Semântica exata de Streams, Pipes, regras do EventBridge e SQS (ordem, reentrega, lote, atrasos) | Roteador e ElasticMQ são aproximações; idempotência e DLQ precisam ser provadas em `dev` (RNF-DISP-006) |
| AgentCore Runtime (microVM, sessão, streaming pela borda, propagação de identidade) e limites/cotas do provedor de LLM | Local é o mesmo contrato HTTP, não o runtime gerenciado |
| App Links / Universal Links (`/.well-known/*` em HTTPS no domínio real) e distribuição interna (TestFlight, faixa interna da Play) | Exigem domínio e lojas |
| Telemetria real (CloudWatch, X-Ray, RUM, Crashlytics, GA4), alarmes, Synthetics, custo | Localmente os logs vão para o console; GA4 fica desligado ou em modo de depuração |
| Desempenho e carga (k6), consistência eventual medida (p95) | Máquina local não representa a nuvem |

## Alternativas consideradas

| Opção | Prós | Contras | Motivo |
|---|---|---|---|
| **LocalStack** (imagem única) | Emulação ampla, inclusive deploy do próprio template do CDK | Exige conta e token desde 23/03/2026; plano gratuito só para uso não comercial; Cognito só nos planos pagos (Base a partir de US$ 39/mês); repositório arquivado; imagem antiga congelada sem correções | Rejeitada: custo fixo e licença incompatíveis com "custo tendendo a zero" e com um produto comercial |
| **Floci** (MIT) | Gratuito, sem conta; DynamoDB + Streams, SQS, EventBridge + Pipes e Cognito num container leve; compatível com a porta e os scripts do LocalStack | Projeto novo (2026), comunidade pequena, lacunas de paridade relatadas; Cognito sem login gerenciado confirmado | **Alternativa reavaliável**: se amadurecer, pode substituir DynamoDB Local + ElasticMQ + roteador próprio sem mudar os serviços (todos usam o SDK com endpoint configurável). Revisitar antes da implementação (pergunta 1) |
| **docker compose próprio com emuladores de propósito único** (DynamoDB Local + ElasticMQ + emissor OIDC) + roteador de eventos próprio | Componentes oficiais ou maduros, gratuitos, sem conta; cada peça substituível | Escrever e manter o roteador de eventos e o executor de projetores (código pequeno, mas nosso) | **Escolhida** |
| **AWS SAM CLI** (`sam local start-api`) | Executa o handler Lambda de verdade, com o formato de evento do API Gateway | Sem `nodejs26.x` ainda; um container por invocação (lento); não cobre EventBridge/SQS; exige template SAM paralelo ao CDK | Rejeitada para o dia a dia; pode servir para depurar um handler específico quando suportar Node 26 |
| **Serviços no modo memória** (`STORE=memory`) apenas | Zero dependência; já existe | Sem eventos entre serviços nem persistência: não atende a mudanças transversais | Mantida como perfil `memoria`, não como estratégia completa |
| **cognito-local** | Emula a API de User Pools e gera JWT verificável | Só `USER_PASSWORD_AUTH`; sem login gerenciado, `/oauth2/*`, PKCE nem Google | Rejeitada: os clientes usam authorization code + PKCE |
| **Pool Cognito do `dev` como padrão** | Login idêntico ao real | Depende do `dev`, de internet e de contas Google convidadas; troca de persona lenta | Mantido como perfil `hibrido-dev`, não como padrão |
| **Tudo em containers** (serviços e frontends também em Docker) | Ambiente mais "igual" entre máquinas | Recarga a quente e depuração piores; mais memória; o Node 26.14.0 já é fixado pelo `.nvmrc` | Rejeitada: só os emuladores vão para Docker |

## Consequências

- (+) Mudanças transversais e testes com dispositivo deixam de depender do `dev`; vários desenvolvedores e agentes trabalham em paralelo, cada um com seu ambiente.
- (+) Sem custo fixo nem conta de terceiros (exceto o perfil `hibrido-dev` e o LLM `dev`).
- (+) O código de produção não muda: só variáveis (`SERVICE_ENV=local`, `STORE=dynamodb`, endpoints do SDK) e o `config.json` local.
- (−) Código novo a manter em `codigo/ambiente-local/`: orquestrador, gateway, roteador de eventos, executor de projetores, seed.
- (−) Docker passa a ser pré-requisito para o perfil `completo`.
- (−) Aproximações (seção 7) podem mascarar problemas que só aparecem em AWS; o portão G2 em `dev` continua obrigatório.
- Componentes:
  - `servicos-cqrs`: portas locais fixas por serviço (tabela em [`codigo/ambiente-local`](../../../codigo/ambiente-local/README.md)), resolvendo o conflito do `_template-servico` com o shell do `web-app`; projetor exposto também como função chamável pelo executor local; tabelas e assinaturas declaradas como dados (item 5).
  - `api-agente`: adaptador `mock` da porta do LLM como parte do código (também usado nos testes da CI).
  - `web-app`, `web-admin-app`, `landing-page`: um `config.json` do perfil `completo` (login no emissor local, API na mesma origem); porta fixa da landing.
  - `app-android`, `app-ios`: configuração local só de depuração (URL base e exceção de texto claro restrita ao host local).
  - `codigo/infra`: expõe as definições de tabela e assinatura para o ambiente local.
  - Documentação: [`07-devops/ambientes`](../../../07-devops/ambientes/README.md) (o ambiente `local` na matriz), [`06-qualidade/estrategia-de-testes`](../../../06-qualidade/estrategia-de-testes/README.md) (o que roda no ambiente local).
- Próximo passo: implementar o perfil `completo` junto com o primeiro serviço real (`servico-identidade-familia`), antes do primeiro deploy.

## Perguntas em aberto

1. Reavaliar o Floci na implementação (paridade de Streams + Pipes + SQS) para eventualmente substituir DynamoDB Local + ElasticMQ + roteador próprio?
2. Onde fica a declaração única de tabelas e assinaturas de eventos de cada serviço: no pacote do serviço (dados lidos pelo CDK) ou em `codigo/infra`?
3. Os apps nativos ganham uma variante/configuração `local` própria (flavor Android, configuração XcodeGen) ou só uma substituição da URL base na variante `dev` em builds de depuração?
4. Um job da CI deve subir o perfil `completo` (Docker em runner Linux, LLM `mock`) para testes de integração entre serviços antes do merge, quando houver dois serviços com eventos entre si?

## Fontes (consultadas em 2026-12-07)

- LocalStack: [mudanças de preço e empacotamento para 2026](https://blog.localstack.cloud/2026-upcoming-pricing-changes/), [o futuro da entrega dos emuladores](https://blog.localstack.cloud/the-road-ahead-for-localstack/), [aviso de fim da imagem Community (spring-cloud-aws #1586)](https://github.com/awspring/spring-cloud-aws/issues/1586).
- Floci: [repositório](https://github.com/floci-io/floci), [site](https://floci.io/aws/), [análise de terceiros](https://byreference.net/floci/).
- DynamoDB Local: [documentação da AWS](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DynamoDBLocal.html), [histórico de versões](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DynamoDBLocalHistory.html), [imagem Docker](https://hub.docker.com/r/amazon/dynamodb-local).
- ElasticMQ: [repositório](https://github.com/softwaremill/elasticmq), [versões](https://github.com/softwaremill/elasticmq/releases).
- AWS SAM CLI: [`sam local start-api`](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/sam-cli-command-reference-sam-local-start-api.html), [pedido de suporte a `nodejs26.x` (#8953)](https://github.com/aws/aws-sam-cli/issues/8953), [PR #9420](https://github.com/aws/aws-sam-cli/pull/9420).
- cognito-local: [repositório e matriz de funcionalidades](https://github.com/jagregory/cognito-local).
- mock-oauth2-server: [repositório](https://github.com/navikt/mock-oauth2-server), [versões](https://github.com/navikt/mock-oauth2-server/releases).
- AgentCore: [porta e caminho de invocação](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-configure-invocation.html), [referência da CLI](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agentcore-cli-reference.html).
- Module Federation: [integração com webpack](https://module-federation.io/integrations/bundler/webpack), [lançamento do MF 2.0](https://github.com/module-federation/core/discussions/2397).
