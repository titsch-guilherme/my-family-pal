---
status: ativo
resumo: "Rodada r33 do 02 à espera do Guilherme: montar o cardápio passo a passo, ajuste por barra com o impacto no dia e ingredientes no diário (ADR-0092 proposto, PQ-2360 a 2367)"
---
# 2026-12-27: Cardápio passo a passo e ingredientes no diário

- Pedido do Guilherme, com seis partes: ingredientes no diário, barra no registro, impacto no dia ao ajustar o cardápio, montagem passo a passo, gerador que muda o flexível e não a porção, e "Gerar cardápio" como atalho.
- **Escrito:** `RF-ALI-CARDAPIO-015` a `-017`, `RF-ALI-DIARIO-018` e `-019`, com casos de teste e matriz; `RN-ALI-CARDAPIO-019` a `-022`, `RN-ALI-DIARIO-021` e `-022`; o componente `Slider` (em revisão); os protótipos `Cardapio`, `Diario` e `AdicionarAlimento`; o ADR-0092 (proposto).
- **Mudou um aprovado:** o `RF-ALI-CARDAPIO-014` passa a manter 1 porção e a mexer só no flexível, com o limite no triplo; volta para aprovação.
- **Perguntas:** ALI-P-58 a 65 (PQ-2360 a 2367), cada uma com recomendação; os protótipos seguem a recomendação.
- `design_status.py verificar` acusa as três telas por dependerem do `Slider`, que está em revisão. Resolve com a aprovação dele; o PR só abre depois disso.
- **Falta:** a decisão do Guilherme na r33. Os textos novos entram no catálogo com o código. As capturas do 02 não foram tocadas (PR 913).
