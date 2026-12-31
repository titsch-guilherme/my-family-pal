---
status: ativo
resumo: "Modelo do assistente pela API da Anthropic (ADR-0095, DEC-2530): respondendo em dev com o modelo real; jornadas web 01 a 04 passam; idioma e buscas menores (DEC-2534) conferidos em dev; DEC-2535 (nome junto com o id do alimento) conferida; falta conferir a DEC-2536 (o mesmo nos exercícios)"
---
# 2026-12-30: Modelo do assistente pela API da Anthropic

- A AWS não libera nenhum modelo do Bedrock para a `mfp-dev` (`Error 002`). O filtro (`ApplyGuardrail`) funciona na mesma conta.
- **PR 1027 (na main):** adaptador da Messages API, filtro chamado à parte, acesso pela identidade da função (sem chave) e a infraestrutura dos dois provedores.
- **PR que liga em `dev`:** os ids da conta da Anthropic em `envs/dev.ts` e os dois achados leves da revisão do 1027. A recusa da AWS ao pedir a identidade não é mais repetida, e o texto que o filtro segurou conta no teto da família.
- **Conferido em 2026-12-30:** a regra da Anthropic recusa a identidade do administrador da conta, com o motivo `match_subject_prefix`.
- **Provado em `dev` em 2026-12-30, 23:55 UTC, com o PR 1048 no ar:** troca da identidade com a role do chat, resposta em partes e filtro (um pedido para mostrar as instruções foi barrado na entrada, `reason: filtered`).
- **Tempo:** primeiro texto entre 1,9 e 3,5 s, e 6,2 s na primeira chamada. Resposta inteira entre 2 e 8 s.
- **Custo:** ferramentas e instruções somam 41,6 mil tokens. Pedido com o cache frio, cerca de US$ 0,006; com o cache quente, de US$ 0,0005 a 0,004. Todos os testes juntos custaram cerca de US$ 0,04.
- **Roteiro (8 pedidos, contas de teste apagadas no fim):** as garantias foram cumpridas em todos, conferidas nos serviços. As expectativas do 01, 02, 03, 07 e 08 foram atendidas. Na 04, a primeira proposta falhou (`no_answer`) e a segunda trouxe três dias com dois treinos diferentes. Na 05, uma execução escolheu arroz e feijão crus e a outra pediu para escolher o arroz. A 06 foi cortada pelo limite de tokens antes de responder.
- **PR das correções:** limite de tokens sem as ferramentas e instruções (DEC-2532); texto intermediário só no idioma da pessoa (saía em inglês); alimento pronto em vez de cru; o modelo não desmente mais o que ele mesmo fez na mensagem anterior; motivo da resposta inválida no registro (`problem`).
- **Repetição em `dev` com o PR 1052 no ar (2026-12-31, 01:02 a 01:05 UTC):** nenhum pedido foi cortado com o cache frio. Itens 06 e 08: como esperado (a Lia não foi removida; série registrada, sessão não salva sem o toque). Item 05: arroz e feijão cozidos nas duas vezes, mas numa delas "almocei" virou "Lanche da noite", pela hora. Item 04: a primeira proposta falhou, com `problem: arguments_max_tokens` no registro, e a segunda foi salva. O texto antes e entre as ferramentas ainda saiu em inglês.
- **Correções dessa rodada (a conferir em `dev` depois do deploy):** até 4.000 tokens de saída por resposta (DEC-2533), a refeição dita pelo verbo e o idioma dito no próprio idioma, no fim do contexto.
- **Conferência em `dev` com o PR 1054 no ar (2026-12-31, 03:43 UTC, itens 04 e 05, três vezes cada):** o plano de três treinos saiu inteiro nas três, com a maior resposta em 12,4 s; numa delas, só depois de "pode montar". "Almocei" virou "Almoço" na única que chegou ao cartão: as outras duas foram cortadas, uma por `inputTokens` e uma por `toolCalls`. O inglês continua depois das buscas, em quatro de seis pedidos.
- **Ambiguidade ("comi um iogurte", "comi queijo no lanche"):** a pergunta sempre é escrita, mas sem os botões que o C07 do RF-IA-REGISTRO-001 pede.
- **PR seguinte (DEC-2534):** os botões pedidos no mesmo passo da pergunta, buscas com menos campos para o modelo, busca do alimento já pronto na primeira vez, a quantidade dita sempre enviada, e a medida de cozinha que o alimento não tem fica na porção padrão, sem peso inventado e o idioma repetido depois de cada rodada de ferramentas.
- **Conferência em `dev` com o PR 1056 no ar (2026-12-31, 04:55 UTC, três rodadas):** nenhum texto em inglês e nenhuma refeição cortada; "almocei" virou "Almoço" nas quatro vezes que chegaram ao cartão, e "2 xícaras de arroz" registrou 2 xícaras nas três. Restou:
  - numa rodada do item 05, o cartão trouxe outro arroz, com 1 g, no lugar do feijão;
  - numa do item 04, o modelo usou um exercício que não existe e o pedido acabou em "tentativas"; "pode montar" resolveu. Em outra, inventou um e se corrigiu;
  - pergunta sem botões em 2 de 3 "comi um iogurte", e "queijo" dado como não encontrado em 1 de 3. Com as opções pedidas, os botões vieram nas três, sempre depois de uma recusa por rótulo longo.
- **PR seguinte (DEC-2535):** nome do alimento conferido com o id, ids inventados ditos um a um na recusa, medida aceita pelo nome que a busca mostra, rótulo longo cortado em vez de recusado e buscar antes de perguntar.
- **Conferência em `dev` com o PR 1061 no ar (2026-12-31, 05:41 a 05:43 UTC):**
  - refeições: 8 de 8 cartões de refeição com vários itens certos; em 2 deles a conferência ou o id recusou a primeira proposta e o modelo acertou na segunda. O texto do item 05 parou na pergunta de escolha nas três rodadas;
  - botões em 8 de 9 perguntas; numa do item 05, arroz e feijão vieram misturados nos mesmos botões. Carne moída oferecida crua;
  - planos: 3 de 3 saíram sem "pode montar"; um trouxe "Supino reto com barra" onde o texto dizia halteres.
- **PR seguinte (DEC-2536):** nome do exercício conferido com o id, uma pergunta por alimento e nenhuma opção crua.
- **Conferência em `dev` com o PR 1064 no ar (2026-12-31, 06:33 UTC, quatro rodadas de planos e três de refeições):**
  - planos com halteres e banco: 4 de 4 saíram só com esse equipamento, e nenhuma correção foi gasta com o nome do exercício. O pedido de `synonyms` no contrato de `GetExercise` fica sem motivo por ora;
  - plano para academia completa, pedido novo nesta avaliação: 0 de 4, com aviso de tentativas também depois de dois "pode montar";
  - refeições: 6 de 6 cartões certos, 3 deles depois de uma recusa; uma pergunta por alimento e nenhuma opção crua. Uma pergunta, em 4, veio sem botões.
- **PR seguinte (DEC-2537):** os exercícios essenciais numa busca só, antes de montar o plano.
- **Jornadas web `04-assistente-ia` em `dev` (2026-12-31):** `02-cartoes-de-visualizacao` passou às 01:04 UTC (encerra as DEC-1542 e DEC-2455) e `03-conectar-outra-ia` às 01:07 UTC.
- **Jornadas web em `dev` com o modelo real (2026-12-31, 00:26 UTC):** `01-conversar-e-confirmar` passou. `04-modo-treino` passou numa cópia temporária que recarregava a tela nos dois pontos com defeito, corrigidos neste PR: o serviço nunca dizia "Salvando…", e o painel não lia a sessão depois de uma série dita na conversa; a tela de treinos oferecia iniciar o treino que o painel já tinha começado. Com o PR 1053 em `dev`, as quatro jornadas da pasta passaram sem adaptação (2026-12-31, 02:20 UTC). Custo estimado: US$ 0,01 a 0,02 por rodada das duas (3 pedidos na `04`).
- **As jornadas `01` e `04` e a matriz de cobertura do módulo** entram no mesmo PR das correções da DEC-2533. A rodada em `dev` foi antes do deploy dessas correções, que elas não exercitam.
- **Fica de fora:** o C03 do RF-IA-TREINO-002 pede alvos de 56 por 56, e o componente aprovado depois, a pedido do responsável, usa 44, 48 e 56 (também a RNF-AGENTE-USAB-001). O texto do RF e da RN-IA-TREINO-004 vai para a próxima rodada, junto com a ressalva da DEC-2532 no ADR-0063.
- O chamado 179807689300459, na AWS, segue sem resposta desde 2026-12-28.
