---
status: ativo
data: 2027-01-02
resumo: "O raciocínio do modelo passa a vir num bloco separado da resposta, em dev; em prod segue desligado até o Guilherme decidir"
pedido: 98-prompt/2027-01-02-raciocinio-separado-da-resposta.md
---

# 2027-01-02: raciocínio separado da resposta

- Na medida de `078d46504c`, 2 das 95 conversas ainda mostraram raciocínio, agora em português ("preciso que a pessoa escolha qual usar"). Na repetição, outra anunciou o conserto de um cartão que ninguém tinha visto.
- A causa é a configuração: com `thinking: disabled`, o modelo só tem a resposta para pensar. Em `dev` passa a `adaptive`, com `effort: low` (`DEC-2954`). As duas APIs aceitam os mesmos campos, e uma ferramenta exigida continua valendo: nessa chamada o modelo não raciocina.
- O bloco volta ao modelo dentro do mesmo pedido, sem mudança, como o provedor exige. Não entra na conversa guardada, na tela nem no log. O log ganha `reasoning_tokens`, para medir o custo.
- Resposta só com raciocínio é pedida de novo, e não vira aviso de erro.
- Ficam duas travas além disso: "preciso que a pessoa escolha" vira "preciso que você escolha", e o que o modelo escreve antes de refazer uma proposta não aparece.
- A conferir na medida: tempo até o primeiro texto (p50 e p95), `reasoning_tokens` por conversa, e se alguma proposta grande passa do teto da resposta, que agora inclui o raciocínio e em `dev` sobe de 4.000 para 8.000 tokens (`DEC-2956`).
- Documentação consultada: <https://docs.aws.amazon.com/bedrock/latest/userguide/claude-messages-adaptive-thinking.html> e <https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-anthropic-claude-haiku-5-5.md>.
