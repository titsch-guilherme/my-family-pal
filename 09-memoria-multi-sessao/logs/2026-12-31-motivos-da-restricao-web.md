---
status: ativo
data: 2026-12-31
resumo: "Aviso de restrição no web: cada motivo sai separado por ponto (DIV-2587); seletor e amostras da landing em 200% (DIV-2588)"
pedido: 98-prompt/2026-12-31-motivos-da-restricao-web.md
---

# 2026-12-31: motivos da restrição colados no web

- O pedido era a troca de receita (`MealPage.tsx`). O mesmo defeito estava no título da pergunta do Diário, com um item só e dois motivos.
- Nenhum texto do catálogo mudou: o ponto entra na junção, como já era no motivo de alergênico da troca.
- Entraram junto dois itens da revisão do PR 1077 (DIV-2588): o seletor rola até a opção atual em 200%, e as amostras da landing não cortam mais o nome.
- Landing: uma consulta de contêiner na linha da Lia mudava a largura do cartão em letra normal, porque o cartão mede o próprio conteúdo. Ali o selo desce por quebra simples, sem consulta.
