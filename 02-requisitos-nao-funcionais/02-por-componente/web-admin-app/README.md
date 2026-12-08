---
id: RNF-ADMIN
status: proposto
deriva_de: [02-requisitos-nao-funcionais/README, 02-requisitos-nao-funcionais/01-sistema/README]
afeta: [web-admin-app]
atualizado: 2026-12-07
---
# web-admin-app

Backoffice React em `admin.my-family-pal.com` (`admin.dev.my-family-pal.com` em dev), distribuição CloudFront própria e User Pool/app client Cognito separados.

| ID | Requisito | Métrica | Meta (proposta) | Verificação | restringe | Status |
|---|---|---|---|---|---|---|
| RNF-ADMIN-SEG-001 | MFA obrigatório para todo administrador | % de admins com MFA | 100%; preferir passkey/FIDO2; sem opção de desativar | Auditoria Cognito | RNF-SEG-004 | proposto |
| RNF-ADMIN-SEG-002 | Acesso restrito por papel e lista explícita de operadores | Provisionamento | Contas criadas por convite interno; sem auto-cadastro; papéis de operador definidos em `01-requisitos-funcionais/05-backoffice` (Curador de catálogo, Suporte, Auditor do assistente, Administrador da plataforma; sugestão `BKO-P-01`), cada um com o mínimo necessário; sessão <= 8 h, ociosidade <= 30 min | Teste de autorização | RNF-SEG-015 | proposto |
| RNF-ADMIN-SEG-003 | Restrição de rede opcional na borda | Controle | WAF com regra de IP/ASN permitido ou VPN, configurável por ambiente (a decidir) | Teste na borda | RNF-SEG-010 | proposto |
| RNF-ADMIN-PRIV-001 | Acesso a dados de usuários mínimo e auditado | Auditoria | 100% das visualizações de dados pessoais registradas com motivo; dados de saúde ocultos por padrão; ações de alteração com trilha imutável | Revisão de auditoria | RNF-PRIV-013, RNF-OBS-007 | proposto |
| RNF-ADMIN-PRIV-002 | Google Analytics 4 e cookies com consentimento | Conformidade | GA4 só após consentimento; nenhum dado de usuário final, de saúde ou de dependentes nos eventos do backoffice; apenas uso da interface (herda RNF-OBS-009, RNF-PRIV-014) | Varredura de requisições antes/depois do consentimento | RNF-OBS-003, RNF-PRIV-008 | proposto |
| RNF-ADMIN-SEG-004 | Sem indexação e cabeçalhos estritos | Config | `noindex`, CSP estrita, `frame-ancestors none` | Scanner | RNF-SEG-011 | proposto |
| RNF-ADMIN-COMPAT-001 | Navegadores desktop evergreen; mobile fora de escopo | Suporte | N e N-1 desktop | E2E | RNF-COMPAT-003 | proposto |
| RNF-ADMIN-USAB-001 | WCAG 2.2 AA, teclado e dark mode | Violações | 0 AA | axe CI | RNF-USAB-001 | proposto |
| RNF-ADMIN-DESEMP-001 | Carregamento inicial e listagens | Tempo | Carregamento <= 3 s p75 em desktop; listagens paginadas <= 1 s p95 | Lighthouse CI | RNF-DESEMP-006 | proposto |
| RNF-ADMIN-MANUT-001 | Fronteiras entre módulos internos verificadas (`users-families`, `catalog`, `assistant-monitoring` não se importam nem importam `src/app`; `domain` puro; `application` só `domain`; saída não importa UI/`di`; `src/app` só usa o `index.ts` de cada módulo) | Violações | 0 | `pnpm --filter @mfp/web-admin-app lint` (teste Vitest sobre `tooling/check-architecture.ts`) no PR ([`09-modulos-e-camadas` §4](../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#4-como-cada-plataforma-verifica-as-regras)) | RNF-MANUT-010, RNF-MANUT-013 | proposto |

## Perguntas em aberto

- Quem são os operadores iniciais e qual IdP (Google corporativo via Cognito, ou usuário/senha + MFA)? A arquitetura propõe User Pool separado com MFA obrigatório (ADR-0015, `03-arquitetura/01-sistema/05-seguranca-e-autenticacao`, seção 3); `BKO-P-01`.
- Necessidade de restrição por IP/VPN já no MVP?
- O backoffice abriga o dashboard de custos (RNF-CUSTOS-011) ou fica num app de infra separado?

## Estratégia de verificação

Cada requisito indica a verificação na tabela; resultados vão para `06-qualidade/rastreabilidade`. Ficha operacional do componente em `04-componentes/web-admin-app/README.md`; arquitetura em `03-arquitetura/02-por-componente/web-admin-app/`.
