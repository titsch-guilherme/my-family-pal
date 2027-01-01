---
status: ativo
data: 2027-01-01
resumo: "O assistente acha o cardápio da semana por qualquer dia dela (DIV-2777)"
pedido: 98-prompt/2027-01-01-cardapio-da-semana-pelo-assistente.md
---

# 2027-01-01: cardápio da semana pelo assistente

- A sugestão era deixar uma consulta recusada ser corrigida uma vez. Ela contraria a `RN-IA-LIMITES-018`, aprovada: erro de validação não tem repetição. Por isso a correção ficou na entrada da ferramenta: o dia que o modelo dá vira a segunda-feira da semana dele, e sem dia vale esta semana.
- O serviço e o contrato não mudam. Outra semana continua sendo outra semana.
- O teste foi visto falhar sem a correção.
- O modelo de PR do `api-agente` deixa de dizer que a avaliação roda no G2 e de cobrar limiares que o ADR-0053 adiou.
- **Falta:** repetir em `dev`, com o modelo real, a pergunta da `DIV-2777` cinco vezes, depois do deploy.
