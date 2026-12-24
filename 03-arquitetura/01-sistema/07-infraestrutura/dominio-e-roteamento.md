---
id: ARQ-INFRA-DOMINIO
status: aprovado
deriva_de: [98-prompt/2026-12-07-001-initial-review.md (itens 1, 3 e 4), 02-requisitos-nao-funcionais/01-sistema/seguranca, 02-requisitos-nao-funcionais/01-sistema/desempenho, 01-requisitos-funcionais/01-identidade-e-familia]
afeta: [landing-page, web-app, web-admin-app, app-android, app-ios, api-agente, servicos-cqrs, codigo/infra]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# Domínio e roteamento

Mapa de hosts e paths do domínio oficial **`my-family-pal.com`** por ambiente, e como a borda (CloudFront, WAF, certificados, DNS) é montada. Decisão em [ADR-0003](../02-decisoes-adr/0003-dominio-e-roteamento-por-path.md). Entrega dos estáticos em [`frontends-s3-cloudfront.md`](frontends-s3-cloudfront.md).

## 1. Regra de formação dos hosts (ambiente = parâmetro)

```
domínio do ambiente  D = my-family-pal.com              se env = prod
                     D = <env>.my-family-pal.com        caso contrário (dev, test, performance-test)
```

| Host | Serve | Ambientes |
|---|---|---|
| `D` | Landing (`/`), web-app (`/app/`), API (`/api/`), assistente (`/agent/`), convites (`/invite/`), `/.well-known/` | todos |
| `www.D` | Redireciona 301 para `https://D` (canônico sem `www`) | só `prod` |
| `admin.D` | `web-admin-app` e a API administrativa (`/api/`) | todos |
| `auth.D` | Login gerenciado do Cognito (User Pool dos usuários finais) | todos |
| `auth.admin.D` | Login gerenciado do Cognito do backoffice (pool separado, ADR-0015) | todos |

Nenhum host novo é criado por ambiente: adicionar `test` gera automaticamente `test.my-family-pal.com`, `admin.test.my-family-pal.com`, `auth.test.my-family-pal.com`.

## 2. Mapa completo por ambiente

| URL | prod | dev |
|---|---|---|
| Landing | `https://my-family-pal.com/` | `https://dev.my-family-pal.com/` |
| `www` | `https://www.my-family-pal.com/*` → 301 `https://my-family-pal.com/*` | (não existe) |
| Web-app | `https://my-family-pal.com/app/` | `https://dev.my-family-pal.com/app/` |
| API CQRS | `https://my-family-pal.com/api/...` | `https://dev.my-family-pal.com/api/...` |
| Assistente | `https://my-family-pal.com/agent/...` | `https://dev.my-family-pal.com/agent/...` |
| MCP para membros (ADR-0084) | `https://my-family-pal.com/mcp` | `https://dev.my-family-pal.com/mcp` |
| Convite | `https://my-family-pal.com/invite/{token}` | `https://dev.my-family-pal.com/invite/{token}` |
| App Links / Universal Links | `https://my-family-pal.com/.well-known/assetlinks.json` e `/.well-known/apple-app-site-association` | idem em `dev.` (apontando para as variantes dev dos apps) |
| Backoffice | `https://admin.my-family-pal.com/` | `https://admin.dev.my-family-pal.com/` |
| API do backoffice | `https://admin.my-family-pal.com/api/...` | `https://admin.dev.my-family-pal.com/api/...` |
| Login (usuários) | `https://auth.my-family-pal.com` | `https://auth.dev.my-family-pal.com` |
| Login (backoffice) | `https://auth.admin.my-family-pal.com` | `https://auth.admin.dev.my-family-pal.com` |

Vantagem do roteamento por path no mesmo host: landing, web-app, API e assistente compartilham a origem, então **não há CORS** para o web-app, cookies podem ser `SameSite=Strict` no host e a superfície de DNS/certificados é mínima. O backoffice fica em host próprio para isolar cookies, CSP, WAF e o pool de identidade.

## 3. Distribuição principal (`D`): comportamentos por path

Uma distribuição CloudFront por ambiente. Os comportamentos foram reduzidos a **quatro** para caber no plano flat-rate Free (limite de 5 comportamentos; ver [`escalabilidade-e-custos.md`](escalabilidade-e-custos.md#3-edge-cloudfront-flat-rate)).

| Ordem | Path pattern | Origem | Política de cache | Origin request policy | Função de borda | Observações |
|---|---|---|---|---|---|---|
| 1 | `/api/*` | API Gateway HTTP API (regional, endpoint `execute-api`) | `CachingDisabled` | `AllViewerExceptHostHeader` | - | Rotas declaradas no API Gateway já com o prefixo `/api`. Autorizador JWT do Cognito em todas as rotas, exceto as públicas: `GET /api/health`, `GET /api/family/v1/queries/GetInvitePreview` (a tela de aceite mostra o nome da família antes do login; limite de taxa no WAF) e o token handler `/api/auth/*` (autentica por cookie `HttpOnly`, se adotado — ver ADR-0015). Timeout de integração do HTTP API: 30 s (operações longas viram assíncronas) |
| 2 | `/agent/*` | `api-agente` (AgentCore Runtime ou plano B Lambda com streaming; ver [`analise-compute-microsservicos.md`](analise-compute-microsservicos.md)) | `CachingDisabled` | `AllViewerExceptHostHeader` (inclui `Authorization`) | CloudFront Function de reescrita de path quando a origem exigir (ex.: `/agent/...` → `/runtimes/<arn>/invocations` no AgentCore) | Respostas em streaming: o agente envia o primeiro byte e *heartbeats* abaixo do *origin response timeout* (padrão 30 s, ajustável). Integração a validar na PoC do ADR-0007 |
| 3 | `/app/*` | S3 `web-app` (OAC) | `CachingOptimized` para assets; `index.html` e `config.json` com `Cache-Control: no-cache` | - | CloudFront Function **SPA fallback** (rota sem extensão → `/app/index.html`) | Fallback restrito a este comportamento; nunca usar *custom error response* da distribuição (mascararia 403/404 da API) |
| default | `*` | S3 `landing` (OAC) | `CachingOptimized` | - | CloudFront Function de viewer request: (a) `www.` → 301 para o apex; (b) `/app` → 301 `/app/`; (c) `/invite/*` → `/invite/index.html`; (d) diretórios → `index.html` (páginas pré-renderizadas) | Também serve `/.well-known/*` (arquivos com `Content-Type: application/json` gravado no upload, sem redirecionamento) |

**Por que `/api` e `/agent` usam tipos diferentes de API Gateway.** `/api/*` aponta para um **API Gateway HTTP API** ([ADR-0006](../02-decisoes-adr/0006-compute-servicos-cqrs-lambda.md)): requisição/resposta curtas (timeout de integração de 30 s), autorizador JWT nativo e menor custo por milhão de chamadas. `/agent/*` aponta para o **AgentCore Runtime** (alvo do [ADR-0007](../02-decisoes-adr/0007-compute-api-agente.md)); no **plano B** do mesmo ADR, a origem passa a ser uma Lambda atrás de **API Gateway REST API** com *response streaming* (modo `STREAM`, até 15 min por requisição), porque o HTTP API não faz streaming de resposta e a Lambda Function URL com OAC exige `x-amz-content-sha256` do cliente em `POST` (seção 6). Assim cada path usa o tipo de API que atende o seu padrão de tráfego, sem mudar o mapa de URLs.

**Situação em `dev` (2026-12-23): plano B, sem passar pela borda.** O critério de borda do ADR-0007 (CloudFront com WAF e reescrita de caminho na frente do AgentCore) não pode ser medido enquanto a conta não tem CloudFront, e o AgentCore expõe um só caminho `POST`, enquanto o contrato do assistente tem um por operação. Por isso o ADR manda seguir com o plano B e reavaliar o AgentCore em 6 meses. O web-app chama a API na origem dela, porque o streaming pelo proxy do Amplify não está comprovado: o estágio se chama `agent`, então os caminhos já são os públicos (`/agent/v1/...`), e com o CloudFront basta o `agentBaseUrl` voltar a `''`. Até lá, a API não tem WAF: valem o autorizador com escopo, o limite do estágio e a cota por pessoa.

Prefixos reservados no domínio principal: `/app`, `/api`, `/agent`, `/mcp` (ADR-0084), `/invite`, `/.well-known`. A landing não pode criar páginas com esses prefixos.

### Convites (`/invite/{token}`)

- Com o app instalado, o sistema operacional abre o app pelo App Link (Android) ou Universal Link (iOS), validados pelos arquivos em `/.well-known/`. A AASA declara os paths `/invite/*`; o `assetlinks.json` lista o *package name* e as impressões SHA-256 do certificado de assinatura de cada variante (dev/prod).
- Sem o app, a página `/invite/index.html` da landing (pré-renderizada, sem chamar a API) mostra as opções "baixar o app" e "continuar na web" (`/app/invite/{token}`). Quem valida e consome o token é o web-app/app depois do login (regras em [`01-identidade-e-familia`](../../../01-requisitos-funcionais/01-identidade-e-familia/README.md) e [`05-seguranca-e-autenticacao`](../05-seguranca-e-autenticacao/README.md)).
- Cuidado: o token aparece em logs de acesso do CloudFront e do WAF. Mitigação: token de uso único e expiração curta (proposta de 7 dias em `RNF-SEG-014` e `RN-IDF-CONVITE-*`, pergunta `IDF-P-01`), logs de acesso com retenção curta e acesso restrito.
- O WAF não pode bloquear os robôs da Apple e do Google que buscam AASA/`assetlinks.json` (regra de bot com exceção para `/.well-known/*`).

## 4. Distribuição do backoffice (`admin.D`)

| Ordem | Path pattern | Origem | Cache | Função | Observações |
|---|---|---|---|---|---|
| 1 | `/api/*` | API Gateway HTTP API **administrativa** (separada da pública) | `CachingDisabled` | - | Autorizador JWT ligado ao pool/app client do backoffice; rotas administrativas dos serviços |
| default | `*` | S3 `web-admin-app` (OAC) | `CachingOptimized`; `index.html` sem cache | SPA fallback para todo o host | `X-Robots-Tag: noindex` |

- Web ACL própria, mais restritiva (limites de taxa menores; opção de allowlist de IP ou restrição geográfica, a decidir).
- Separar a API administrativa evita que um token de usuário final alcance rotas de backoffice por erro de configuração e permite regras de WAF e throttling próprias.

## 5. Identidade: domínios `auth.`

- O Cognito *managed login* com domínio próprio usa uma distribuição CloudFront gerenciada pelo próprio Cognito; o certificado ACM precisa estar em **`us-east-1`** na conta do ambiente.
- O domínio pai precisa ter um registro A resolvível antes de criar o domínio personalizado (`auth.D` exige `D`; `auth.admin.D` exige `admin.D`). Por isso a ordem de deploy é: distribuições e registros DNS primeiro, domínio do Cognito depois ([`07-devops/infra-como-codigo`](../../../07-devops/infra-como-codigo/README.md#5-ordem-de-deploy-e-dependências)).
- Google como IdP federado, clientes com Authorization Code + PKCE, URLs de callback por ambiente: definidos pelo agente arquitetura em [`05-seguranca-e-autenticacao`](../05-seguranca-e-autenticacao/README.md). Aqui só garantimos os hosts.

## 6. Proteção das origens

| Origem | Proteção | Risco residual |
|---|---|---|
| Buckets S3 | Privados, Block Public Access, OAC com `aws:SourceArn` da distribuição | Nenhum relevante |
| API Gateway HTTP API | Autorizador JWT em todas as rotas (exceto as públicas listadas na seção de comportamentos), throttling por estágio e por rota | O endpoint `execute-api` é público: chamadas diretas pulam o WAF, mas continuam exigindo token válido. Se houver abuso, migrar para REST API com resource policy/WAF regional (custo fixo) |
| AgentCore Runtime | Autorizador JWT de entrada (Cognito), `allowedClients` restrito aos app clients do produto (`android`, `ios`, `web-app`, ADR-0015) | Mesmo caso: chamada direta pula o WAF; cotas por usuário no agente mitigam custo de LLM |
| Lambda Function URL (se usada) | `AuthType AWS_IAM` + OAC | Para `POST`/`PUT`, a OAC com Function URL exige que o cliente envie `x-amz-content-sha256` com o hash do corpo; por isso o plano B do agente prefere API Gateway REST com streaming |

## 7. Certificados (ACM)

Todos os certificados públicos do ACM são gratuitos e renovados automaticamente. Validação por DNS.

| Conta | Região | Certificado (SANs) | Uso |
|---|---|---|---|
| `mfp-prod` | us-east-1 | `my-family-pal.com`, `www.my-family-pal.com` | Distribuição principal |
| `mfp-prod` | us-east-1 | `admin.my-family-pal.com` | Distribuição do backoffice |
| `mfp-prod` | us-east-1 | `auth.my-family-pal.com`, `auth.admin.my-family-pal.com` | Domínios do Cognito |
| `mfp-dev` | us-east-1 | `dev.my-family-pal.com` | Distribuição principal dev |
| `mfp-dev` | us-east-1 | `admin.dev.my-family-pal.com` | Backoffice dev |
| `mfp-dev` | us-east-1 | `auth.dev.my-family-pal.com`, `auth.admin.dev.my-family-pal.com` | Cognito dev |

Sem certificados curinga: SANs explícitos limitam o alcance de um certificado vazado ou mal usado. Certificados regionais não são necessários (as origens usam os domínios padrão da AWS).

## 8. DNS (Route 53)

```mermaid
flowchart TB
  REG["Registrador de my-family-pal.com<br/>(NS → Route 53)"] --> Z0
  subgraph shared["mfp-shared"]
    Z0["Zona my-family-pal.com"]
  end
  subgraph dev["mfp-dev"]
    Z1["Zona dev.my-family-pal.com"]
  end
  subgraph prod["mfp-prod"]
    CFP["CloudFront prod / admin<br/>Cognito auth"]
  end
  Z0 -- "NS dev" --> Z1
  Z0 -- "ALIAS @, www, admin, auth, auth.admin" --> CFP
```

| Zona (conta) | Registros |
|---|---|
| `my-family-pal.com` (`mfp-shared`) | `A/AAAA ALIAS` de `@`, `www`, `admin` → distribuições de prod; `ALIAS` de `auth` e `auth.admin` → distribuições do Cognito; `NS dev` → zona da `mfp-dev`; `CAA` (`0 issue "amazon.com"` e equivalentes da Amazon Trust Services); CNAMEs de validação do ACM de prod; registros de e-mail (MX/SPF/DKIM/DMARC) se houver e-mail transacional (convites **não** usam e-mail: são compartilhados pelo share nativo do OS; ver [`06-integracoes`](../06-integracoes/README.md)); TXT de verificação (Google Search Console, se usado) |
| `dev.my-family-pal.com` (`mfp-dev`) | `ALIAS` de `@`, `admin`, `auth`, `auth.admin`; validação ACM de dev; `CAA` |

- O IaC de prod escreve na zona apex assumindo uma role na `mfp-shared` (`mfp-dns-prod-writer`) cuja política só permite alterar os nomes listados acima (condição `route53:ChangeResourceRecordSetsNormalizedRecordNames`).
- Novo ambiente = nova zona `<env>.my-family-pal.com` na conta do ambiente + um registro `NS` na zona apex.
- ALIAS para CloudFront não é cobrado por consulta; preferir ALIAS a CNAME.
- DNSSEC: desejável, mas adiciona chave KMS assimétrica (US$ 1/mês por zona) e procedimento de rotação; proposta: ligar após o lançamento (pergunta em aberto).

## 9. WAF

Uma web ACL por distribuição (escopo CloudFront, criada em `us-east-1` na conta do ambiente). No plano flat-rate, a web ACL, as regras gerenciadas pela AWS e as requisições do WAF estão incluídas; *rule groups* próprios não são suportados no plano (usar regras individuais).

| Regra | Principal | Backoffice |
|---|---|---|
| AWS Managed Rules: Core Rule Set, Known Bad Inputs, Amazon IP Reputation | sim | sim |
| Anonymous IP List | contar (não bloquear) | bloquear |
| Rate limit por IP em `/api/*` | ex.: 1.000 req / 5 min | ex.: 300 req / 5 min |
| Rate limit por IP em `/agent/*` (protege custo de LLM) | ex.: 100 req / 5 min | - |
| Bot control (comum) | sim, com exceção para `/.well-known/*` | sim |
| Geo/IP allowlist | não em `prod`; em `dev`, IP set opcional (PQ-073, ADR-0015) | a decidir (PQ-064) |

Os números são pontos de partida, ajustados com dados reais. Limite por IP não substitui cota por usuário no assistente (definida no RNF/arquitetura do `api-agente`).

## 10. Cabeçalhos de segurança

Response headers policy por comportamento: `Strict-Transport-Security` (2 anos, `includeSubDomains`; `preload` só após decisão), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Content-Security-Policy` por app (definida com cada frontend; origens liberadas para o GA4 em [`frontends-s3-cloudfront.md` §6](frontends-s3-cloudfront.md#6-segurança-e-qualidade-de-entrega)), `frame-ancestors 'none'`. Em ambientes não produtivos, `X-Robots-Tag: noindex` em todas as respostas e `robots.txt` com `Disallow: /`.

## Perguntas em aberto

1. ~~`auth.admin.D` para o pool do backoffice ou um pool único com app clients separados?~~ Respondida pelo ADR-0015: pool separado para o backoffice.
2. Backoffice com allowlist de IP/geografia?
3. ~~`dev` aberto à internet ou restrito (WAF/convite)?~~ **Respondida (PQ-073, 2026-12-07):** por enquanto só contas Google convidadas, com possibilidade de WAF/allowlist de IP. Mecanismo (gatilho Pre sign-up + allowlist de e-mails, IP set opcional no WAF de `dev`) no [ADR-0015, evolução](../02-decisoes-adr/0015-identidade-cognito-com-google-federado.md#dev-só-com-contas-google-convidadas-proposto).
4. HSTS `preload` e DNSSEC: quando ligar?
5. Formato canônico das rotas `/api/<servico>/commands|queries/...`: definido em [`03-cqrs-e-eventos`](../03-cqrs-e-eventos/README.md).
6. Os apps nativos chamam `D/api` e `D/agent` diretamente (proposto) — confirmar que não há necessidade de um host `api.` separado (ex.: para pinning de certificado).
