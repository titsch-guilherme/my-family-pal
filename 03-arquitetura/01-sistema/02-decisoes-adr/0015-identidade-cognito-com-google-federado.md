---
id: ADR-0015
status: proposto
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/autenticacao-google, 02-requisitos-nao-funcionais/01-sistema/seguranca, 02-requisitos-nao-funcionais/01-sistema/custos, 05-design/prototipos/1-auth-e-convite]
afeta: [servico-identidade-familia, api-agente, app-android, app-ios, web-app, web-admin-app]
atualizado: 2026-12-07
---

# ADR-0015 — Identidade com Amazon Cognito, Google federado e claims de família

## Contexto

- O login dos membros é **somente com conta Google** (iterações 1 e 3). O responsável decidiu usar **Amazon Cognito** como serviço de identidade (iteração 4).
- O assistente precisa agir com as capacidades do usuário (ADR-0017), o que exige um emissor único de tokens aceito por `/api` e `/agent`.
- Ambientes isolados por conta AWS (`prod`, `dev`, futuros `test`/`performance-test`); custo tendendo a zero sem uso.
- O backoffice precisa de perfil de acesso separado (invariante/princípio 6).
- Menores podem existir **sem conta Google**, geridos com autonomia total pelo responsável, com vínculo de conta opcional depois.

## Decisão

1. **Um Cognito User Pool de usuários finais por ambiente**, na conta do ambiente, com **Google como único IdP federado** (OIDC), login gerenciado em `auth.<domínio-do-ambiente>` e **Authorization Code + PKCE** com um app client público por plataforma (`android`, `ios`, `web-app`).
2. Access token de 15 min, refresh de 30 dias com rotação; escopos por domínio (`mfp-api/<dominio>.read|write`, `mfp-agent/chat`).
3. **Claims de família/papel** (`mfp:uid`, `mfp:memberships`, `mfp:guardian_of`) adicionadas ao access token por um gatilho **pre-token generation v2** mantido pelo `servico-identidade-familia`. Claims são dicas; a autorização final é do serviço.
4. **User Pool separado para o backoffice** por ambiente, sem cadastro aberto, MFA obrigatório, domínio e autorizador próprios.
5. **Menor sem conta = perfil gerenciado sem usuário no Cognito**; vínculo posterior por convite do tipo `link` (`CMD-AcceptInvite` liga o `userId` ao `Member` existente).

Detalhes: `03-arquitetura/01-sistema/05-seguranca-e-autenticacao/README.md`.

## Alternativas consideradas

| Opção | Prós | Contras | Motivo de não escolher |
|---|---|---|---|
| Google Sign-In direto + JWT próprio | Sem custo de IdP; seletor nativo de conta | Emissão, rotação e revogação de tokens próprias; mais código de segurança | Responsável escolheu Cognito; maior risco |
| Firebase Authentication / Identity Platform | SDKs mobile maduros, seletor nativo | Emissor fora da AWS; integração com API Gateway/IAM menos direta; dois ecossistemas de identidade | Contraria "AWS gerenciado primeiro" e a decisão do responsável |
| Auth0 / Okta | Recursos avançados (token exchange, ações) | Custo por MAU desde cedo; terceiro com dados pessoais | Custo e decisão do responsável |
| Um User Pool para todos os ambientes | Menos recursos | Quebra o isolamento por conta; usuários de dev e prod misturados | Isolamento |
| Mesmo pool para backoffice com outro app client | Menos recursos | Mesma base de usuários e políticas; erro de configuração dá acesso cruzado | Separação de perfil exigida |
| Menor com usuário "fantasma" no Cognito | Modelo uniforme | Credencial sem dono; risco e custo por MAU | Menor não autentica |

## Consequências

- (+) Um só emissor de tokens por ambiente; API Gateway valida JWT nativamente; o agente pode repassar o token do usuário.
- (+) Custo por usuário ativo; zero sem uso. Ambiente novo = novo pool por IaC.
- (−) Personalizar o access token exige plano **Essentials** do Cognito (custo por MAU a confirmar em `02-requisitos-nao-funcionais/01-sistema/custos`).
- (−) Login em aba de navegador (managed login), não seletor nativo de conta Google.
- (−) Claims podem ficar desatualizadas por até 15 min: clientes renovam o token após mudanças de família/papel; serviços verificam pertença nos próprios dados.
- (−) A App Store pode exigir uma alternativa de login (diretriz 4.8, ex.: Sign in with Apple) — se aceito, entra como segundo IdP no mesmo pool (ver `03-arquitetura/01-sistema/06-integracoes`).
- Componentes: `servico-identidade-familia` ganha o gatilho de pre-token e `CMD-RegisterUserAccount`; apps implementam PKCE e armazenamento seguro; `web-app` usa token handler (proposto); IaC cria pools, domínios, resource servers e clientes por ambiente.
