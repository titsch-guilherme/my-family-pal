---
status: ativo
data: 2027-01-01
resumo: "No Android, o convite aberto volta a pedir o login quando a sessão termina, sem dizer a família de quem saiu (DIV-2773)"
pedido: 98-prompt/2027-01-01-convite-quando-a-sessao-termina-android.md
---

# 2027-01-01: convite quando a sessão termina, no Android

- `InviteViewModel` acompanha o fim da sessão e lê o convite de novo; uma leitura da conta anterior ainda a caminho é cancelada. Entrar já lia de novo, por isso só o fim é acompanhado: com os dois, o aceite automático correria duas vezes.
- A pergunta de confirmação aberta, que também diz o nome da família, fecha junto.
- Os três testes novos falham sem a mudança.
- **Falta:** conferir o mesmo no web e no iPhone.
