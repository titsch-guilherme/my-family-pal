---
id: ARQ-ADR-INDICE
status: proposto
deriva_de: [03-arquitetura/README.md]
afeta: [03-arquitetura, 04-componentes, codigo]
atualizado: 2026-12-08
---

# Decisões de arquitetura (ADR)

Registro de todas as decisões estruturais do sistema, com **numeração única** (nunca reutilizada). Formato e regras: [`03-arquitetura/README.md`](../../README.md#como-registrar-uma-decisão-adr). Um ADR `aprovado` não tem a decisão editada; mudanças estruturais geram novo ADR e o anterior passa a `substituido`. Acréscimos decididos pelo responsável que não contradizem a decisão entram como seção datada "Evolução decidida" (ex.: ADR-0011, ADR-0012, ADR-0015 em 2026-12-07).

Status possíveis: `proposto` → `aprovado` → (`substituido` | `obsoleto`).

**Revisão do responsável (2026-12-07, iteração 07):** ADR-0001, ADR-0003 a ADR-0023 e ADR-0025 a ADR-0030 **aprovados**; ADR-0002 **aprovado com mudança** (região primária `us-east-1` em vez de `sa-east-1`, PQ-067); ADR-0024 **adiado** (continua `proposto`; retomar ao implementar o `api-agente`); ADR-0031 a ADR-0034 (iteração 06) e ADR-0035/ADR-0036 (iteração 07) **propostos, aguardando revisão**.

## Faixas reservadas (iteração 4)

Para permitir escrita em paralelo, os números foram reservados por tema. Novos ADRs depois da iteração 4 seguem a sequência a partir de **ADR-0031**, sem faixas. A iteração 06 usou ADR-0031 a ADR-0034; a iteração 07, ADR-0035 e ADR-0036; a iteração da landing page (2026-12-08), ADR-0037. A implementação de identidade e família (2026-12-09) usou ADR-0041 (renumerado de 0038); o módulo 03, ADR-0038 a ADR-0040; os requisitos compartilhados (2026-12-10), ADR-0042; a auditoria de desenvolvimento (2026-12-10), ADR-0043 e ADR-0044. O módulo 02 (alimentação, 2026-12-12) usou ADR-0046 a ADR-0050 (ADR-0045 está reservado na branch da auditoria de desenvolvimento). As variantes dos apps nativos (2026-12-13) usaram ADR-0051. O módulo 04 (assistente, 2026-12-13) usou ADR-0052 a ADR-0056 e ADR-0063 a ADR-0065; a distribuição e a assinatura dos apps (2026-12-13) usou ADR-0057; ADR-0058 a ADR-0062 estão em uso por outras frentes ainda não mescladas (ADR-0060 a ADR-0062 são do backoffice). ADR-0066 é da frente de E2E caixa preta (login de teste, branch ainda não mesclada); a garantia de nenhum mock na AWS (2026-12-13) usou ADR-0067; o "Sobre o app" (2026-12-13), ADR-0068. O ADR-0069 é do backoffice, o ADR-0070 do Início (branch ainda não mesclada) e o login por e-mail e senha (2026-12-14) usou ADR-0071; os controles de plataforma do assistente (2026-12-14), ADR-0072; os alarmes agregados por conta (2026-12-14), ADR-0073; as cargas de dados (2026-12-14), ADR-0074; a relevância na busca de alimentos (2026-12-15), ADR-0075; a busca de exercícios (2026-12-15), ADR-0076. **Próximo número livre: ADR-0077.**

| Faixa | Tema | Onde o detalhe mora |
|---|---|---|
| ADR-0001 a ADR-0009 | Infraestrutura, AWS, domínio, ambientes, IaC, compute | `03-arquitetura/01-sistema/07-infraestrutura/`, `07-devops/` |
| ADR-0010 a ADR-0014 | Observabilidade, logging, tracing, feature toggles | `03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/` |
| ADR-0015 a ADR-0024 | Arquitetura de sistema e componentes | `01`, `03`–`06` de `01-sistema/` e `02-por-componente/` |
| ADR-0025 a ADR-0029 | Design system e plataformas visuais | `05-design/design-system/` |
| ADR-0030 | Organização do repositório | `AGENTS.md`, `codigo/` |
| ADR-0031 a ADR-0034 | Iteração 06 — stack e modularização (sem faixa reservada; sequência normal) | `03-arquitetura/01-sistema/09-modulos-e-camadas/`, `03-arquitetura/02-por-componente/` |
| ADR-0035 e ADR-0036 | Iteração 07 — ambiente local, workflows de CI, templates de PR e testes de dispositivo locais | `07-devops/`, `06-qualidade/`, seção "CI e testes" de cada `03-arquitetura/02-por-componente/<c>` |
| ADR-0037 | Landing page (2026-12-08): lista de espera (PQ-009 decidida: a landing é lançada antes do app) | `03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-lista-de-espera.md`, `codigo/contratos/waitlist/` |
| ADR-0038 | Identidade e família (2026-12-09): token de convite cifrado para compartilhar de novo | `03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md`, `codigo/servicos/servicos-cqrs/servico-identidade-familia` |
| ADR-0042 | Início e requisitos compartilhados (2026-12-10): offline first para exibir, online first para agir. ADR-0041 e ADR-0043 estão nas seções do módulo 01 e de qualidade | `01-requisitos-funcionais/07-inicio`, `09-modulos-e-camadas` |

## Índice


### Infraestrutura, AWS, domínio, ambientes, IaC, compute

| ADR | Título | Status |
|---|---|---|
| [ADR-0001](0001-estrategia-multi-conta-aws.md) | Estratégia multi-conta AWS e isolamento de ambientes | `aprovado` |
| [ADR-0002](0002-regiao-aws-primaria.md) | Região AWS primária: `us-east-1` (única região; edge e workload) | `aprovado` (com mudança: `us-east-1` em vez de `sa-east-1`) |
| [ADR-0003](0003-dominio-e-roteamento-por-path.md) | Domínio `my-family-pal.com` e roteamento por path no CloudFront | `aprovado` |
| [ADR-0004](0004-frontends-estaticos-s3-cloudfront.md) | Frontends web estáticos em S3 privado + CloudFront | `aprovado` |
| [ADR-0005](0005-serverless-first-e-rede-sem-vpc.md) | Serverless-first, custo ocioso ~zero e sem VPC por padrão | `aprovado` |
| [ADR-0006](0006-compute-servicos-cqrs-lambda.md) | Compute dos serviços CQRS: AWS Lambda + API Gateway HTTP API | `aprovado` |
| [ADR-0007](0007-compute-api-agente.md) | Compute do `api-agente`: Bedrock AgentCore Runtime, com Lambda streaming como plano B | `aprovado` |
| [ADR-0008](0008-iac-aws-cdk-typescript.md) | Infraestrutura como código com AWS CDK v2 (TypeScript) | `aprovado` |
| [ADR-0009](0009-ci-cd-github-actions-oidc.md) | CI/CD com GitHub Actions, OIDC por conta e promoção dev → prod | `aprovado` |

### Observabilidade, logging, tracing, feature toggles

| ADR | Título | Status |
|---|---|---|
| [ADR-0010](0010-logging-e-tracing.md) | Logging estruturado e tracing distribuído | `aprovado` |
| [ADR-0011](0011-metricas-alertas-e-dashboards.md) | Métricas, alertas e dashboards | `aprovado` |
| [ADR-0012](0012-monitoramento-mobile-e-web.md) | Monitoramento de mobile e frontends web | `aprovado` |
| [ADR-0013](0013-feature-toggles.md) | Feature toggles | `aprovado` |
| [ADR-0014](0014-privacidade-retencao-e-amostragem-da-telemetria.md) | Privacidade, retenção e amostragem da telemetria | `aprovado` |

### Arquitetura de sistema e componentes

| ADR | Título | Status |
|---|---|---|
| [ADR-0015](0015-identidade-cognito-com-google-federado.md) | Identidade com Amazon Cognito, Google federado e claims de família | `aprovado` |
| [ADR-0016](0016-linguagem-e-runtime-do-back-end.md) | Linguagem e runtime do back-end: TypeScript em Node.js (arm64) | `aprovado` |
| [ADR-0017](0017-assistente-com-capacidades-do-usuario.md) | O assistente age com as capacidades do usuário (repasse do token no MVP) | `aprovado` |
| [ADR-0018](0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) | Contratos CQRS: commands e queries RPC sobre HTTP, eventos em CloudEvents, JSON Schema | `aprovado` |
| [ADR-0019](0019-eventos-com-eventbridge-sqs-e-outbox.md) | Eventos com EventBridge + SQS e outbox via DynamoDB Streams e EventBridge Pipes | `aprovado` |
| [ADR-0020](0020-persistencia-dynamodb-tabela-por-servico.md) | Persistência: DynamoDB on-demand, tabelas por serviço, estado atual + outbox, chave por família | `aprovado` |
| [ADR-0021](0021-frontends-web-em-react-com-vite.md) | Frontends web em React + Vite: SPAs e landing pré-renderizada (linha do `web-app` substituída pelo ADR-0032) | `aprovado` |
| [ADR-0022](0022-mobile-nativo-versoes-minimas-e-layout-adaptativo.md) | Apps mobile nativos: Kotlin/Compose (minSdk 30) e Swift/SwiftUI (iOS 26), adaptativos | `aprovado` |
| [ADR-0023](0023-convites-por-link-universal-e-deferred-deep-link.md) | Convites por link universal, share nativo e deferred deep link sem terceiros | `aprovado` |
| [ADR-0024](0024-provedor-llm-amazon-bedrock.md) | Provedor de LLM: Amazon Bedrock (proposto) | `proposto` — decisão adiada em 2026-12-07; **volta para decisão com o módulo 04** (atualização de 2026-12-13, `IA-P-12`) |

### Design system e plataformas visuais

| ADR | Título | Status |
|---|---|---|
| [ADR-0025](0025-tokens-como-fonte-unica-e-geracao-com-style-dictionary.md) | Tokens como fonte única e geração para as plataformas com Style Dictionary | `aprovado` |
| [ADR-0026](0026-componentes-nativos-tematizados-por-plataforma.md) | Componentes nativos de cada plataforma, tematizados pelos tokens | `aprovado` |
| [ADR-0027](0027-paleta-da-marca-sem-cor-dinamica-e-liquid-glass-no-chrome.md) | Paleta da marca (sem cor dinâmica) e Liquid Glass só na moldura do iOS 26 | `aprovado` |
| [ADR-0028](0028-layout-adaptativo-por-classes-de-janela.md) | Layout adaptativo por classes de largura de janela | `aprovado` |
| [ADR-0029](0029-iconografia-e-fontes-empacotadas.md) | Iconografia única (Lucide) e fontes empacotadas (DM Sans e Fraunces) | `aprovado` |

### Organização do repositório

| ADR | Título | Status |
|---|---|---|
| [ADR-0030](0030-codigo-em-pasta-raiz-codigo.md) | Código e testes em `codigo/`, documentação em `04-componentes` | `aprovado` |

### Iteração 06 — stack e modularização

Catálogo de módulos, camadas e versões de toolchain: [`09-modulos-e-camadas`](../09-modulos-e-camadas/README.md).

| ADR | Título | Status |
|---|---|---|
| [ADR-0031](0031-apps-mobile-multi-modulares.md) | Apps mobile multi-modulares: módulos `core` + `feature`, camadas hexagonais; Kotlin 2.5 / Swift 6.4.3 | `proposto` — aguardando revisão |
| [ADR-0032](0032-frontends-web-react-hexagonal-e-microfrontends.md) | Frontends web: React 19.3.1 em Node 26.14.0, hexagonal; `web-app` em microfrontends com webpack 5 + Module Federation 2 | `aprovado` (2026-12-08, revisão holística) |
| [ADR-0033](0033-microsservicos-fastify-hexagonal.md) | Microsserviços: Fastify 5.12.8 em Node 26.14.0, hexagonal, em Lambda via `@fastify/aws-lambda`; template de serviço | `proposto` — aguardando revisão |
| [ADR-0034](0034-monorepo-js-pnpm-node-26.md) | Monorepo JS/TS: pnpm workspaces em `codigo/`, Node 26.14.0 fixado, TypeScript 7, Vitest, versões exatas | `proposto` — aguardando revisão |

### Iteração 07 — ambiente local, CI e Definition of Done

Criados pelo agente devops-qualidade; a seção "CI e testes" de cada componente em [`02-por-componente`](../../02-por-componente/README.md) aponta para eles.

| ADR | Título | Status |
|---|---|---|
| [ADR-0035](0035-ambiente-local-completo.md) | Ambiente local completo (subir todos os serviços localmente para mudanças transversais, sem depender de `dev`) | `proposto` |
| [ADR-0036](0036-workflows-github-templates-de-pr-e-testes-locais.md) | Estrutura de `.github/workflows` (`ci-<componente>`, `deploy-dev`/`deploy-prod`, reutilizáveis `_*`), templates de PR por aplicação (Definition of Done) e testes de dispositivo locais com evidência no PR | `proposto` |

### Landing page (2026-12-08)

| ADR | Título | Status |
|---|---|---|
| [ADR-0037](0037-lista-de-espera-da-landing.md) | Lista de espera da landing: serviço próprio (`servico-lista-de-espera`, slug `waitlist`), duplo opt-in com Amazon SES e inscrição sem data de vencimento | `aprovado` (2026-12-08, revisão holística); ajustado no mesmo dia pela decisão LND-P-01 (sem vencimento, aviso de lançamento como requisito futuro), volta à próxima rodada |

### Apps: armazenamento local e segundo plano (2026-12-09)

| ADR | Título | Status |
|---|---|---|
| [ADR-0038](0038-armazenamento-local-nos-apps.md) | Armazenamento local nos apps: o que fica no aparelho (preferências, cache, trabalho em andamento, fila de envio), onde, com que proteção e por quanto tempo | `aprovado` (2026-12-10, revisão holística) |
| [ADR-0039](0039-execucao-em-segundo-plano-nos-apps.md) | Execução em segundo plano nos apps mobile: Live Activity no iOS; worker do WorkManager em primeiro plano (tipo `health`) com notificação fixa no Android; web-app fora | `aprovado` (2026-12-10, revisão holística); permissões do Android substituídas pelo ADR-0040 |
| [ADR-0040](0040-privacidade-do-treino-em-segundo-plano.md) | Privacidade do treino em segundo plano: `HIGH_SAMPLING_RATE_SENSORS` no lugar de `ACTIVITY_RECOGNITION` no Android; conteúdo mínimo na tela de bloqueio, sem cargas nem nome do dependente | `aprovado` (2026-12-10, revisão holística) |
| [ADR-0042](0042-offline-first-para-leitura-online-first-para-acoes.md) | Offline first para exibir dados do usuário (cache de leitura, atualização em segundo plano) e online first para ações; sem rede, só preferências do próprio membro e trabalho em andamento previsto em requisito são enfileirados | `aprovado` (2026-12-11, revisão holística) |

### Identidade e família (2026-12-09)

| ADR | Título | Status |
|---|---|---|
| [ADR-0041](0041-token-de-convite-cifrado-com-kms.md) | Token de convite guardado também cifrado com uma chave KMS do serviço, para compartilhar de novo o mesmo link | `aprovado` (2026-12-09, decisão do responsável) |

### Qualidade (2026-12-10)

| ADR | Título | Status |
|---|---|---|
| [ADR-0043](0043-auditoria-de-desenvolvimento-por-rf.md) | Auditoria de desenvolvimento por RF: um relatório holístico por módulo (requisito, specs, registro de validação, testes executados e capturas), com mídias fora do git | `aprovado` (2026-12-10, revisão holística) |
| [ADR-0044](0044-gate-de-auditoria-e-evidencias-moveis-automatizadas.md) | Auditoria de desenvolvimento como portão antes do PR (substitui as evidências avulsas) e evidências móveis automatizadas: testes de captura nativos (Roborazzi, swift-snapshot-testing) e E2E móvel com Maestro | `aprovado` (2026-12-10, decisão do responsável na revisão r03) |

### Alimentação (2026-12-12)

| ADR | Título | Status |
|---|---|---|
| [ADR-0046](0046-catalogo-base-de-alimentos-fontes-e-licencas.md) | Catálogo base de alimentos: cópia própria e versionada, USDA FoodData Central e Open Food Facts (banco separado sob ODbL) | `aprovado` (2026-12-12, revisão holística) |
| [ADR-0047](0047-valores-nutricionais-medidas-e-valores-congelados.md) | Valores nutricionais por 100 g ou 100 mL, medidas convertidas no serviço e valores congelados no registro | `aprovado` (2026-12-12, revisão holística) |
| [ADR-0048](0048-leitor-de-codigo-de-barras.md) | Leitor de código de barras no aparelho, sem enviar imagem, e digitação na web | `aprovado` (2026-12-12, revisão holística) |
| [ADR-0049](0049-registro-do-diario-sem-conexao.md) | Registro no próprio diário sem conexão (exceção ao ADR-0042) | `rejeitado` (2026-12-12, ALI-P-36: ações online first, offline só leitura) |
| [ADR-0050](0050-geracao-do-cardapio-por-otimizacao-no-servico.md) | Geração do cardápio por otimização determinística no serviço; o assistente só pede e explica | `aprovado` (2026-12-12, revisão holística) |
| [ADR-0060](0060-identidade-dos-operadores-sso-passkey-e-mfa.md) | Identidade dos operadores: pool do backoffice com SSO entre frontend, API e MCP, passkey preferida e MFA obrigatório | `aprovado` (2026-12-13, revisão holística) |
| [ADR-0061](0061-api-de-gestao-contrato-unico-espelho-administrativo-e-lotes.md) | API de gestão: contrato administrativo único, espelho dos comandos do app e lotes assíncronos | `aprovado` (2026-12-13, revisão holística) |
| [ADR-0062](0062-servidor-mcp-do-backoffice.md) | Servidor MCP do backoffice: componente próprio, recurso OAuth do pool do backoffice e ferramentas geradas do contrato administrativo | `aprovado` (2026-12-13, revisão holística) |
| [ADR-0052](0052-laco-proprio-do-agente-sobre-a-api-converse.md) | Laço do agente próprio, em TypeScript, sobre a API Converse (responde PQ-046) | `aprovado` (2026-12-13, revisão holística) |
| [ADR-0053](0053-qualidade-do-assistente-por-telemetria-e-observabilidade.md) | Qualidade do assistente: testes determinísticos para o sistema, telemetria e observabilidade para o modelo (reescrito depois da rodada r01; a avaliação automatizada foi para o backlog) | `aprovado` (2026-12-13, revisão holística) |
| [ADR-0054](0054-propostas-do-assistente-com-salvamento-atomico.md) | Propostas do assistente: validadas pelo sistema e salvas de uma vez | `aprovado` (2026-12-13, revisão holística) |
| [ADR-0055](0055-fotos-enviadas-ao-assistente-com-processamento-efemero.md) | Fotos enviadas ao assistente: envio direto, leitura única e descarte | `aprovado` (2026-12-13, revisão holística) |
| [ADR-0056](0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema.md) | Conversa por fluxo de eventos tipados; cartões são do sistema, não do modelo | `aprovado` (2026-12-13, revisão holística) |
| [ADR-0063](0063-limite-de-tentativas-e-de-passos-do-agente.md) | Limite de tentativas e de passos do agente por pedido, para conter custo | `aprovado` (2026-12-13, revisão holística) |
| [ADR-0064](0064-ditado-por-voz-com-transcricao-no-aparelho.md) | Ditado por voz: a fala vira texto no aparelho; o servidor só recebe texto | `aprovado` (2026-12-13, revisão holística) |
| [ADR-0065](0065-modo-treino-do-assistente-sobre-a-sessao-do-aparelho.md) | Modo treino do assistente: o painel é do app e a sessão é a do aparelho | `aprovado` (2026-12-13, revisão holística) |
| [ADR-0068](0068-lista-de-licencas-gerada-no-build.md) | Lista de licenças de código aberto gerada no build de cada app (AboutLibraries no Android, gerador próprio no iOS e plugin próprio de webpack no web-app) | `aprovado` (2026-12-13, revisão holística) |

### Apps nativos (2026-12-13)

| ADR | Título | Status |
|---|---|---|
| [ADR-0051](0051-variantes-mock-dev-prod-dos-apps-nativos.md) | Variantes `mock`, `dev` e `prod` nos apps nativos: adaptadores simulados fora do binário de dev e prod | `aprovado` (2026-12-13) |
| [ADR-0057](0057-distribuicao-e-assinatura-dos-apps.md) | Distribuição da variante dev pelo Firebase App Distribution e assinatura de release na CI | `aprovado` (2026-12-13) |

### Qualidade e testes (2026-12-13)

| ADR | Título | Status |
|---|---|---|
| [ADR-0066](0066-e2e-caixa-preta-e-login-de-teste.md) | E2E caixa preta contra o ambiente real (Maestro e Playwright sem mock, a partir de conta vazia) e login de teste por e-mail e senha atrás de toggle, só em dev (seções 2 e 3 revistas pelo ADR-0071, proposto) | `aprovado` (2026-12-13, revisão holística) |

### Identidade (2026-12-14)

| ADR | Título | Status |
|---|---|---|
| [ADR-0071](0071-login-por-email-e-senha-atras-de-toggle.md) | Login por e-mail e senha do produto, atrás de toggle em dev e prod, a partir do login de teste (cadastro, código por e-mail, esqueci a senha, troca de senha, vínculo com o Google pelo e-mail confirmado) | `aprovado` (2026-12-13, revisão holística) |

### Nenhum mock na AWS (2026-12-13)

| ADR | Título | Status |
|---|---|---|
| [ADR-0067](0067-nenhum-codigo-simulado-em-artefatos-de-dev-e-prod.md) | Nenhum código simulado em artefatos de dev e prod: exclusão no build (serviços, web, apps) e checagem do que foi gerado antes de publicar | `aprovado` |
| [ADR-0069](0069-catalogo-administrativo-unico-funcoes-do-backoffice-e-espelho-gerado.md) | Catálogo administrativo único, funções próprias do backoffice (`/api/backoffice/v1`) e espelho administrativo gerado (complementa o ADR-0061) | `aprovado` (2026-12-14, no chat do projeto) |
| [ADR-0070](0070-preferencias-do-membro-no-servidor.md) | Preferências do membro no servidor: ordem da navegação, atalhos do Início, primeiros passos e avisos dispensados na conta, no serviço de identidade e família; vale a mais recente por campo | `aprovado` (2026-12-14, revisão holística) |

### Controles de plataforma do assistente (2026-12-14)

| ADR | Título | Status |
|---|---|---|
| [ADR-0072](0072-controles-de-plataforma-do-assistente.md) | Controles de plataforma do assistente: origem `actor.via` nos serviços, suspensão por pessoa ou família, confirmação que só endurece sem deploy, detecções de segurança, fadiga de confirmação e dois critérios a mais para a PoC do ADR-0007 | `aprovado` (2026-12-14, revisão holística) |

### Alarmes agregados por conta (2026-12-14)

| ADR | Título | Status |
|---|---|---|
| [ADR-0073](0073-alarmes-agregados-por-conta.md) | Alarmes agregados por conta no lugar de alarmes por recurso: Lambda e EventBridge com um alarme por conta, DynamoDB e idade de fila só no dashboard, DLQ com alarme só em `prod`, teto fixo de volume de logs (de ~451 para 24 métricas de alarme, ~US$ 44 para ~US$ 1,40 por mês); revê o ADR-0011 | `aprovado` (2026-12-14, na thread) |

### Cargas de dados no deploy (2026-12-14)

| ADR | Título | Status |
|---|---|---|
| [ADR-0074](0074-cargas-de-dados-como-artefato-aplicado-no-deploy.md) | Cargas de dados como artefato versionado aplicado no deploy: gerador determinístico com manifesto, artefato pequeno no git e grande no S3, aplicação idempotente que não sobrescreve correção do backoffice, busca por índice FTS no S3; alimentos (pergunta 2 do ADR-0046), exercícios do free-exercise-db e receitas | proposto |
| [ADR-0075](0075-relevancia-na-busca-do-catalogo-base-de-alimentos.md) | Relevância na busca do catálogo base de alimentos: MiniSearch embarcado na Lambda no lugar do FTS5 (avaliado contra Orama), com regras de nome-cabeça, palavra inteira, plural, erro de digitação e categoria, e nomes pt-BR no catálogo (G + D); lista curada e uso da família no backlog | aprovado |
| [ADR-0076](0076-busca-de-exercicios-com-relevancia-no-app.md) | Busca de exercícios com relevância no app: catálogo inteiro baixado (corrige o limite de 100 do web), um algoritmo (regras do ADR-0075, sinônimos, erro de digitação, usados pelo membro) em TypeScript, Kotlin e Swift, com buscas de referência compartilhadas; o serviço e o assistente usam a mesma regra | aprovado |
| [ADR-0077](0077-portao-de-desenvolvimento-e-portao-de-qualidade.md) | Portão de desenvolvimento para o PR entrar e portão de qualidade para concluir o requisito | aprovado |
| [ADR-0078](0078-ler-a-propria-escrita-pela-versao-do-agregado.md) | Ler a própria escrita pela versão do agregado (`versions` no comando, `minVersion` na consulta), começando pela família; mantém o ADR-0042; implementação depende da medição do atraso (PQ-343) | proposto |
| [ADR-0079](0079-paleta-do-tema-escuro-mais-clara.md) | Tema escuro mais claro: base inteira sobe, nomes dos tokens ficam (FB-PLT-07) | proposto |
| [ADR-0080](0080-logo-sem-a-letra-e-por-tema.md) | Logo sem a letra, recorte da arte da marca, com versão clara, escura e de uma cor (FB-MAR-01, FB-MAR-02) | proposto |
| [ADR-0081](0081-portoes-por-capacidade.md) | Portões de código e de qualidade por capacidade; a auditoria de requisito continua por módulo. Complementa a ADR-0077 | aprovado |
| [ADR-0082](0082-idioma-e-unidades-nas-preferencias-do-membro.md) | Idioma e unidades nas preferências do membro (campos `language` e `units`), idioma por plataforma e conversão só nos apps. Complementa o ADR-0070 | proposto |
| [ADR-0084](0084-servidor-mcp-para-membros.md) | Servidor MCP para membros: componente próprio, acesso liberado membro a membro e token derivado. Complementa o ADR-0062 | aprovado |
| [ADR-0085](0085-e2e-do-mcp-e-do-assistente-sem-o-app.md) | E2E do MCP para membros e do assistente, isolados do app: três suítes, como e quando executar. Complementa o ADR-0066 e ajusta o ADR-0053. No item 5, a chave de teste é lida no GitHub pela role `mfp-dev-ci-e2e`, e não pela do deploy (`DEC-2454`) | aprovado |
| [ADR-0086](0086-servico-de-tarefas-e-calendario.md) | Serviço único para tarefas e calendário (`servico-tarefas-e-calendario`) | aprovado |
| [ADR-0087](0087-recorrencia-e-ocorrencias-calculadas-na-leitura.md) | Repetição e ocorrências calculadas na leitura, sem processo noturno | aprovado |
| [ADR-0088](0088-agendas-externas-somente-leitura.md) | Agendas externas somente leitura: conta Google e link iCalendar | aprovado |
| [ADR-0089](0089-lembretes-e-notificacoes-como-recurso-comum.md) | Lembretes e notificações como recurso comum (`servico-notificacoes`) | aprovado |
| [ADR-0090](0090-estrelas-como-extrato-e-habitos-na-leitura.md) | Estrelas como extrato e hábitos calculados na leitura | aprovado |
| [ADR-0091](0091-apresentacao-empacotada-e-registro-no-aparelho.md) | Apresentação empacotada no app, cenas nativas e registro no aparelho | aprovado |
| [ADR-0092](0092-montagem-do-cardapio-previa-do-dia-e-ingredientes-no-diario.md) | Montagem do cardápio com prévia do dia no serviço, barra calculada no aparelho e ingredientes congelados no diário | aprovado |
| [ADR-0093](0093-mcp-de-membros-aberto-a-qualquer-cliente.md) | MCP para membros aberto a qualquer cliente de IA, com permissão por cliente no app. Substitui a lista fechada do ADR-0084 (item 4) | aprovado (`DEC-2461`; na falta do parâmetro dos apps, `DEC-2462`) |
| [ADR-0094](0094-copia-rapida-dos-eventos-publicada-pelo-comando.md) | Cópia rápida dos eventos, publicada pelo próprio comando; o Pipe continua como garantia | aprovado pelo Guilherme em 2026-12-30 18:25 UTC ("ADR 94 aprovado"), com a `DEC-2345` |
| [ADR-0095](0095-modelo-do-assistente-pela-api-da-anthropic.md) | Modelo do assistente pela API da Anthropic, com a identidade da função e o filtro do Bedrock à parte. Substitui, em `dev`, o provedor do ADR-0024 | aprovado (`DEC-2531`) |
| [ADR-0096](0096-refeicao-do-cardapio-com-varios-itens.md) | Refeição do cardápio com vários itens: uma entrada por dia e refeição, com os itens dentro; uma porção para o prato inteiro | aprovado (`DEC-2700`) |

## Relações importantes entre ADRs

| ADR | Depende de / relaciona-se com |
|---|---|
| ADR-0017 (assistente com capacidades do usuário) | ADR-0015 (emissor de tokens), ADR-0007 (compute do agente: a PoC precisa confirmar o repasse do token), ADR-0024 (LLM), ADR-0072 (origem nos serviços e gatilho novo para a opção B) |
| ADR-0019 (eventos) e ADR-0020 (persistência) | ADR-0018 (envelope), ADR-0005 (serverless, sem VPC), ADR-0006 (Lambda) |
| ADR-0021 (frontends React) | ADR-0004 (hospedagem estática), ADR-0003 (paths), ADR-0025 a ADR-0029 (design system) |
| ADR-0022 (mobile) | ADR-0027 (paleta, Liquid Glass), ADR-0028 (classes de janela), ADR-0012 (Firebase) |
| ADR-0023 (convites) | ADR-0003 (`/invite/*` e `/.well-known/*` no apex), ADR-0015 |
| ADR-0024 (Bedrock, adiado) | ADR-0002 (região `us-east-1`; inferência na região primária por enquanto, PQ-053) |
| ADR-0016 (TypeScript) | ADR-0008 (CDK em TypeScript) |
| ADR-0031 (mobile multi-modular) | **Detalha** ADR-0022 (linha "Arquitetura"); renomeia o módulo de design system do Android citado no ADR-0026 para `:core:designsystem`; ADR-0028 (navegação adaptativa) |
| ADR-0032 (web e microfrontends) | **Substitui parcialmente** ADR-0021 (só a linha do `web-app`: Vite → webpack 5 + Module Federation 2; `web-admin-app` e `landing-page` seguem no ADR-0021); complementa ADR-0004 (cache e deploy dos remotes); depende de ADR-0034 |
| ADR-0033 (Fastify hexagonal) | **Complementa** ADR-0006 (um app Fastify por lado) e ADR-0016 (framework e runtime Node 26); **ajusta** ADR-0010 (logger: pino com os campos obrigatórios no lugar do Powertools Logger); ADR-0007 (`api-agente` em Fastify, isolado); ADR-0018 (contratos e erros) |
| ADR-0035 (ambiente local) e ADR-0036 (workflows e PR) | **Complementam** ADR-0009 (CI/CD com GitHub Actions e OIDC: estrutura dos workflows) e ADR-0022/ADR-0031 (testes com emulador/simulador só locais, evidência no PR); ADR-0033/ADR-0034 (serviços e workspace rodando localmente) |
| ADR-0037 (lista de espera, aprovado e ajustado) | ADR-0018/ADR-0019/ADR-0020/ADR-0033 (serviço CQRS novo pelo template), ADR-0003 e ADR-0023 (rota pública sem login no apex, como `QRY-GetInvitePreview`), ADR-0013 (modo da landing por configuração), ADR-0014 (sem e-mail em logs e telemetria); primeiro uso do Amazon SES |
| ADR-0038 (token de convite cifrado) | ADR-0023 (convites: o hash continua a única chave de busca), ADR-0020 (campo no agregado `Family`), ADR-0033 (`@mfp/service-kit/crypto`), ADR-0014 (token nunca em log ou telemetria); primeiro uso da AWS KMS com chave própria |
| ADR-0084 (MCP para membros) | **Substitui** a linha do servidor MCP no ADR-0052; **complementa** ADR-0062 (MCP dos operadores) e ADR-0003 (`/mcp` no domínio principal); primeiro uso da opção B do ADR-0017; ADR-0015 (pool das famílias), ADR-0061 (contratos administrativos) |
| ADR-0085 (E2E do MCP e do assistente) | **Complementa** ADR-0066 (entrada sem tela) e ADR-0084 (cliente e liberação de teste); **ajusta** o ADR-0053, itens 1 e 2 (o roteiro de fumaça vira suíte); responde, só para a suíte B, a pergunta 4 do ADR-0035 |
| ADR-0086 (tarefas e calendário) | ADR-0018, ADR-0019, ADR-0020 e ADR-0033 (serviço CQRS novo pelo template), ADR-0042, ADR-0078; base de ADR-0087 a ADR-0089 |
| ADR-0088 (agendas externas) | ADR-0015 (login separado da conexão), ADR-0041 (cifra com KMS), ADR-0084 (dados do Google fora do MCP de membros até TAR-P-12) |
| ADR-0089 (lembretes) | ADR-0012 (Firebase), ADR-0019 (eventos), ADR-0070 (preferências), ADR-0087 (só a próxima ocorrência é agendada) |
| ADR-0090 (estrelas e hábitos) | ADR-0086 (mesmo serviço e transação), ADR-0087 (ocorrências), ADR-0042, ADR-0089 (o fim do cronômetro é notificação local) |
| ADR-0091 (apresentação dos módulos) | **Complementa** ADR-0038 (preferência do aparelho, com local próprio no iPhone); ADR-0080 (blocos da marca), ADR-0031 e ADR-0032 (módulos), ADR-0042 (sem conexão), ADR-0066 (E2E passa pela apresentação) |
| ADR-0092 (montagem do cardápio e ingredientes no diário) | **Atualiza** ADR-0050 (porção fica em 1 na receita com ingrediente flexível); ADR-0017 (contratos), ADR-0042 (sem conexão), ADR-0006 (Lambda) |
| ADR-0093 (MCP de membros aberto) | **Substitui** a lista fechada de clientes do ADR-0084 (item 4); **complementa** o ADR-0015 (gatilho de emissão do token) |
| ADR-0094 (cópia rápida dos eventos) | **Complementa** ADR-0019 (outbox e Pipe seguem como garantia); ADR-0078 (espera pela versão), ADR-0073 (métrica sem alarme) |
| ADR-0095 (modelo pela API da Anthropic) | **Substitui**, em `dev`, o provedor do ADR-0024; **complementa** o ADR-0052 (segundo adaptador da porta do modelo) |
| ADR-0096 (refeição com vários itens) | **Atualiza** o ADR-0050 (porções) e o ADR-0092 (escolhas da montagem) |
| ADR-0034 (monorepo JS/TS) | **Complementa** ADR-0016 (Node 26.14.0, workspace) e ADR-0030 (organização de `codigo/`); base de ADR-0032 e ADR-0033 |
| Notas de implementação (iteração 06) | ADR-0023 (prévia do convite buscada no cliente por `QRY-GetInvitePreview`), ADR-0025 e ADR-0029 (gerador de tokens, fontes e ícones ainda não implementados), ADR-0026 (nomes dos módulos de design system), ADR-0031 (XcodeGen, `verifyArchitecture` em vez de Konsist, contornos do Hilt/`compileSdk`), ADR-0032 (`@mfp/web-runtime`, `./Module`, runtime MF do shell, checagem por Vitest), ADR-0033 (Ajv + JSON Schema, idempotência por usuário), ADR-0034 (`lint` = checagem de arquitetura) receberam notas datadas sem mudar a decisão principal |

## Decisões ainda sem ADR

| Tema | Onde está a discussão |
|---|---|
| Base de alimentos e código de barras (direção decidida: catálogo dos EUA primeiro — USDA FoodData Central + Open Food Facts; TACO/TBCA secundária, PQ-147) | `03-arquitetura/01-sistema/06-integracoes` |
| E-mail transacional para notificações (o push está no ADR-0089) | `03-arquitetura/01-sistema/06-integracoes` |
| Consentimento e retenção de dados sensíveis | `03-arquitetura/01-sistema/04-dados` (depende de RNF de privacidade) |
| Segundo IdP (Sign in with Apple) por exigência da App Store; backlog de e-mail e senha + vinculação de contas (PQ-059) | `03-arquitetura/01-sistema/06-integracoes`, [ADR-0015 — Evolução decidida](0015-identidade-cognito-com-google-federado.md) |
| Internacionalização (en-US e pt-BR) e unidades (armazenamento em SI, conversão na apresentação) (PQ-147) | `03-arquitetura/01-sistema/04-dados` §unidades e locale, `03-arquitetura/01-sistema/09-modulos-e-camadas` |
| Evolução para token derivado do agente (opção B) | `03-arquitetura/01-sistema/05-seguranca-e-autenticacao/assistente-com-capacidades-do-usuario.md` |

## Como adicionar

1. Pegue o próximo número livre (hoje **ADR-0097**; o ADR-0083 foi recusado, DEC-933, e não se reaproveita; o ADR-0045 segue reservado, e os números ADR-0058 e ADR-0059 estão em uso ou reservados por outras frentes ainda não mescladas).
2. Crie `NNNN-titulo-em-kebab.md` com o template e `status: proposto`.
3. Inclua a linha neste índice e, se mudar a lista de decisões, em `03-arquitetura/README.md`.
