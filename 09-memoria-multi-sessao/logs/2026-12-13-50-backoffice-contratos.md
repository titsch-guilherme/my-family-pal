---
id: MEM-LOG-2026-12-13-50
iteracao: 50
status: ativo
data: 2026-12-13
executado_por: agente (Claude Code, Mac do responsável, worktree wonderful-mccarthy-27d8f9)
pedido: thread "Projeto para criar app de gestão familiar" ("sim siga com ele", sobre o catálogo de contratos da API de gestão)
atualizado: 2026-12-13
resumo: "Catálogo de contratos da API de gestão do backoffice: 45 commands, 34 queries e 8 eventos `Admin*` com schemas gerados por `admin_contracts.py`, coluna Contratos do 05 preenchida, auditoria do 05 com 57/57 RFs prontos (DEC-180)"
---

# Iteração 50 — Catálogo de contratos da API de gestão do backoffice

## Pedido

Depois da aprovação do design (r02), o único bloqueio da auditoria do 05 era "Contratos no catálogo" nos 57 RFs. O responsável mandou seguir com o catálogo (DEC-180), numa branch nova a partir da `main` (`claude/backoffice-contracts-1765652000`), corrigindo também os dois detalhes do review do PR 82.

## O que foi feito

- **Review do PR 82:** os pacotes standalone das rodadas r01 e r02 do 05 foram para `<rodada>/_local/`; o comentário do CSS de `DataTable` e `InlineConfirm` passou de "em revisão" para "aprovado na r02".
- **Catálogo** `03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md` (proposto): regras comuns (rotas, papéis, envelope `actor.type = operator`, motivo, dado sensível escondido, duas etapas com `dryRun` e `confirmationId`, passkey recente, idempotência, limites, códigos de erro próprios, auditoria, versão) e uma seção por serviço: `family`, `nutrition`, `health`, `agent` e o slug novo `backoffice` (operadores, clientes conectados e trilha). 45 commands, 34 queries e 8 eventos.
- **Schemas** em `codigo/contratos/<serviço>/admin/{commands,queries,events}/` (87, todos compilam no Ajv 2020 com `ajv-formats`) e um README por pasta.
- **Gerador** `codigo/contratos/_ferramentas/admin_contracts.py`: fonte única das operações. `generate` escreve os schemas, as tabelas do catálogo e a coluna "Contratos" das linhas `RF-BKO-*` da matriz; `check` falha quando algo está desatualizado. Os espelhos copiam o corpo do contrato público, então uma mudança no público aparece no `check`.
- **Ajustes:** seções 2.2 e 8 do README do catálogo CQRS, README de `codigo/contratos`, README do `web-admin-app` (`AdminSearchFamilies` provisório virou `AdminSearchAccounts`; `actor.type = operator`), nota do 05 na matriz.
- **Auditoria do 05:** 57/57 RFs prontos para desenvolvimento, nenhum bloqueio. `reabrir` confirmou que nenhuma aprovação mudou. Sem rodada nova: o catálogo é proposto de arquitetura e os 5 pontos a confirmar estão nele.

## Decisão dos pontos (DEC-181)

O PR 83 foi mergeado pela thread de code review. Guilherme confirmou os pontos 1, 2, 3 e 5 e mudou o 4: o `confirmationId` tem enforcement na API em todos os canais (o frontend pede a prévia e executa numa única interação). Feito num PR novo a partir da `main`: o gerador põe `if dryRun` / `else required confirmationId` nos commands de duas etapas, e o catálogo troca "Pontos a confirmar" por "Pontos decididos".

## Pendente

- Implementação: frontend, API de gestão, MCP e as rotas administrativas nos serviços.
