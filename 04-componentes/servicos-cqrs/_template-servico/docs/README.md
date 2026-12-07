---
id: COMP-SERVICOS-CQRS-TEMPLATE-SERVICO-DOCS
status: rascunho
deriva_de: [04-componentes/servicos-cqrs, 03-arquitetura/02-por-componente/servicos-cqrs, ADR-0033]
afeta: [servicos-cqrs]
atualizado: 2026-12-07
---

# docs — modelo de serviço

Copie esta pasta para `04-componentes/servicos-cqrs/servico-<nome>/docs`.

- Decisões locais de implementação do serviço.
- Runbook (deploy, rollback, alarmes, troubleshooting), no formato de `04-componentes/_template-componente/docs/runbook`.

## Como criar um serviço a partir do template

1. **Documentação:** crie `04-componentes/servicos-cqrs/servico-<nome>/README.md` (ficha) e copie esta pasta `docs`.
2. **Código:** em `codigo/servicos/servicos-cqrs`, rode `node scripts/new-service.ts servico-<nome> <slug>` (slug do path `/api/<slug>/v1`, ver [`03-cqrs-e-eventos`](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/README.md)). O script copia [`_template-servico`](../../../../codigo/servicos/servicos-cqrs/_template-servico/README.md), renomeia pacotes (`@mfp/servico-<nome>-command` e `-query`), nome do serviço e slug, e não sobrescreve arquivos existentes.
3. **Instale e valide:** `pnpm install` em `codigo/`; `pnpm --filter @mfp/servico-<nome>-command --filter @mfp/servico-<nome>-query test`. O serviço gerado já passa em typecheck e testes.
4. **Troque o domínio de exemplo** ("Item", `CreateItem`, `GetItem`, `ListItems`) pelos agregados, commands, queries e eventos do serviço, mantendo as regras de camada (o teste de arquitetura de cada lado as verifica) e a chave `FAMILY#<familyId>` em todo item de domínio.
5. **Contratos:** publique os JSON Schema em `codigo/contratos/<servico>/{commands,queries,events}` (ADR-0018) e documente no catálogo `03-arquitetura/01-sistema/03-cqrs-e-eventos`.
6. **Infraestrutura:** pilha CDK do serviço (tabelas `-write` e `-read`, funções `command-api`, `query-api`, `projector`, roles por função, DLQ, Pipes/regras de EventBridge, rotas no HTTP API); o bundle sai de `pnpm build` (esbuild) ou do `NodejsFunction`.
7. **Observabilidade e segurança:** checklist de [`padroes-obrigatorios.md`](../../../../03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/padroes-obrigatorios.md) (seção 7); `PSEUDONYM_SECRET` por ambiente; testes de acesso entre famílias.
