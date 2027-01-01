---
status: ativo
data: 2027-01-01
resumo: "No Android, sessão aberta sem token falha como rede, sem enviar o pedido (DIV-2778)"
pedido: 98-prompt/2027-01-01-sem-token-e-falha-de-rede.md
---

# 2027-01-01: sem token é falha de rede

- O pedido sem token não sai mais do aparelho quando a sessão está aberta. A falha é uma `IOException`, que o `safeCall` já entrega como falha de rede, e a abertura do app usa o que está guardado (`DIV-2210`).
- O teste foi visto falhar sem a correção.
- Os textos das recusas dos gatilhos ficam presos por um teste do serviço: os apps instalados os reconhecem.
- **Falta:** a jornada 01/01 do Android, na vez deste PR, e o mesmo conserto no web e no iPhone.
