---
status: ativo
data: 2027-01-01
resumo: "O registro do assistente passa a dizer a categoria e a confiança do que o filtro de conteúdo barrou, sem o texto (DIV-2810)"
pedido: 98-prompt/2027-01-01-log-do-filtro-de-conteudo.md
---

# 2027-01-01: o que o filtro de conteúdo achou, no registro

- `turn.failed` com `reason: filtered` ganha `filter_source` (`input` ou `output`) e `filter_found` (`violence:medium`, separados por vírgula). Vazio quando o filtro barra sem dizer por quê.
- A resposta do filtro traz também palavras e trechos do texto lido: só saem dela as categorias de conteúdo que barraram, com a confiança.
- Vale para o filtro em volta do Claude (ADR-0095). Com o modelo servido pelo Bedrock, o filtro corre dentro da chamada e o registro continua como era.
- **Falta:** ver em `dev` o próximo caso barrado e levar os números à `PQ-2810`.
