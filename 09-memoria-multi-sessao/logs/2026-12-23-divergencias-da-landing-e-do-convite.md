---
id: MEM-LOG-2026-12-23-LANDING-CONVITE
iteracao: divergencias-da-landing-e-do-convite
status: ativo
data: 2026-12-23
executado_por: Claude (thread "Corrigir as divergências da landing e do convite")
pedido: 98-prompt/2026-12-23-001-divergencias-da-landing-e-do-convite.md
atualizado: 2026-12-23
---

# Divergências da landing e do convite

## Pedido

Fechar as divergências da landing e do convite que o responsável pôs antes das features (P09 de 2026-12-20): DIV-175, DIV-176, DIV-183 e a validação da PQ-191. Prompt em [`98-prompt`](../../98-prompt/2026-12-23-001-divergencias-da-landing-e-do-convite.md).

## O que foi feito

| Pasta | Mudança |
|---|---|
| `codigo/infra` | O endereço inexistente responde 404 no próprio endereço: regra `404-200` do Amplify no lugar da `404`, que redireciona (DIV-175) |
| `codigo/apps/landing-page`, `codigo/apps/web-app/modules/family` | Token de convite de 22 a 128 caracteres (PQ-191); fora disso, convite indisponível sem chamar a API (DIV-183) |
| `08-governanca/backlog/divergencias.md` | DIV-175 e DIV-183 corrigidas no código; DIV-540 aberta para Android e iOS |

## Decisões

| Decisão | Quem decidiu | Onde está registrada |
|---|---|---|
| Mínimo de 22 caracteres no token (128 bits) | Responsável, 2026-12-20 | PQ-191 |

## Perguntas em aberto

- DIV-176: a posição do aviso de cookies muda o protótipo aprovado; aguarda o responsável.

## Próximos passos sugeridos

- Depois do deploy em dev: conferir o código 404 e se `/features`, `/terms`, `/privacy`, `/delete-account` e `/pt-br` sem a barra final continuam abrindo a página (a entrada do web-app liga para `/terms` e `/privacy` sem a barra; relato na issue `aws-amplify/amplify-hosting#725`). Se algum responder 404, corrigir ou reverter a regra antes de qualquer deploy em prod; e escrever os casos nas jornadas E2E 01 da landing e 03 do módulo 01 (DEC-673).
- DIV-540 numa thread que compile os apps no Mac.

## Observações para a próxima sessão

O portão de código acha os RFs pelos IDs citados no diff de `codigo/`. Mudança só em `codigo/infra` sem o ID fica de fora sem aviso: cite o RF no comentário ou declare com `--rfs`.

A regra `404` do Amplify manda um 302 para a página 404, que responde 200. O comportamento do `404-200` vem da documentação e do relato de outros projetos; falta a prova em dev.
