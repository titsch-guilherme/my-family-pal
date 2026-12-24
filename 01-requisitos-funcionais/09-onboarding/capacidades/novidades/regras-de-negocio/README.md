---
id: RN-ONB-NOVIDADE
status: aprovado
deriva_de: [01-requisitos-funcionais/09-onboarding/capacidades/novidades]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# regras-de-negocio

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-ONB-NOVIDADE-001 | Cada módulo tem um número de **revisão** no artefato. Ele sobe em 1 quando o módulo ganha uma funcionalidade nova que a pessoa consegue usar, no mesmo PR que a libera, com título e texto da novidade nos dois idiomas. Correção, ajuste visual e troca de texto não sobem a revisão. (decidido em 2026-12-24, ONB-P-05) | pedido de 2026-12-24 (`DEC-1372`) | RF-ONB-NOVIDADE-001 |
| RN-ONB-NOVIDADE-002 | Um módulo disponível está **pendente** quando não está no registro ou quando a revisão atual é maior que a gravada. Fora do registro, mostra a página de **apresentação**, com a etiqueta "Novo" se o aparelho já viu outros módulos. Com revisão gravada menor, mostra a página de **novidade**. | pedido de 2026-12-24 (`DEC-1372`) | RF-ONB-NOVIDADE-001, RF-ONB-NOVIDADE-002 |
| RN-ONB-NOVIDADE-003 | Sem registro nenhum, a pessoa vê a apresentação inteira, mesmo que já usasse o app antes. As novidades antigas não aparecem à parte: a apresentação de um módulo é escrita sempre para o estado atual dele. (decidido em 2026-12-24, ONB-P-04) | `DEC-1370` | RF-ONB-NOVIDADE-001 |
| RN-ONB-NOVIDADE-004 | Cada módulo tem no máximo uma página por abertura. A página de novidade mostra as que o aparelho não viu, da mais recente para a mais antiga, no máximo três. Ao fechar, a revisão atual é gravada, inclusive para as que não couberam. (decidido em 2026-12-24, ONB-P-06) | — | RF-ONB-NOVIDADE-003 |
| RN-ONB-NOVIDADE-005 | Vale o que o **aparelho** tem instalado. No web, a versão nova chega ao recarregar a página, e a novidade aparece na próxima vez que o Início abrir. | ADR-0032 | RF-ONB-NOVIDADE-001 |

## Mensagens ao usuário

| Situação | pt-BR (sugerido) | en-US (sugerido) |
|---|---|---|
| Etiqueta de novidade | "Novidade em {módulo}" | "New in {module}" |
| Etiqueta de módulo novo | "Novo" | "New" |
| Fechar a última página | "Entendi" | "Got it" |
