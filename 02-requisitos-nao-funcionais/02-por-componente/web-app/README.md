---
id: RNF-WEB
status: proposto
deriva_de: [02-requisitos-nao-funcionais/README, 02-requisitos-nao-funcionais/01-sistema/README, ADR-0032]
afeta: [web-app]
atualizado: 2026-12-07
---
# web-app

SPA React em microfrontends (webpack + Module Federation: shell + um remote por módulo de domínio) em `my-family-pal.com/app` (`dev.my-family-pal.com/app` em dev), estática em S3 privado atrás de CloudFront (OAC), com fallback de SPA. Não é React Native. Arquitetura: `03-arquitetura/02-por-componente/web-app`.

| ID | Requisito | Métrica | Meta (proposta) | Verificação | restringe | Status |
|---|---|---|---|---|---|---|
| RNF-WEB-DESEMP-001 | Core Web Vitals (campo, p75, 4G) | LCP, INP, CLS | LCP <= 2,5 s; INP <= 200 ms; CLS <= 0,1 | RUM + Lighthouse CI | RNF-DESEMP-006 | proposto |
| RNF-WEB-DESEMP-002 | Orçamento de bundle do shell | JS inicial comprimido (shell + compartilhados: React, react-dom, React Router, TanStack Query, runtime do MF, pacotes `@mfp/*`) | <= 200 KB gzip na rota inicial; code splitting por rota/remote. **Medido em 2026-12-07: ~260 KB gzip no total de `shell/dist/assets` (inclui ~34 KB de CSS injetado como JS e ~55 KB do runtime do MF)** — acima da meta; ver pergunta abaixo | Verificação no CI (script de orçamento a criar) | | proposto |
| RNF-WEB-DESEMP-003 | Orçamento por remote | Código próprio do remote comprimido (`remoteEntry.js` + chunk de `./Module` + chunks próprios da rota inicial), sem os compartilhados | <= 30 KB gzip por remote na rota de entrada do módulo. Medido: ~9,5–11 KB por remote (esqueleto) | Verificação no CI por remote | RNF-WEB-DESEMP-002 | proposto |
| RNF-WEB-DESEMP-004 | Carga de remote | Tempo de `loadRemote` (RUM `remote.load_ms`, p75) | <= 500 ms em 4G; tempo limite de 10 s antes de declarar indisponível | RUM | RNF-WEB-DESEMP-001 | proposto |
| RNF-WEB-ESCAL-001 | Hospedagem estática serverless | Arquitetura | Somente S3 + CloudFront; sem servidor de aplicação; invalidação seletiva (só `index.html`, `remoteEntry.js`, `mf-manifest.json`); assets com hash e cache longo imutável | Revisão de IaC | RNF-ESCAL-002 | proposto |
| RNF-WEB-COMPAT-001 | Roteamento sob `/app` | Comportamento | `base=/app`; deep links e refresh funcionam (fallback para `index.html` somente no comportamento `/app*`, **nunca** para `/app/remotes/*`, `/app/config.json` ou arquivos com extensão); não conflita com landing | Teste E2E | RNF-COMPAT-003 | proposto |
| RNF-WEB-COMPAT-002 | Compatibilidade shell × remotes | Comportamento | Um remote publicado de outro commit funciona com o shell atual enquanto o contrato `FeatureModule` e os compartilhados não tiverem mudança incompatível; mudança incompatível exige deploy coordenado (trem) | Teste de contrato por remote (`assertFeatureModule`) + E2E com remote de versão anterior | | proposto |
| RNF-WEB-SEG-001 | Cabeçalhos e sessão | Configuração | CSP estrita (scripts só da própria origem, inclusive remotes), HSTS, sem token de refresh em `localStorage` (preferir fluxo PKCE com armazenamento seguro, a validar em ADR). Fundação: access token só em memória (`@mfp/web-auth`); refresh token no cookie `HttpOnly` do token handler em `/api/auth/v1/*` (DEC-300, PQ-062 respondida em 2026-12-14); `style-src` ainda precisa de `'unsafe-inline'` enquanto o CSS for injetado como JS | Scanner; revisão | RNF-SEG-009/011 | proposto |
| RNF-WEB-USAB-001 | WCAG 2.2 AA, teclado, zoom 200%, dark mode, responsivo (celular a desktop) | Violações | 0 violações AA | axe CI | RNF-USAB-001 | proposto |
| RNF-WEB-OBS-001 | Erros e RUM sem PII | Cobertura | Erros de JS, falhas de carga de remote (por `moduleId`) e Web Vitals coletados; sem dados de saúde, nomes, e-mails ou tokens (atributos saneados por `@mfp/web-telemetry`) | Revisão + teste de saneamento | RNF-OBS-003 | proposto |
| RNF-WEB-DISP-001 | Versão nova não quebra sessões abertas | Comportamento | Aviso de nova versão; assets antigos do shell **e de cada remote** mantidos por >= 24 h | Teste de deploy | RNF-DISP-008 | proposto |
| RNF-WEB-MANUT-001 | Fronteiras entre módulos verificadas (remote não importa outro remote nem declara `@mfp/web-app-*`; `domain` sem fetch/DOM/storage; `application` só `domain`; shell não importa remotes estaticamente; pacotes técnicos não importam módulos; pastas, `MODULE_IDS` e portas de dev coincidem) | Violações | 0; todos os remotes cobertos | `pnpm --filter @mfp/web-app-shell lint` (teste Vitest sobre `tooling/check-architecture.ts`) no PR ([`09-modulos-e-camadas` §4](../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#4-como-cada-plataforma-verifica-as-regras)) | RNF-MANUT-010, RNF-MANUT-013 | proposto |
| RNF-WEB-PRIV-001 | Google Analytics 4 e cookies com consentimento | Conformidade | GA4 só após consentimento de cookies; sem PII, dados de saúde, de dependentes ou conteúdo de chat nos eventos; banner/preferências acessíveis (herda RNF-OBS-009, RNF-PRIV-014) | Varredura de requisições antes/depois do consentimento | RNF-OBS-003, RNF-PRIV-008 | proposto |
| RNF-WEB-DISP-002 | Falha isolada por remote | Comportamento | Remote fora do ar, lento (> 10 s) ou com contrato inválido afeta só a sua área ("indisponível" + nova tentativa); shell, navegação e demais módulos continuam funcionando | Teste do shell (`shell/tests`) + E2E com remote derrubado | RNF-DISP-008 | proposto |

## Perguntas em aberto

- Armazenamento de tokens em SPA (memória + refresh via cookie httpOnly num BFF vs. PKCE puro)? A arquitetura propõe o *token handler* em `/api/auth/*` (`03-arquitetura/01-sistema/05-seguranca-e-autenticacao`, pergunta 2; ADR-0015), aguardando decisão.
- Função da web-app: paridade total com os apps ou subconjunto no MVP?
- Orçamento do shell (`RNF-WEB-DESEMP-002`): com microfrontends, React Router 8 e o runtime do Module Federation no shell, 200 KB gzip não é atingido sem cortes (extrair CSS, revisar dependências). Manter 200 KB e cortar, ou separar a meta em "JS do shell" e "compartilhados"?

## Estratégia de verificação

Cada requisito indica a verificação na tabela; resultados vão para `06-qualidade/rastreabilidade`. Ficha operacional do componente em `04-componentes/web-app/README.md`; arquitetura em `03-arquitetura/02-por-componente/web-app/`.
