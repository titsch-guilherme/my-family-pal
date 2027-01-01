# Cardápio da semana pelo assistente (2027-01-01)

O coordenador do projeto, às 16:09 UTC:

> A conferência com o modelo real em dev (67b35995d3) perguntou "o que tem no cardápio essa semana?" e falhou em 3 de 5 tentativas. A primeira consulta é recusada e a segunda, já com a segunda-feira certa, não sai, porque o turn.ts fecha a ferramenta depois de qualquer recusa. [...] confirme a causa. Sugestão dela: deixar uma consulta recusada ser corrigida uma vez. Limite isso a consultas; a trava continua valendo para tudo o que grava.

A revisão do PR 1203 pediu também o acerto do modelo de PR do `api-agente`, que ainda dizia que a avaliação roda no G2.
