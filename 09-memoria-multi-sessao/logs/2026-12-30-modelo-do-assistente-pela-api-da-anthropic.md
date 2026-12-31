---
status: ativo
resumo: "Modelo do assistente pela API da Anthropic (ADR-0095, DEC-2530): respondendo em dev com o modelo real; avaliação feita e correções em PR"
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
- **Falta, depois do deploy das correções:** rodar de novo os itens 04, 05, 06 e 08 e, com o `problem` do registro, decidir se a resposta inválida merece nova tentativa.
- O chamado 179807689300459, na AWS, segue sem resposta desde 2026-12-28.
