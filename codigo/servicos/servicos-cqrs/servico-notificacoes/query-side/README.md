---
id: CODIGO-SERVICOS-SERVICOS-CQRS-SERVICO-NOTIFICACOES-QUERY-SIDE
status: proposto
deriva_de: [codigo/servicos/servicos-cqrs/servico-notificacoes, ADR-0033, ADR-0089]
afeta: [servico-notificacoes]
atualizado: 2026-12-24
---

# query-side (`@mfp/servico-notificacoes-query`)

Uma função Lambda (`dist/query-api`) com uma query, `GetReminderPreferences`: as escolhas de quem está com a sessão aberta e se ela tem algum aparelho que recebe lembretes.

Lê a tabela de escrita com leitura consistente, porque as escolhas não geram evento e o serviço não tem projetor. A role só tem leitura, e a consulta não pede os tokens dos aparelhos. As variáveis são as do [`_template-servico`](../../_template-servico/query-side/README.md), com `TABLE_NAME` apontando para a tabela `-write`.

`pnpm test`: `http.test.ts` e `architecture.test.ts`.
