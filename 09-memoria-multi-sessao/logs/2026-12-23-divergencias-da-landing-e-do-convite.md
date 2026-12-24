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
| `codigo/apps/landing-page`, `05-design` | Aviso de cookies no canto direito a partir de 840 px e no topo da página abaixo disso, já no HTML pré-renderizado (DIV-176, DEC-1040) |
| `codigo/pacotes/ui-web` | "Aceitar" e "Recusar" com o mesmo peso no `ConsentBanner`, também no web-app (DIV-541) |
| `08-governanca/backlog/divergencias.md` | DIV-175, DIV-176, DIV-183 e DIV-541 corrigidas e conferidas em dev; DIV-540 (Android e iOS), DIV-542 e DIV-543 abertas |

## Decisões

| Decisão | Quem decidiu | Onde está registrada |
|---|---|---|
| Mínimo de 22 caracteres no token (128 bits) | Responsável, 2026-12-20 | PQ-191 |
| Aviso de cookies à direita no computador e no topo no celular | Responsável, 2026-12-23 | DEC-1040 |
| O aviso fica à direita em todas as páginas no computador, mesmo cobrindo o botão principal da 404 e de `/delete-account/` até a resposta | Responsável, 2026-12-23 | DEC-1041 |

## Conferência em dev

Em 2026-12-23, com os PRs 419 e 425 publicados (`2ade6a272`), as jornadas `06-landing-page` 01 e 02 passaram contra dev. A 01 ganhou o código 404, os endereços sem barra final, o convite curto, a posição do aviso no hero (RF-LND-COOKIES-001 C02) e a saída sem resposta (RF-LND-COOKIES-002 C04). A 03 também passou, com a chave de teste guardada no ambiente da nuvem. O passo do menu na tela pequena, que já existia, falhou uma vez: a tecla chegava antes de o script da página rodar; a jornada agora espera a página carregar. DIV-175, DIV-176, DIV-183 e DIV-541 fechadas.

## Perguntas em aberto

- DIV-542: o cenário C04 de RF-LND-COOKIES-002 fala de um botão de fechar que o protótipo aprovado não tem.

## Próximos passos sugeridos

- DIV-540 numa thread que compile os apps no Mac.
- DIV-543: deslocamento de `/waitlist/confirm/` quando o link venceu.

## Observações para a próxima sessão

O portão de código acha os RFs pelos IDs citados no diff de `codigo/`. Mudança só em `codigo/infra` sem o ID fica de fora sem aviso: cite o RF no comentário ou declare com `--rfs`.

A regra `404` do Amplify manda um 302 para a página 404, que responde 200. A `404-200` responde 404 no próprio endereço, conferido em dev; os endereços sem a barra final seguem com 301 para a página.
