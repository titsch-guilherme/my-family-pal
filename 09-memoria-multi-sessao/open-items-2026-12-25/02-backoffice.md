---
status: ativo
atualizado: 2026-12-25
---

# Backoffice (módulo 05): estado em 2026-12-25, 05:00 UTC

Bundles citados ficam em `/mnt/project-files/backoffice/backup/`, na pasta do projeto. Busque com `git fetch <bundle> <branch>`.

## PRs abertos

Nenhum. Entraram na `main` em 2026-12-25 os PRs [683](https://github.com/titsch-guilherme/my-family-pal/pull/683) (exportação dos dados de uma conta), [648](https://github.com/titsch-guilherme/my-family-pal/pull/648) (exceções de teto, pausas e alertas do assistente) e [678](https://github.com/titsch-guilherme/my-family-pal/pull/678) (tela Catálogo). As pendências de cada um estão no log da revisão, em `08-governanca/atas-e-decisoes/revisoes-de-pr/`.

## Pronto ou começado, sem PR

| Trabalho | Onde está | Próximo passo |
|---|---|---|
| Botões das ações e Desfazer no painel | `acoes-painel.bundle`, `local/buttons-pr` | Livre para seguir: trazer a `main`, 38 capturas, portão e PR |
| Exportação no painel | `acoes-painel.bundle`, `local/export-web-pr` | Depois dos botões; recarimbar os textos e fazer os registros do RF-007 |
| Login de conta excluída fora da linha do tempo (DEC-1413) | branch `claude/project-thread-05knav`, corpo em `pr7.md` | Só abrir o PR; o portão passou |
| Correções das telas da linha do tempo e do revelar | `screen-fixes.bundle`, corpo em `pr6.md` | Depois do PR dos botões: `main`, capturas e portão |
| Confirmações do assistente (RF-BKO-USOIA-008) | `uso-do-assistente.bundle`, `local/usage-confirmations`, corpo em `pr-confirmacoes.md` | Livre para seguir: capturas, portão e PR |
| Fim por data na Trilha e a r42, aprovada | `uso-do-assistente.bundle`, `local/usage-ends` | Depois das confirmações: validações, portão e PR |
| Tela Lotes | `catalogo-prs.bundle`, `local/web-batches` | Livre para seguir: `main`, portão e PR |
| Base das jornadas E2E do painel | branch `claude/project-thread-b5njf0` (`eb5b50fe0`) | Com os PRs 629 e 687 em dev: rodar e abrir o PR; as outras jornadas dependem dele |
| Jornadas das fichas e do cliente MCP | `e2e-records.bundle` e `mcp-e2e.bundle` | Depois da base; rodar inteiras em dev |

## Não começado

| Item | Observação |
|---|---|
| RF-BKO-API-001 | O 401 com o endereço da autorização e o cliente PKCE |
| RF-BKO-API-007 | A página `/api/docs` não tem protótipo aprovado |
| Alerta de conteúdo de terceiros (SIN-IA-04) | Sem dono |
| Pausa do assistente na cópia dos dados | Decidir se a exportação do titular (PR 683) inclui a pausa de uma pessoa (PR 648). Hoje ela leva só conversas e ações |
| Operador sem passkey | Próxima rodada do 05: decidir se a API de gestão o recusa também nas leituras (log do PR 629) |
| Nome acessível do link da conta no cabeçalho | Deve conter o texto visível, com nome e papel; vai no próximo PR que mudar o painel (log do PR 663) |

## Provar em dev

- O limite de chamadas sem sessão válida: `limit-signed-out.mjs`, em `/mnt/project-files/backoffice/prova-dev/`, nunca rodou. Precisa de um deploy com o PR 689.
- Bloquear, excluir conta e exportar, com o Cognito real.
- "Sair de todos" os clientes MCP (PR 673).
- Exportação do catálogo base e fila de sugestões (PR 652), agora pela tela Catálogo (PR 678).
- As cinco partes da exportação dos dados de uma conta (PR 683).
- Tempo que o dado revelado leva para aparecer e sumir (até 15 segundos e 30 minutos).

## Antes de prod

- Cópia imutável da trilha (PR 682), ainda desligada. O checklist da thread dá o deploy na conta `security` e o alerta de teste como feitos; falta ligar em dev e provar que ninguém apaga um registro.
- Ambiente com backoffice e sem assistente nunca teria a parte `agent` da exportação.
- O escopo `aws.cognito.signin.user.admin` deixa o operador apagar a própria conta.
- As capturas de pausa usam 31/12/2026: depois de 30/12 a data precisa mudar.
