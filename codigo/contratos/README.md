---
id: CODIGO-CONTRATOS
status: rascunho
deriva_de: [03-arquitetura/01-sistema/03-cqrs-e-eventos, ADR-0018, ADR-0013]
afeta: [servicos-cqrs, api-agente, app-android, app-ios, web-app, web-admin-app, landing-page]
atualizado: 2026-12-08
---

# contratos

Schemas máquina-legíveis (JSON Schema) de commands (`CMD-`), queries (`QRY-`) e eventos (`EVT-`). Esta pasta é a **casa dos schemas**; o catálogo legível (o que cada contrato faz, quem pode chamar, ferramenta do assistente) está em `03-arquitetura/01-sistema/03-cqrs-e-eventos`. `04-componentes/servicos-cqrs/_contratos-compartilhados` só aponta para cá.

## Estrutura proposta (ADR-0018, ADR-0013)

```
contratos/
├── <servico>/              family | nutrition | health | waitlist (slug da rota /api/<servico>/v<major>/...)
│   ├── commands/           <CommandName>.v<major>.json
│   ├── queries/            <QueryName>.v<major>.json
│   └── events/             <Evento>.v<major>.json (envelope CloudEvents 1.0)
├── agent/                  queries publicadas pelo próprio api-agente (ex.: ListMyAssistantActions, proposta)
└── flags/flags.yaml        catálogo de feature flags (ADR-0013)
```

- Extensões `x-assistant.*` em cada command/query: `exposed`, `tool`, `confirmation` (`none`/`simple`/`reinforced`/`conditional`, proposta) e `description`. O catálogo de ferramentas do assistente é gerado a partir delas e deve bater com `01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas`.
- Versionamento: mudança aditiva na mesma major; quebra = nova major publicada em paralelo (`RNF-COMPAT-005`, `RNF-CQRS-MANUT-001`).
- Validação: cada schema citado na coluna "Contratos" da matriz entra na base validada dos RFs ([`06-qualidade/validacoes`](../../06-qualidade/validacoes/README.md)). Alterar o schema marca esses RFs como **⚠ revalidar**: no PR, rode `validacao.py impacto` e revalide todos os critérios deles.
- Formato de cada arquivo (JSON Schema draft 2020-12, `$id` em `https://my-family-pal.com/contracts/<servico>/<tipo>/<Nome>.v<major>.json`):
  - **command**: o schema valida o corpo do `POST`; a resposta fica em `$defs.Response` (envelope `CommandAccepted`);
  - **query**: o schema valida os parâmetros (query string); a resposta fica em `$defs.Response`;
  - **evento**: o schema valida o campo `data` do envelope CloudEvents (o envelope é o de `@mfp/contracts` e do catálogo);
  - `x-contract` (descritivo: id do catálogo, rota, quem pode chamar, eventos, RF e status) e `x-assistant` (commands e queries).
- Schemas publicados até agora (todos `proposto`, escritos à mão a partir do catálogo; nenhum código os consome ainda):

| Serviço | Arquivo | Catálogo |
|---|---|---|
| `family` | `commands/DeleteUserAccount.v1.json`, `queries/GetInvitePreview.v1.json` | [`catalogo-identidade-familia.md`](../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `waitlist` | `commands/{JoinWaitlist,ConfirmWaitlistEmail,LeaveWaitlist,StartWaitlistLaunchNotice}.v1.json`, `events/{WaitlistSignupRequested,WaitlistSignupConfirmed,WaitlistEntryRemoved,WaitlistLaunchNoticeStarted,WaitlistLaunchNoticeSent}.v1.json` | [`catalogo-lista-de-espera.md`](../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-lista-de-espera.md) (condicional à PQ-009, [ADR-0037](../../03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md)) |

- Os demais contratos de `servico-identidade-familia` ainda não têm schema; os catálogos de `servico-alimentacao` e `servico-saude` estão pendentes.

## Estado atual: pacote `@mfp/contracts` (iteração 06)

Pacote do workspace pnpm (*source-first*, `src/index.ts`) com o **núcleo comum escrito à mão**: nomes de cabeçalhos (`Headers`), `ServiceSlug` (`family` \| `nutrition` \| `health`), `ProblemDetails` (RFC 9457), `CommandAccepted` (resposta padrão de command) e o envelope `CloudEvent`. Usado pelo `@mfp/service-kit`, pelo template de serviço e pelos frontends. Pendências:

- Gerador JSON Schema → TypeScript/Kotlin/Swift (ADR-0018). Até lá, Android (`:core:contracts`) e iOS (`MFPContracts`) têm DTOs escritos à mão, e o DTO de `ListFamilyMembers` do web-app é provisório.
- *Subpath exports* (ex.: `@mfp/contracts/family`) e `ServiceSlug` aberto para novos serviços e para o `agent`.
