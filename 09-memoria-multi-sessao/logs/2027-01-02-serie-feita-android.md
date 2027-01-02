---
status: ativo
data: 2027-01-02
resumo: "No modo treino, o Android manda setDone: se a série mostrada no painel já foi feita"
pedido: 98-prompt/2027-01-02-serie-feita-android.md
---

# 2027-01-02: a série feita, no Android

- Com todas as séries do exercício feitas, o painel continua na última. Sem carga nem repetições sugeridas, o serviço deduzia que ela estava feita; num exercício por tempo, não dava para saber. Agora o Android manda `setDone` (DEC-2952).
- O contrato recusa campo desconhecido: o app só pode mandar o campo depois de o serviço que o aceita (PR 1307) estar no ar. Vale também para prod: o serviço vai antes do app.
- O web ganha o campo num PR próprio. Sem o campo, o serviço continua a deduzir.
- As jornadas 04/04 e 04/09 passaram no Android contra `dev`, com o app de `c9189f5700`, e estão em `06-qualidade/validacoes` (RF-IA-TREINO-001 a 004 e 006 a 008).
