# 2026-12-27 — Cardápio passo a passo e ingredientes no diário

Mensagem do Guilherme no chat do projeto (12:48 UTC):

> quero fazer uma mudança na parte de cardapio e diario
> Quando faço o log de uma refeiçao ou alimento composto quero os ingredientes que o compoe no diario e não só a porçao
>
> Quando for fazer o log de uma refeição que tem alimentos flexiveis quero fazer o ajuste nas quantidades de cada ingrediente flexivel por uma progressbar(com visual compacto) diretamente no log
>
> Ao ajustar refeiçao do cardápio quero ver o impacto nas calorias do dia para a pessoa sendo ajustada, e quero fazer o ajuste por pogressbar também
>
> E o principal, adicionar uma nova feature na geração de cardápio, para gerar o cardapio fazer de uma forma como um "wizard" em que com o auxilio do app possa escolher as refeiçoes de cada periodo, dia a dia, e ele automaticamente calcula as proporcoes
> hoje a geraçao de cardápio sempre altera a porção, para refeições com alimentos flexiveis em vez de ajustar a porção o gerador do cardápio altere a quantidade dos alimentos flexiveis e o log seja por ingredientes no diario
> combinando com a visualização do log dentro do diario com a visão dos ingredientes
> O botão de "gerar cardapio" atual vira um atalho para pular o wizard

Tarefa passada pelo coordenador: uma rodada de requisitos, casos de teste, protótipos e ADR, para o Guilherme aprovar antes de qualquer código. Faixa 2360 a 2379.

Resposta do Guilherme à r33 (13:18 UTC), com o `decisoes.json` exportado (cópia em `10-revisoes-de-requisitos/02-alimentacao/revisoes/2026-12-27-r33/decisoes.json`):

> ALI-P-61: no caso do diário é possivel sim, eu posso não ter um ingrediente e nao ter usado no dia, nao deve impactar o cardapio, apenas o log no diario
>
> ALI-P-62: ao passar no dia adicionar uma "copiar do dia anterior" para copiar no almoco a refeição que foi feita na janta pr exemplo, no primeiro dia ele pega do cardapio anterior se houver
>
> Tela Cardápio: No "gerando" vamos melhorar a UX usando o mesmo conceito de animação do onboarding, e também vamos fazer uma visão como no "The Sims" que tinha exibia varias frazes do que estava sendo feito para dar a sensação de progresso

Guilherme, no chat do projeto (16:11 UTC):

> O diário ainda mostra o "comi o planejado"  mesmo quando já há logs no dia, esse botão não deveria estar visível, apenas quando não tem log nenhum naquela refeição
>
> Faça junto com as mudanças do diário e cardápio em andamento

Guilherme, nesta thread (16:14 UTC):

> No cardápio coloque uma ação para limpar  o planejamento do dia, e outro para descartar o cardápio como um todo

Guilherme, nesta thread (16:20 UTC):

> R35 aprovado
