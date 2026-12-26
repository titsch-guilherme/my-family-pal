---
id: ESP-RF-ALI-RECEITA-006
status: gerado
rf: RF-ALI-RECEITA-006
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas]
afeta: [servico-alimentacao]
atualizado: 2026-12-25
---

# RF-ALI-RECEITA-006 — Macros calculados da receita

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Requisito: [RF-ALI-RECEITA-006](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas/historias-de-usuario/README.md#rf-ali-receita-006--macros-calculados-da-receita) · capacidade `catalogo-de-receitas` · revisão: aprovado em 2026-12-12-r02 · registro de validação: `06-qualidade/validacoes/02-alimentacao/catalogo-de-receitas/RF-ALI-RECEITA-006.md`

## Specs por componente

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| `servico-alimentacao` | [servico-alimentacao.md](servico-alimentacao.md) | implementada | pronta |

## Contratos (costura entre componentes)

`QRY-GetRecipe` ([GetRecipe.v1.json](../../../../codigo/contratos/nutrition/queries/GetRecipe.v1.json))

## Ordem e paralelismo

1. **Contrato** publicado em `codigo/contratos` (já é a costura entre os componentes).
2. **Em paralelo:** `servico-alimentacao`. Clientes e assistente usam o fake do contrato; o serviço implementa o handler.

## Design

Sem tela. · fluxos: [02-planejar-a-semana](../../../../05-design/fluxos/3-aprovado/alimentacao/02-planejar-a-semana/README.md)
