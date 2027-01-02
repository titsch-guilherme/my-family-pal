---
status: ativo
data: 2027-01-02
resumo: "O assistente renomeia um treino só com o nome, e \"feito\" grava só as repetições num exercício sem carga"
pedido: 98-prompt/2027-01-02-renomear-treino-e-serie-sem-carga.md
---

# 2027-01-02: renomear o treino e a série sem carga

- O `UpdateWorkout` troca a lista inteira. No assistente, `exercises` ficou opcional (`OPTIONAL_PARAMS`), e o serviço completa com o `GetWorkout`. Reenviar a duração só quando `estimatedMinutesSource` é `manual`: sem ela, o serviço calcula de novo, e com ela, uma calculada viraria informada.
- O painel não diz se o exercício usa carga. O `logType` da biblioteca diz, pelo `exerciseId` que os apps já mandam.
- Com todas as séries do exercício feitas, o painel do Android fica na última, sem valores sugeridos (`contextOf`). "Mais uma" ou "fiz 10 com 30" trocava a última: o serviço agora pergunta se é uma a mais, como no site. `remainingSets` soma todos os exercícios e não basta: sem repetições no painel, na última série, ela já foi feita. Resta o exercício por tempo já completo, com outros por fazer, que o painel não distingue de um por fazer. O iPhone ainda não manda o treino ao assistente.
- A troca também acontecia quando o modelo mandava o `setIndex` de uma série feita, no celular e na web, e na web sem "Desfazer". Agora o serviço só aceita quando a mensagem, ou a pergunta que ela responde, fala de uma série já feita (`isOfSetDone`, em `logged-set.ts`). Pelo MCP não há as palavras da pessoa, e nada muda.
- Os dois casos que tinham sobrado foram feitos num PR seguinte. O contexto do treino ganhou `setDone`, opcional: o Android o manda, e sem ele o serviço continua deduzindo. O contrato não aceita campo desconhecido, então o serviço vai ao ar antes do app. Duas mudanças do mesmo item na mesma rodada se desfaziam, porque cada uma manda o item inteiro como era antes: a segunda volta ao modelo (`ONE_UPDATE`, em `turn.ts`).
