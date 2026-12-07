---
id: RNF-WEB
status: proposto
deriva_de: [02-requisitos-nao-funcionais/README, 02-requisitos-nao-funcionais/01-sistema/README]
afeta: [web-app]
atualizado: 2026-12-07
---
# web-app

SPA React (Vite) em `my-family-pal.com/app` (`dev.my-family-pal.com/app` em dev), estática em S3 privado atrás de CloudFront (OAC), com fallback de SPA. Não é React Native.

| ID | Requisito | Métrica | Meta (proposta) | Verificação | restringe | Status |
|---|---|---|---|---|---|---|
| RNF-WEB-DESEMP-001 | Core Web Vitals (campo, p75, 4G) | LCP, INP, CLS | LCP <= 2,5 s; INP <= 200 ms; CLS <= 0,1 | RUM + Lighthouse CI | RNF-DESEMP-006 | proposto |
| RNF-WEB-DESEMP-002 | Orçamento de bundle | JS inicial comprimido | <= 200 KB gzip na rota inicial; code splitting por rota | Verificação no CI | | proposto |
| RNF-WEB-ESCAL-001 | Hospedagem estática serverless | Arquitetura | Somente S3 + CloudFront; sem servidor de aplicação; invalidação seletiva e assets com hash e cache longo | Revisão de IaC | RNF-ESCAL-002 | proposto |
| RNF-WEB-COMPAT-001 | Roteamento sob `/app` | Comportamento | `base=/app`; deep links e refresh funcionam (fallback para `index.html` somente no comportamento `/app*`); não conflita com landing | Teste E2E | RNF-COMPAT-003 | proposto |
| RNF-WEB-SEG-001 | Cabeçalhos e sessão | Configuração | CSP estrita, HSTS, sem token de refresh em `localStorage` (preferir fluxo PKCE com armazenamento seguro, a validar em ADR) | Scanner; revisão | RNF-SEG-009/011 | proposto |
| RNF-WEB-USAB-001 | WCAG 2.2 AA, teclado, zoom 200%, dark mode, responsivo (celular a desktop) | Violações | 0 violações AA | axe CI | RNF-USAB-001 | proposto |
| RNF-WEB-OBS-001 | Erros e RUM sem PII | Cobertura | Erros de JS e Web Vitals coletados; sem dados de saúde | Revisão | RNF-OBS-003 | proposto |
| RNF-WEB-DISP-001 | Versão nova não quebra sessões abertas | Comportamento | Aviso de nova versão; assets antigos mantidos por >= 24 h | Teste de deploy | RNF-DISP-008 | proposto |

## Perguntas em aberto

- Armazenamento de tokens em SPA (memória + refresh via cookie httpOnly num BFF vs. PKCE puro)? A arquitetura propõe o *token handler* em `/api/auth/*` (`03-arquitetura/01-sistema/05-seguranca-e-autenticacao`, pergunta 2; ADR-0015), aguardando decisão.
- Função da web-app: paridade total com os apps ou subconjunto no MVP?

## Estratégia de verificação

Cada requisito indica a verificação na tabela; resultados vão para `06-qualidade/rastreabilidade`. Ficha operacional do componente em `04-componentes/web-app/README.md`; arquitetura em `03-arquitetura/02-por-componente/web-app/`.
