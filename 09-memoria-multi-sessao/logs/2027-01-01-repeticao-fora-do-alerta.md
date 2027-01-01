---
status: ativo
data: 2027-01-01
resumo: "A repetição que o serviço evita não conta como bloqueio da pessoa no alerta do backoffice (DIV-2815)"
pedido: 98-prompt/2027-01-01-repeticao-fora-do-alerta.md
---

# 2027-01-01: a repetição evitada não é bloqueio da pessoa

- `made_before` saía como `tool.blocked`, e três em dez minutos abrem o alerta "Bloqueios do assistente" (ADR-0072 §4). Agora sai como `tool.repeated`, que `watchRequest` não soma.
- O painel do CloudWatch "Falhas, recusas e limites" mostra os dois.
- `repeated` (a mesma chamada duas vezes no mesmo pedido) segue como bloqueio, como antes.
