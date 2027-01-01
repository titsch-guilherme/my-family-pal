---
status: ativo
data: 2027-01-01
resumo: "Web: na volta da conexão, a execução e os resumos do treino leem até três vezes, como as outras telas (DIV-2807)"
pedido: 98-prompt/2027-01-01-treino-rele-ate-o-servico-responder.md
atualizado: 2027-01-01
---
# 2027-01-01 — O treino lê de novo até o serviço responder

- **Agente:** Claude Code (nuvem)
- **Objetivo:** fechar o achado da revisão do PR 1232 (`DIV-2807`).
- **O que foi feito:** `Opening` lê na volta da conexão, depois de 1 s e de mais 2 s, com a tela carregando. Depois da terceira, diz que não carregou. Pedir para iniciar um treino continua esperando a pessoa.
- **Receita e código de barras do PR 1222 em dev:** passaram no navegador, com o site em `12f4c32cf3` e conta de teste. A execução do treino sem conexão, no mesmo site, mostrava só "Não foi possível carregar" com "Continuar", que é a `DIV-2806`.
