---
status: ativo
data: 2027-01-02
resumo: "Fechamento do 02 no web: 938 capturas refeitas e comparadas, e 23 specs de web e serviço implementadas"
pedido: 98-prompt/2027-01-02-fechamento-da-alimentacao.md
---

# 2027-01-02: fechamento da alimentação, parte do web

- **Só registro:** nenhum código mudou. O portão de fechamento mostrou que no web não falta função; faltava repetir a prova depois das últimas mudanças de protótipo e de código.
- **Jornadas:** suíte web do 02 em dev, 31 de 31, com o web publicado de `7548fc3234`.
- **Capturas:** as 938 do web refeitas, nos temas claro e escuro. As 884 que têm protótipo comparado ficaram com 95% ou mais, sem divergência localizada.
- **Registros:** a prova do web de 17 RFs a revalidar está pronta, mas não entra aqui. Num PR sem código, o portão cobra as três plataformas de cada registro que muda (DEC-933, DEC-2661), e Android e iPhone ainda não têm a prova. Ela entra junto com a deles. O `RF-ALI-DIARIO-020`, que já tem o Android, entra aqui.
- **Specs:** 13 do web e 10 do serviço passam a `implementada`, pela prova que `auditoria_dev.py specs` confere. As dos apps ficam para quando as jornadas deles passarem.
- **Lição:** `capturas.json` não tem trava, e capturar em paralelo perdeu cerca de dez registros. Conferir o que faltou depois da rodada e repetir.
