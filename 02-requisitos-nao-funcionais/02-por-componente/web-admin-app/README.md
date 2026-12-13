---
id: RNF-ADMIN
status: proposto
deriva_de: [02-requisitos-nao-funcionais/README, 02-requisitos-nao-funcionais/01-sistema/README, 01-requisitos-funcionais/05-backoffice, ADR-0060, ADR-0061]
afeta: [web-admin-app]
atualizado: 2026-12-13
---
# web-admin-app

Backoffice React em `admin.my-family-pal.com` (`admin.dev.my-family-pal.com` em dev), distribuição CloudFront própria e User Pool/app client Cognito separados. Desde a v1 do backoffice (2026-12-13) o componente responde também pela **API de gestão** (`admin.my-family-pal.com/api/*`, ADR-0061), que o frontend, os scripts e o servidor MCP chamam; os RNF da API ficam aqui (`RNF-ADMIN-API-*`) e os do servidor MCP em [`mcp-backoffice`](../mcp-backoffice/README.md).

| ID | Requisito | Métrica | Meta (proposta) | Verificação | restringe | Status |
|---|---|---|---|---|---|---|
| RNF-ADMIN-SEG-001 | MFA obrigatório para todo operador, passkey preferida | % de operadores com passkey com verificação do usuário e TOTP cadastrados; fatores fracos | 100% com os dois métodos; passkey com verificação do usuário satisfaz o MFA; SMS e código por e-mail desligados; sem opção de desativar (ADR-0060) | Auditoria diária do pool (job) e teste de aceitação do login em `dev` | RNF-SEG-004 | proposto |
| RNF-ADMIN-SEG-002 | Acesso restrito por papel e lista explícita de operadores | Provisionamento | Contas criadas por convite interno; sem auto-cadastro; papéis de operador definidos em `01-requisitos-funcionais/05-backoffice` (Administrador da plataforma, Suporte, Curador de catálogo e Leitura; decidido em 2026-12-13, `BKO-P-18`), cada um com o mínimo necessário; sessão <= 8 h, ociosidade <= 30 min | Teste de autorização | RNF-SEG-015 | proposto |
| RNF-ADMIN-SEG-003 | Restrição de rede opcional na borda | Controle | WAF com regra de IP/ASN permitido ou VPN, configurável por ambiente (a decidir) | Teste na borda | RNF-SEG-010 | proposto |
| RNF-ADMIN-PRIV-001 | Acesso a dados de usuários mínimo e auditado | Auditoria | 100% das leituras de dados pessoais e de todas as ações registradas com motivo e canal, nos três canais; dados de saúde e de dependentes escondidos por padrão e revelados com motivo por 30 min (`RN-BKO-VISAO-005`); trilha imutável | Testes de contrato da API administrativa (campos `hidden`) e revisão da trilha | RNF-PRIV-013, RNF-OBS-007 | proposto |
| RNF-ADMIN-PRIV-002 | Google Analytics 4 e cookies com consentimento | Conformidade | GA4 só após consentimento; nenhum dado de usuário final, de saúde ou de dependentes nos eventos do backoffice; apenas uso da interface (herda RNF-OBS-009, RNF-PRIV-014) | Varredura de requisições antes/depois do consentimento | RNF-OBS-003, RNF-PRIV-008 | proposto |
| RNF-ADMIN-SEG-004 | Sem indexação e cabeçalhos estritos | Config | `noindex`, CSP estrita, `frame-ancestors none` | Scanner | RNF-SEG-011 | proposto |
| RNF-ADMIN-SEG-005 | Um login para frontend, API e MCP, com um app client por canal | Configuração | Mesmo managed login do pool do backoffice; app clients públicos com PKCE e sem segredo (`web-admin-app`, `admin-api-cli`, um por cliente MCP); access token 15 min (frontend) e 60 min (API e MCP), sessão máxima 8 h; revogação por cliente e global | Teste de IaC (snapshot do pool) e teste de aceitação do SSO em `dev` | RNF-SEG-004, RNF-SEG-015 | proposto |
| RNF-ADMIN-API-001 | Latência da API de gestão | Tempo | Consultas p95 <= 1 s; comandos síncronos p95 <= 2 s | Teste de carga em `dev`; métricas da HTTP API administrativa | RNF-DESEMP-006 | proposto |
| RNF-ADMIN-API-002 | Lotes do catálogo base | Tempo e escala | Lote de 10.000 linhas: prévia em <= 5 min e aplicação em <= 15 min; sem limite de tempo do API Gateway (processamento assíncrono, ADR-0061); relatório por linha sempre gerado | Teste de lote com o arquivo de referência de 10.000 linhas | RNF-ESCAL-003 | proposto |
| RNF-ADMIN-API-003 | Limites, idempotência e erros | Comportamento | 20 chamadas/s e 10.000/dia por operador (429 com `Retry-After`); `Idempotency-Key` em todo comando por 24 h; erros RFC 9457 com código estável | Testes de contrato | RNF-CQRS-SEG-001 | proposto |
| RNF-ADMIN-API-004 | Contrato publicado e compatível | Cobertura | 100% das operações administrativas no OpenAPI gerado dos schemas; mudança incompatível só em nova versão, com a anterior por >= 90 dias | Checagem na CI (schemas × OpenAPI × rotas) | RNF-MANUT-006 | proposto |
| RNF-ADMIN-COMPAT-001 | Navegadores desktop evergreen; mobile fora de escopo | Suporte | N e N-1 desktop | E2E | RNF-COMPAT-003 | proposto |
| RNF-ADMIN-USAB-001 | WCAG 2.2 AA, teclado e dark mode | Violações | 0 AA | axe CI | RNF-USAB-001 | proposto |
| RNF-ADMIN-DESEMP-001 | Carregamento inicial e listagens | Tempo | Carregamento <= 3 s p75 em desktop; listagens paginadas <= 1 s p95 | Lighthouse CI | RNF-DESEMP-006 | proposto |
| RNF-ADMIN-MANUT-001 | Fronteiras entre módulos internos verificadas (`users-families`, `catalog`, `assistant-monitoring` não se importam nem importam `src/app`; `domain` puro; `application` só `domain`; saída não importa UI/`di`; `src/app` só usa o `index.ts` de cada módulo) | Violações | 0 | `pnpm --filter @mfp/web-admin-app lint` (teste Vitest sobre `tooling/check-architecture.ts`) no PR ([`09-modulos-e-camadas` §4](../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#4-como-cada-plataforma-verifica-as-regras)) | RNF-MANUT-010, RNF-MANUT-013 | proposto |

## Perguntas em aberto

- IdP e fatores dos operadores: proposta no ADR-0060 (usuários do pool, passkey + TOTP, SSO entre canais), a decidir com `BKO-P-16`.
- Necessidade de restrição por IP/VPN já no MVP?
- Dashboard de custos (RNF-CUSTOS-011) saiu da v1 do backoffice (`BKO-P-19`, `BL-BKO-02`).

## Estratégia de verificação

Cada requisito indica a verificação na tabela; resultados vão para `06-qualidade/rastreabilidade`. Ficha operacional do componente em `04-componentes/web-admin-app/README.md`; arquitetura em `03-arquitetura/02-por-componente/web-admin-app/`.
