---
id: CODIGO-CONTRATOS
status: rascunho
deriva_de: [03-arquitetura/01-sistema/03-cqrs-e-eventos, ADR-0018, ADR-0013]
afeta: [servicos-cqrs, api-agente, app-android, app-ios, web-app, web-admin-app, landing-page]
atualizado: 2026-12-14
---

# contratos

Schemas máquina-legíveis (JSON Schema) de commands (`CMD-`), queries (`QRY-`) e eventos (`EVT-`). Esta pasta é a **casa dos schemas**; o catálogo legível (o que cada contrato faz, quem pode chamar, ferramenta do assistente) está em `03-arquitetura/01-sistema/03-cqrs-e-eventos`. `04-componentes/servicos-cqrs/_contratos-compartilhados` só aponta para cá.

## Estrutura proposta (ADR-0018, ADR-0013)

```
contratos/
├── <servico>/              family | nutrition | health | planner | notifications | waitlist (slug da rota /api/<servico>/v<major>/...)
│   ├── commands/           <CommandName>.v<major>.json
│   ├── queries/            <QueryName>.v<major>.json
│   └── events/             <Evento>.v<major>.json (envelope CloudEvents 1.0)
├── <servico>/admin/        contratos Admin<Nome> da API de gestão do backoffice (ADR-0061), gerados por _ferramentas/admin_contracts.py
├── backoffice/admin/       operadores, clientes conectados e trilha de auditoria do backoffice
├── backoffice/commands/    operadores de teste do E2E, só em dev (DEC-1205); não são gerados
├── agent/                  commands, queries e fluxo de eventos do próprio api-agente (conversa, cartões, histórico, ações)
└── flags/flags.yaml        catálogo de feature flags (ADR-0013)
```

- Extensões `x-assistant.*` em cada command/query: `exposed`, `tool`, `confirmation` (`none`/`simple`/`reinforced`/`conditional`, proposta) e `description`. O catálogo de ferramentas do assistente é gerado a partir delas e deve bater com `01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas`.
- Versionamento: mudança aditiva na mesma major; quebra = nova major publicada em paralelo (`RNF-COMPAT-005`, `RNF-CQRS-MANUT-001`).
- Teste de contrato: `pnpm --filter @mfp/contracts test` (Vitest com Ajv 2020, como os serviços) confere as regras que o próprio schema precisa impor e valida os dados de exemplo do módulo contra o schema completo (`tests/`). Começou pelo `agent/` (code review cr01, DEC-435).
- Validação: cada schema citado na coluna "Contratos" da matriz entra na base validada dos RFs ([`06-qualidade/validacoes`](../../06-qualidade/validacoes/README.md)). Alterar o schema marca esses RFs como **⚠ revalidar**: no PR, rode `validacao.py impacto` e revalide todos os critérios deles.
- Schemas publicados: [`family/`](family/README.md) (`servico-identidade-familia`, 42 contratos, 2026-12-08) e [`health/`](health/README.md) (`servico-saude`, 57 contratos, 2026-12-10, proposto) e [`nutrition/`](nutrition/README.md) (`servico-alimentacao`, 50 contratos, 2026-12-12, proposto) e [`agent/`](agent/README.md) (`api-agente`, 11 contratos e o fluxo de eventos, 2026-12-13, proposto) e [`planner/`](planner/README.md) (`servico-tarefas-e-calendario`, 67 contratos) com [`notifications/`](notifications/README.md) (`servico-notificacoes`, 5 contratos), 2026-12-24, propostos.
- API de gestão do backoffice (módulo 05, proposto, 2026-12-13): `family/admin/`, `nutrition/admin/`, `health/admin/`, `agent/admin/` e `backoffice/admin/`, 87 schemas. Casa legível: [`catalogo-administrativo.md`](../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md). São gerados: mude [`_ferramentas/admin_contracts.py`](_ferramentas/admin_contracts.py) e rode `python3 -I codigo/contratos/_ferramentas/admin_contracts.py generate`; `check` falha quando um schema, a tabela do catálogo, a coluna da matriz ou um espelho de contrato público está desatualizado.
- Lista de espera da landing (proposta, ADR-0037, depende de PQ-009 e PQ-232): `waitlist/` com `commands/{JoinWaitlist,ConfirmWaitlistEmail,LeaveWaitlist,StartWaitlistLaunchNotice}.v1.json` e `events/{WaitlistSignupRequested,WaitlistSignupConfirmed,WaitlistEntryRemoved,WaitlistLaunchNoticeStarted,WaitlistLaunchNoticeSent}.v1.json`; catálogo em [`catalogo-lista-de-espera.md`](../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-lista-de-espera.md).

## Estado atual: pacote `@mfp/contracts` (iteração 06)

Pacote do workspace pnpm (*source-first*, `src/index.ts`) com o **núcleo comum escrito à mão**: nomes de cabeçalhos (`Headers`), `ServiceSlug` (`family`, `nutrition`, `health`, `planner`, `notifications`, `waitlist` e `backoffice`), `ProblemDetails` (RFC 9457), `CommandAccepted` (resposta padrão de command) e o envelope `CloudEvent`. Usado pelo `@mfp/service-kit`, pelo template de serviço e pelos frontends. Pendências:

- Gerador JSON Schema → TypeScript/Kotlin/Swift (ADR-0018). Até lá, Android (`:core:contracts`) e iOS (`MFPContracts`) têm DTOs escritos à mão, e o DTO de `ListFamilyMembers` do web-app é provisório.
- *Subpath exports* (ex.: `@mfp/contracts/family`) e `ServiceSlug` aberto para novos serviços e para o `agent`.
