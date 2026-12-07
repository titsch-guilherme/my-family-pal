# Brief compartilhado — Iteração 4 (2026-12-07)

Documento de coordenação entre sub-agentes. Leia inteiro antes de escrever. Ele é temporário (pasta `99-temp/` é ignorada pelo git).

## 0. Contexto

Repositório de documentação do **My Family Pal** (`/Users/gcastro/projects/myfamilypal`). Leia `AGENTS.md` (regras, front matter, IDs, hierarquia) antes de escrever. Toda documentação em **português do Brasil**; identificadores e nomes de código em inglês. Use o front matter padrão (`id`, `status`, `deriva_de`, `afeta`, `atualizado: 2026-12-07`). Decisões novas entram com `status: proposto` (o responsável aprova depois). Não invente requisitos de negócio: quando faltar informação, registre como pergunta em aberto no próprio documento (seção "Perguntas em aberto").

O pedido original do responsável está em `98-prompt/2026-12-07-001-initial-review.md` (itens 0 a 13 + inputs das iterações 1, 2 e 3). Leia-o.

## 1. Decisões já tomadas pelo responsável nesta iteração (não questione)

1. **Domínio oficial:** `my-family-pal.com`. Use-o como referência em todos os documentos.
2. **Mapa de domínio (produção):**
   - `my-family-pal.com` e `www.my-family-pal.com` → **landing page comercial** (React). Proposta: `www` redireciona 301 para o apex (canônico).
   - `my-family-pal.com/app` → **web-app** (React JS "normal", SPA; NÃO é React Native — a menção a "react native" no pedido foi erro).
   - `my-family-pal.com/api` → porta de entrada de todos os requests à API do sistema (microsserviços CQRS).
   - `my-family-pal.com/agent` → porta de entrada do assistente (`api-agente`).
   - `admin.my-family-pal.com` → **web-admin-app** (backoffice React), subdomínio próprio.
3. **Ambientes:** `prod` (`my-family-pal.com`) e `dev` (`dev.my-family-pal.com`, com os mesmos paths `/app`, `/api`, `/agent` e `admin.dev.my-family-pal.com`). A estrutura deve permitir adicionar `test.` e `performance-test.` sem retrabalho (ambiente = parâmetro).
4. **AWS**: contas separadas por ambiente (AWS Organizations), isolamento de rede, serviços gerenciados, escalabilidade horizontal e **custo tendendo a zero sem uso** (serverless/on-demand).
5. **Amazon Cognito** é o serviço de identidade. O login continua sendo **conta Google** (Google como IdP federado no Cognito). O assistente executa ações **com as capacidades do usuário que está no chat** (nunca mais que isso).
6. **Observabilidade/feature toggles:** menor custo com baixo volume, nativo AWS primeiro, Firebase para mobile, frontends serverless em S3 (+ CloudFront).
7. **Mobile:** Android `minSdk 30` (Android 11); iOS mínimo **26**. Kotlin (Jetpack Compose) e Swift (SwiftUI) nativos — invariante mantida.
8. **Design:** suporte a **dark mode**, **foldables** e **tablets** (Android e iPad) no design system.
9. **Código fora de `04-componentes`:** todo código e testes vão para a pasta raiz `codigo/` (monorepo): `codigo/apps/<app>`, `codigo/servicos/<servico>`, `codigo/contratos/` (schemas de commands/queries/eventos), `codigo/infra/` (IaC). `04-componentes` fica só com documentação.
10. **Novo componente:** `landing-page` (React).

## 2. Nova estrutura de pastas (já criada — escreva dentro dela)

```
00-visao/
01-requisitos-funcionais/
02-requisitos-nao-funcionais/
  _template-atributo/
  01-sistema/                 RNF compartilhados (compatibilidade, custos, desempenho, disponibilidade-e-resiliencia,
                              escalabilidade, internacionalizacao, manutenibilidade, observabilidade,
                              privacidade-e-conformidade, seguranca, usabilidade-e-acessibilidade)
  02-por-componente/<componente>/   RNF específicos (app-android, app-ios, web-app, web-admin-app, landing-page,
                              api-agente [contém seguranca-do-agente/], servicos-cqrs)
03-arquitetura/
  01-sistema/                 arquitetura compartilhada
    01-contexto-e-visao-geral/  (C4 nível 1 e 2; diagrama draw.io em diagramas/)
    02-decisoes-adr/            ADRs de todo o sistema (numeração única)
    03-cqrs-e-eventos/
    04-dados/
    05-seguranca-e-autenticacao/
    06-integracoes/
    07-infraestrutura/          AWS multi-conta, rede, domínio e roteamento, ambientes, custos
    08-observabilidade-e-feature-toggles/
  02-por-componente/<componente>/   arquitetura interna de cada componente (mesma lista acima)
04-componentes/<componente>/  só docs: README (ficha), docs/decisoes, docs/runbook (+ api-agente/docs/agente, docs/seguranca)
05-design/  06-qualidade/  07-devops/  08-governanca/
09-memoria-multi-sessao/      logs de cada iteração + resumo + regras de aging
codigo/                       código (apps/, servicos/, contratos/, infra/, _template-componente/)
98-prompt/                    prompts brutos de cada iteração
```

Regra de fronteira entre `03/02-por-componente/<c>` e `04-componentes/<c>`: **03** descreve a arquitetura do componente (stack, camadas, módulos, integrações, decisões estruturais); **04** é a ficha operacional (responsabilidade resumida, URL por ambiente, links para RF/RNF/arquitetura/código, runbook, decisões locais de implementação). Linke, não copie.

## 3. Linha de base técnica proposta (use para manter consistência; detalhe e justifique no seu escopo)

- **Organização AWS** (proposta): contas `mfp-management` (só Organizations/billing/SSO), `mfp-security` (log archive + auditoria: CloudTrail organizacional, GuardDuty, Security Hub, Config), `mfp-shared` (zona Route 53 apex `my-family-pal.com`, artefatos de build, eventual CI), `mfp-dev`, `mfp-prod`. OUs: `Security`, `Infrastructure`, `Workloads/NonProd`, `Workloads/Prod`. Novos ambientes = nova conta em `Workloads/*`. Acesso humano via IAM Identity Center; CI via OIDC (GitHub Actions) com roles por conta. Zona `dev.my-family-pal.com` delegada para a conta dev. Região primária a decidir (sugestão `sa-east-1` para dados no Brasil/LGPD vs `us-east-1` por custo/serviços — registrar como pergunta; CloudFront/ACM do edge exige certificado em `us-east-1`).
- **Edge:** uma distribuição **CloudFront** por ambiente com comportamentos por path: default → S3 (landing), `/app*` → S3 (web-app, SPA fallback), `/api/*` → API Gateway (HTTP API), `/agent/*` → endpoint do assistente (com streaming). Distribuição separada para `admin.`. AWS WAF nas distribuições. S3 privado com OAC. Links de convite e `/.well-known/` (App Links / Universal Links) servidos no apex: proposta `my-family-pal.com/invite/{token}`.
- **Identidade:** um **Cognito User Pool por ambiente**, Google como IdP federado, domínio próprio `auth.my-family-pal.com` / `auth.dev.my-family-pal.com`, OAuth 2.0 Authorization Code + PKCE nos clientes. Claims de família/papel via Lambda de pre-token generation. Pool/app client separado para o backoffice (`admin`). Menor sem conta Google = perfil gerenciado sem usuário no Cognito (sem login), vinculável depois.
- **Assistente (capacidades do usuário):** o `api-agente` valida o token do usuário e chama as APIs CQRS **em nome do usuário** (repasse do token do usuário ou token derivado com escopo reduzido; nunca credencial de serviço com privilégio amplo). As ferramentas expostas ao LLM são filtradas pelas permissões do usuário; a autorização final é sempre feita pelo serviço de destino. Ações destrutivas/sensíveis pedem confirmação.
- **Compute (a ser validado pela análise comparativa do item 5):** candidato principal AWS Lambda (arm64) atrás de API Gateway HTTP API; alternativas: ECS Fargate, App Runner, EKS, Lambda + Fargate híbrido; para o agente, Lambda com response streaming vs Bedrock AgentCore vs Fargate.
- **Eventos:** Amazon EventBridge (barramento por ambiente) + SQS para filas/retentativas. **Dados:** DynamoDB on-demand como padrão (tabela por serviço; leitura com projeções), Aurora Serverless v2 como alternativa quando relacional. S3 para arquivos. **LLM:** Amazon Bedrock como provedor proposto (pergunta em aberto).
- **Frontends web:** React + Vite; estáticos em S3 + CloudFront. Landing com pré-renderização (SEO).
- **IaC:** ferramenta a decidir por ADR (candidatos: AWS CDK em TypeScript, Terraform/OpenTofu, SST). Código em `codigo/infra/`.

## 4. Numeração de ADRs (faixas reservadas por escopo — não use números fora da sua faixa)

| Faixa | Dono |
|---|---|
| ADR-0001 a ADR-0009 | Infraestrutura, AWS, domínio, ambientes, IaC, compute (agente "infra") |
| ADR-0010 a ADR-0014 | Observabilidade, logging, tracing, feature toggles (agente "observabilidade") |
| ADR-0015 a ADR-0024 | Arquitetura de sistema e componentes: identidade/Cognito, assistente, eventos, dados, frontends, mobile, landing (agente "arquitetura") |
| ADR-0025 a ADR-0029 | Design system / plataformas visuais (agente "design") |
| ADR-0030 | Organização do repositório: código em `codigo/` (coordenador) |

Nome do arquivo: `03-arquitetura/01-sistema/02-decisoes-adr/NNNN-titulo-em-kebab.md`, formato do template em `03-arquitetura/README.md`.

## 5. Dono de cada área (não edite arquivos fora do seu escopo; se precisar, cite-os como link)

| Escopo | Arquivos que o agente pode escrever |
|---|---|
| visao | `00-visao/**`; `01-requisitos-funcionais/README.md` (só a lista de módulos atuais e futuros) |
| rf-identidade | `01-requisitos-funcionais/01-identidade-e-familia/**`, `01-requisitos-funcionais/04-assistente-ia/**`, `01-requisitos-funcionais/_template-modulo/**` |
| infra | `03-arquitetura/01-sistema/07-infraestrutura/**`, ADR-0001..0009, `07-devops/**`, `codigo/infra/README.md` |
| observabilidade | `03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/**`, ADR-0010..0014 |
| arquitetura | `03-arquitetura/README.md`, `03-arquitetura/01-sistema/{01,03,04,05,06}-*/**`, `03-arquitetura/01-sistema/02-decisoes-adr/README.md`, ADR-0015..0024, `03-arquitetura/02-por-componente/**` |
| design | `05-design/design-system/**`, `05-design/README.md`, `05-design/marca/**`, `05-design/fluxos-e-wireframes/**`, `05-design/conversa-com-assistente/**`, ADR-0025..0029 |
| rnf | `02-requisitos-nao-funcionais/**` |
| componentes | `04-componentes/**`, `codigo/**` (exceto `codigo/infra/README.md`) |
| coordenador | `AGENTS.md`, `README.md`, `09-memoria-multi-sessao/**`, `06-qualidade/**`, `08-governanca/**`, ADR-0030 |

## 6. Regras de escrita

- Documentos substantivos, mas sem enchimento. Tabelas quando comparar. Cada pasta tem `README.md`.
- Ao citar outro documento, use caminho relativo a partir da raiz do repositório entre crases, ou link markdown relativo.
- Status: novos documentos `rascunho` ou `proposto`. Não marque nada `aprovado`.
- Termine cada documento principal com "Perguntas em aberto" quando houver.
- **Ao final, responda ao coordenador** com: (a) lista de arquivos criados/alterados, (b) decisões propostas, (c) perguntas em aberto para o responsável, (d) inconsistências que notou fora do seu escopo (sem corrigi-las).
