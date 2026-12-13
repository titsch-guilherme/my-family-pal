---
id: CAP-IA-CARDAPIO
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal, 98-prompt/2026-12-13-008-modulo-04-assistente.md]
afeta: [api-agente, app-android, app-ios, web-app, servico-alimentacao]
atualizado: 2026-12-13
---

# cardapio-por-pedido

## Resumo

O assistente **gera o cardápio da semana com pedidos pontuais** ("sem peixe", "sopa de legumes na quarta à noite", "nada que demore mais de 30 minutos"). O módulo `02-alimentacao` foi aprovado sem essa capacidade: os "pedidos para a semana" foram para o backlog (`BL-ALI-CARDAPIO-01`) porque só fazem sentido por conversa. Ela volta aqui, como proposta (`IA-P-15`).

Quem gera o cardápio continua sendo o `servico-alimentacao`, por otimização (ADR-0050). O assistente **só traduz o pedido** em restrições estruturadas e explica o resultado. Ele não escolhe receitas nem porções.

| Parte | Quem garante |
|---|---|
| Receitas, porções, cobertura das metas, restrições alimentares de quem come | O `servico-alimentacao` (ADR-0050) |
| Aplicar cada pedido exatamente como estruturado; avisar o que não deu para atender | O `servico-alimentacao`, que devolve os avisos |
| Traduzir a frase em pedidos estruturados; dizer o que não sabe traduzir | O modelo: observado em uso (sinais `SIN-IA-08` e `SIN-IA-10`) |

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-IA-CARDAPIO-001 | Gerar o cardápio da semana com pedidos | protótipo inicial `Assistente` ("sem peixe e com o jantar de quarta mais leve"); `BL-ALI-CARDAPIO-01`; (decidido em 2026-12-13, `IA-P-15`) | rascunho |

Documentos: [histórias](historias-de-usuario/README.md) · [regras](regras-de-negocio/README.md) · [fluxos](fluxos/README.md) · [uso via assistente](uso-via-assistente/README.md).

## Relações

- Geração, cobertura e avisos: `01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal` (`RF-ALI-CARDAPIO-002`, `-006`, `-009`).
- Restrições permanentes de cada membro (dieta, alergias) já são respeitadas sem pedido: `RF-ALI-RESTRICAO-004`.
- Contrato: `CMD-GenerateWeeklyMenu` ganha o campo opcional `options.constraints` (mudança aditiva no contrato aprovado do módulo 02; só é aplicada depois da aprovação de `IA-P-15`).
- Arquitetura: ADR-0050.
