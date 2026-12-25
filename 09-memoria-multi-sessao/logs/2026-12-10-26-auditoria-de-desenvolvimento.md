---
id: MEM-LOG-2026-12-10-26
iteracao: 26
status: ativo
data: 2026-12-10
executado_por: agente (Claude Opus 5.5)
pedido: 98-prompt/2026-12-10-003-auditoria-de-desenvolvimento.md
atualizado: 2026-12-10
resumo: "Auditoria de desenvolvimento por RF"
---

# Iteração 26 — Auditoria de desenvolvimento por RF

## Pedido

Uma auditoria holística do desenvolvimento, num único relatório por módulo, voltada a RFs e histórias, que mapeie para cada RF as evidências de que o desenvolvimento está completo (outputs das validações de `06-qualidade`, testes, capturas e vídeos). Primeiro módulo: 01 (identidade e família), sobre a branch da implementação local.

## O que foi feito

| Pasta | Mudança |
|---|---|
| `06-qualidade/auditorias-de-desenvolvimento` | Nova: `auditoria_dev.py` (testes, capturas, registrar-captura, auditar), `capturar-web.cjs` (Playwright), `capturar-dispositivo.sh` (adb/simctl), README; módulo 01 com `config.json`, `roteiro-de-captura.json`, `capturas.json` e o relatório do dia |
| `06-qualidade/validacoes/01-identidade-e-familia` | Cabeçalho da coluna "Onde roda" corrigido nos 44 registros (estava "—" e o `validacao.py` não lia a coluna) |
| `03-arquitetura/.../02-decisoes-adr` | ADR-0043 (proposto) e índice; próximo número livre: ADR-0043 |
| `.claude/skills/auditar-desenvolvimento` | Skill nova |
| `06-qualidade/README.md`, `AGENTS.md` | Links para a auditoria de desenvolvimento |

## Decisões

| Decisão | Quem decidiu | Onde está registrada |
|---|---|---|
| Relatório por módulo, mídias e XML fora do git, manifesto e roteiro versionados | Proposta do agente | ADR-0043 (proposto) |
| Critério de "desenvolvimento completo" com 8 verificações | Proposta do agente | ADR-0043, `06-qualidade/auditorias-de-desenvolvimento/README.md` |

## Perguntas em aberto

- ADR-0043, perguntas 1 e 2 (portão G3; capturas móveis por testes instrumentados).

## Próximos passos sugeridos

- Revalidar os 13 RFs `automatizado` que ficaram a revalidar por mudanças em telas e no `Field` (`/validar-requisito`).
- Completar os critérios sem teste e marcar as specs como `implementada` quando cada componente terminar.

## Observações para a próxima sessão

- Capturas web usam o web-app com adaptadores simulados (`pnpm local:up --profile memory --only web-app`); no container da nuvem o perfil `full` não sobe porque a imagem do emissor OIDC vem do ghcr.io (bloqueado pela rede).
- Android e iOS são capturados no Mac do responsável (Remote Control), e o `_local/` volta para a nuvem pelas ferramentas de pasta.
