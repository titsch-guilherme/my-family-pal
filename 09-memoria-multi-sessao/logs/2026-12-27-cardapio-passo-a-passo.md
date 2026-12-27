---
status: ativo
resumo: "Rodada r34 do 02 à espera do Guilherme (a r33 aprovou sete perguntas e o ADR-0092): montar o cardápio passo a passo, ajuste por barra com o impacto no dia e ingredientes no diário (PQ-2360 a 2368)"
---
# 2026-12-27: Cardápio passo a passo e ingredientes no diário

- Pedido do Guilherme, com seis partes: ingredientes no diário, barra no registro, impacto no dia ao ajustar o cardápio, montagem passo a passo, gerador que muda o flexível e não a porção, e "Gerar cardápio" como atalho.
- **Escrito:** `RF-ALI-CARDAPIO-015` a `-017`, `RF-ALI-DIARIO-018` e `-019`, com casos de teste e matriz; `RN-ALI-CARDAPIO-019` a `-022`, `RN-ALI-DIARIO-021` e `-022`; o componente `Slider` (em revisão); os protótipos `Cardapio`, `Diario` e `AdicionarAlimento`; o ADR-0092 (proposto).
- **Mudou um aprovado:** o `RF-ALI-CARDAPIO-014` passa a manter 1 porção e a mexer só no flexível, com o limite no triplo; volta para aprovação.
- **Perguntas:** ALI-P-58 a 65 (PQ-2360 a 2367), cada uma com recomendação; os protótipos seguem a recomendação.
- `design_status.py verificar` acusa as três telas por dependerem do `Slider`, que está em revisão. Resolve com a aprovação dele; o PR só abre depois disso.
- **Falta:** a decisão do Guilherme na r34. Os textos novos entram no catálogo com o código. As capturas do 02 não foram tocadas (PR 913).
- **r33, 2026-12-27 13:18 UTC:** Guilherme aprovou ALI-P-58, 59, 60, 62, 63, 64 e 65 e o ADR-0092; recusou a ALI-P-61 e a tela `Cardapio`, com ajustes; 19 itens ficaram sem decisão. Registrado sem propagar.
- **Ajustes para a r34:** no registro, qualquer ingrediente pode ser tirado ou mudado, sem mexer no cardápio (`RF-ALI-DIARIO-019`, C09 a C13); "Copiar do dia anterior" no passo a passo (`RF-ALI-CARDAPIO-016`, C14 a C17); "gerando" com a cena da apresentação dos módulos e frases (`RF-ALI-CARDAPIO-018`, `RN-ALI-CARDAPIO-023`, quatro cenas novas no `ModuleScene`). Pergunta nova: ALI-P-66 (PQ-2368).
- `revisao_requisitos.py`: tela rejeitada e refeita que continua em `3-aprovado/` sumia da rodada como já aprovada; agora pede decisão de novo (nos outros módulos nada muda).
- O ADR-0092 já previa a quantidade por ingrediente no registro e não mudou.
