---
id: MEM-LOG-2026-12-13-37
iteracao: 37
status: ativo
data: 2026-12-13
executado_por: agente (Claude Code, Mac do responsável, worktree loving-lehmann-4cb85e)
pedido: thread "Plano de variantes mock, dev e prod dos apps" ([prompt](../../98-prompt/2026-12-13-002-variantes-mock-dev-prod-dos-apps.md))
atualizado: 2026-12-13
---

# Iteração 37 — Plano das variantes mock, dev e prod nos apps nativos

## Pedido

Planejar (sem implementar) flavors no Android e esquemas no iOS que separem o código simulado do código de produção, com `dev` e `prod` nos backends reais e login Google pelo Cognito.

## O que foi feito

| Área | Entrega |
|---|---|
| Decisão | [ADR-0051](../../03-arquitetura/01-sistema/02-decisoes-adr/0051-variantes-mock-dev-prod-dos-apps-nativos.md) (`proposto`): variantes `mock`/`dev`/`prod`; simulados em módulos Gradle `:fake` e produtos SwiftPM `*Fakes`; segundo target iOS `MyFamilyPalMock`; ligação só no app; falha fechada sem Cognito |
| Plano | [`08-governanca/atas-e-decisoes/2026-12-13-plano-variantes-mock-dev-prod.md`](../../08-governanca/atas-e-decisoes/2026-12-13-plano-variantes-mock-dev-prod.md) e `.html`: estado atual, desenho alvo por plataforma, impacto em testes/Maestro/auditoria/specs, quatro fases, riscos |

## Achados

- Os dois apps caem na sessão simulada sem avisar quando o Cognito do ambiente não está configurado; o flavor/configuração `prod` está nesse estado hoje.
- Só `account` e `family` têm adaptador HTTP; os outros sete módulos só têm o simulado.

## Pendente com o responsável

- Aprovar o ADR-0051.
- Escolher o que `dev`/`prod` mostram nos módulos sem serviço (recomendado: esconder).
