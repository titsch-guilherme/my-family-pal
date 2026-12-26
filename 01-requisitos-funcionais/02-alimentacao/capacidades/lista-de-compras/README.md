---
id: CAP-ALI-COMPRAS
status: aprovado
deriva_de: [01-requisitos-funcionais/02-alimentacao, 01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal]
afeta: [app-android, app-ios, web-app, api-agente, servico-alimentacao]
atualizado: 2026-12-26
---

# lista-de-compras

## Resumo

**Uma única lista de compras da família**, simples como uma nota de lista do Google Keep: cada linha tem uma caixa para marcar, e o que foi marcado desce para "comprados". A diferença é que ela **se preenche sozinha**: quando o cardápio da semana é aprovado, os ingredientes das receitas entram na lista, já somados e com a quantidade para a família inteira. Qualquer outra coisa (papel-toalha, ração) é só escrever.

## Atores

Todos os membros da família com conta, inclusive o dependente (decidido em 2026-12-23, ALI-P-43); assistente.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-ALI-COMPRAS-001 | Ver a lista de compras da família | pedido do responsável (2026-12-24) | aprovado |
| RF-ALI-COMPRAS-002 | Receber na lista os ingredientes do cardápio aprovado | pedido do responsável (2026-12-24); (decidido em 2026-12-23, ALI-P-42) | aprovado |
| RF-ALI-COMPRAS-003 | Manter a lista em dia quando o cardápio muda | derivado do pedido | aprovado |
| RF-ALI-COMPRAS-004 | Adicionar, editar e remover um item | pedido do responsável (2026-12-24, nota de lista do Google Keep) | aprovado |
| RF-ALI-COMPRAS-005 | Marcar como comprado e desmarcar | pedido do responsável (2026-12-24, nota de lista do Google Keep) | aprovado |
| RF-ALI-COMPRAS-006 | Mudar a ordem dos itens | pedido do responsável (2026-12-24, nota de lista do Google Keep) | aprovado |
| RF-ALI-COMPRAS-007 | Limpar os comprados | derivado: a nota de exemplo tinha 221 itens concluídos | aprovado |
| RF-ALI-COMPRAS-008 | Abrir a lista de qualquer seção da Alimentação | pedido do responsável (2026-12-26) | aprovado |

## Fora desta capacidade

De propósito, para a lista continuar simples: mais de uma lista, seções ou títulos, preços, lojas, foto, responsável por item, lembrete, estoque da despensa e compra em mercado online.

## Backlog

| ID | Item | Origem |
|---|---|---|
| BL-ALI-COMPRAS-01 | **Marcar sem conexão**, para o mercado com sinal ruim. Pede exceção à regra do app (`RN-APP-DADOS-006`) e um ADR que complete o ADR-0042 | (decidido em 2026-12-23, ALI-P-44) |
| BL-ALI-COMPRAS-02 | **Atalho no Início** para a lista de compras (módulo 07) | derivado |
| BL-ALI-COMPRAS-03 | **"Sempre tenho em casa"**: alimentos que não entram na lista (sal, azeite), para não remover toda semana | derivado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Tela: `ListaDeCompras` (alimentação); entrada pelo ícone no topo de `Diario`, `Cardapio`, `Receitas` e `Alimentos`; aviso de aprovação na tela `Cardapio`.
- Depende de: `cardapio-semanal` (cardápio aprovado, porções e ingredientes flexíveis), `catalogo-de-receitas` (ingredientes), `catalogo-de-alimentos` (medidas e categorias).
- Dados e conexão: `RN-APP-DADOS-001` a `-008` do módulo 00.
- **Privacidade:** a lista não mostra metas, porções por pessoa nem restrições, só o total da família. Texto livre pode revelar algo da casa (um remédio, por exemplo), então não vai para eventos nem logs: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.
- Perguntas em aberto: `ALI-P-42` a `ALI-P-47` no [README do módulo](../../README.md#perguntas-em-aberto).
