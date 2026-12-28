---
status: ativo
data: 2026-12-28
resumo: "Limite de pedidos da API por ambiente: dev a 100/s e rajada de 200, prod igual"
pedido: 98-prompt/2026-12-28-limite-de-pedidos-da-api.md
atualizado: 2026-12-28
---
# 2026-12-28: limite de pedidos da API

- **Neste PR:** `api.throttle` em `codigo/infra/envs/`, com dev a 100 por segundo e rajada de 200, e `prod` nos 20 e 50 de antes (`DEC-2439`, proposta: o PR só entra com o sim do Guilherme, que em 2026-12-27 confirmou manter 20 e 50, na `DIV-2125`).
- **Quem tenta de novo depois de um 429 do gateway:** os comandos, nos três apps, até três vezes (`DIV-2125`). As leituras só se repetem no web. No Android e no iPhone, uma leitura recusada vira erro na tela; não foi mudado aqui.
- **Sem medida:** a nuvem não tem acesso à AWS. O limite de 400 execuções simultâneas é o registrado em 2026-12-15 (`PQ-345`), e não se sabe quantos pedidos por segundo `prod` recebe hoje. A documentação da AWS não diz se o limite padrão do estágio é um só ou um por rota.
