---
status: ativo
data: 2027-01-01
resumo: "No web, o treino do painel que acabou em outro lugar dá o aviso de treino mudado, e não um falso 'registrada' (DIV-2812)"
pedido: 98-prompt/2027-01-01-treino-do-painel-que-acabou.md
---

# 2027-01-01: o treino do painel que acabou em outro lugar

- `workout-session.ts` do `api-agente`: a sessão do painel que o serviço não tem só é tratada como "do aparelho" quando o pedido vem do Android ou do iPhone (`X-Client-Platform`). No web, é treino mudado: o aviso sai pelo serviço e nada é gravado.
- Com outro treino aberto no lugar, também: compara a sessão do painel, e não só a revisão.
- Os testes de "sessão que mora no aparelho" passaram a dizer que o pedido vem do Android. Antes vinham como web, e por isso não viam o defeito.
- O contrato, o prompt e as telas não mudam.
- **Falta:** depois do deploy, repetir em `dev`, no web, os dois casos com o modelo real (esperado: 0 de 9 com falso registro).
