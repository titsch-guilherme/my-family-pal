---
id: CAP-IA-REGISTRO
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar, 98-prompt/2026-12-12-001-alimentacao-lifesum.md]
afeta: [api-agente, app-android, app-ios, web-app, servico-alimentacao]
atualizado: 2026-12-13
---

# registro-alimentar

## Resumo

O assistente **registra no diário alimentar o que a pessoa conta que comeu**, em linguagem livre ("almocei um prato de arroz, feijão e um filé de frango"). Ele separa os itens, acha cada um no catálogo (família primeiro, depois base), usa a medida padrão quando a pessoa não diz a quantidade e mostra um **cartão de proposta** antes de registrar. É requisito **próprio do assistente**: o módulo `02-alimentacao` define o que é o diário e um registro (`RN-ALI-DIARIO-001`); aqui fica só o que a conversa faz (mesma divisão de `planos-de-treino`).

Referência de funcionalidade: o registro por conversa do Lifesum. A decisão estava adiada desde 2026-12-12 (revisão r01 do 02, ALI-P-33, `ADI-013`) e volta nesta rodada como `IA-P-14`.

O que é do sistema e o que é do modelo:

| Parte | Quem garante |
|---|---|
| Calorias e macros de cada item | O sistema: vêm do catálogo, calculados pelo `servico-alimentacao`. O modelo só indica o item do catálogo, a medida e a quantidade; nunca um valor nutricional |
| Nada registrado antes do toque; registrar tudo ou nada; permissões; dia futuro recusado | O sistema e o `servico-alimentacao` |
| Separar os itens, achar o item certo, perguntar quando é ambíguo, não inventar | O modelo: observado em uso (sinais `SIN-IA-11` e `SIN-IA-07`) |

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-IA-REGISTRO-001 | Registrar uma refeição a partir de uma descrição livre | referência Lifesum (registro por IA); (decidido em 2026-12-13, `IA-P-14`) | rascunho |

Documentos: [histórias](historias-de-usuario/README.md) · [regras](regras-de-negocio/README.md) · [fluxos](fluxos/README.md) · [uso via assistente](uso-via-assistente/README.md).

## Relações

- Diário, registro e permissões: `01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar` (`RN-ALI-DIARIO-001`, `-008`).
- Catálogo e medidas: `catalogo-de-alimentos` (`RN-ALI-ALIMENTO-013`).
- Confirmação e limites: [`confirmacoes-e-limites`](../confirmacoes-e-limites/README.md).
- Design: tela `Assistente` (estados de refeição) e componente `ProposalCard`.
- Registro por foto do prato: fora (backlog).
