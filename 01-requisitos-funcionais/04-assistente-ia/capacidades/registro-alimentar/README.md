---
id: CAP-IA-REGISTRO
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar, 98-prompt/2026-12-12-001-alimentacao-lifesum.md]
afeta: [api-agente, app-android, app-ios, web-app, servico-alimentacao]
atualizado: 2026-12-12
---

# registro-alimentar

## Resumo

O assistente **registra no diário alimentar o que a pessoa conta que comeu**, em linguagem livre ("almocei um prato de arroz, feijão e um filé de frango"). Ele separa os itens, acha cada um no catálogo (família primeiro, depois base), estima a quantidade só quando a pessoa diz a medida e mostra um **cartão para confirmar** antes de registrar. É requisito **próprio do assistente**: o módulo `02-alimentacao` define o que é o diário e um registro (`RN-ALI-DIARIO-001`); aqui fica só o que a conversa faz (mesma divisão de `planos-de-treino`, decidida em 2026-12-09, `SAU-P-14`).

Referência de funcionalidade: o registro por conversa e por IA do Lifesum. **Decisão adiada** pelo responsável em 2026-12-12 (revisão r01 do 02, ALI-P-33): o requisito fica neste módulo e é decidido quando o módulo do assistente for desenvolvido (`ADI-013`).

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-IA-REGISTRO-001 | Registrar uma refeição a partir de uma descrição livre | referência Lifesum (registro por IA); adiado (ALI-P-33, `ADI-013`) | rascunho |

Documentos: [histórias](historias-de-usuario/README.md) · [regras](regras-de-negocio/README.md) · [fluxos](fluxos/README.md) · [uso via assistente](uso-via-assistente/README.md).

## Relações

- Diário, registro e permissões: `01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar` (`RN-ALI-DIARIO-001`, `-008`).
- Catálogo e medidas: `catalogo-de-alimentos` (`RN-ALI-ALIMENTO-013`).
- Confirmação e limites: [`confirmacoes-e-limites`](../confirmacoes-e-limites/README.md).
- Dados de saúde: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.
- Registro por foto: fora (depende do provedor de LLM, ADR-0024 adiado; `ALI-P-30`).
