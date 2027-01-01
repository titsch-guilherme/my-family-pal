---
status: ativo
data: 2027-01-01
resumo: "Web: nada da família anterior fica na memória da página ao trocar de família; regra R8 para módulos novos (DIV-2772)"
pedido: 98-prompt/2027-01-01-limpar-ao-trocar-de-familia-web.md
atualizado: 2027-01-01
---
# 2027-01-01 — Nada da família anterior depois da troca (web)

- **Agente:** Claude Code (nuvem)
- **Objetivo:** provar e corrigir, no web, o lado da `DIV-2772`: dados da família ou da conta anterior que apareciam depois da troca.

## O que foi feito

- Teste do app inteiro, com todos os módulos de verdade e um servidor de mentira: troca de família pelo convite, troca noutra aba, saída por outro aparelho, remoção por outra pessoa, troca de conta pelo convite, volta da página de login sem entrar e o botão voltar do navegador nos dois casos do convite. Antes da correção, falhavam os cinco casos de troca de família; os de conta passavam.
- Toda leitura do contexto (`readMyContext`, em `@mfp/web-networking`) diz à página de qual família é a pessoa. A casca (`watchFamily`) descarta as leituras e avisa os módulos quando ela muda, seja qual for o módulo que leu primeiro.
- Troca feita em outra aba ou aparelho: as telas recomeçam, porque o que têm em estado é da família anterior. Troca feita nesta página (convite, criar, sair): a tela que a faz continua.
- Cada armazenamento do navegador diz de qual família é (`mfp.family`), e só se apaga o que é de outra: a aba antiga não apaga o que a nova já guardou.
- Uma leitura atrasada, pedida antes da troca ou de uma projeção ainda atrasada (30 s), não conta como troca. O que está só no cache também não (segunda passada da revisão).
- O que cada módulo guarda na memória da página sai pelo mesmo aviso (`onFamilyForgotten`).
- Regra R8 da checagem de arquitetura: módulo que guarda algo na memória da página se registra no aviso ou entra, com o motivo, na lista de exceções.
- "Ajustar", na meta sugerida, só usa a sugestão do mesmo membro: o histórico do navegador a guardava de uma conta para outra.
- Os três casos que a revisão do PR 1178 achou no Android foram conferidos no web e não existem aqui: "Trocar senha" abaixo do convite volta vazia, "Criar sua família" não diz a família que a pessoa anterior deixou, e o aviso "já está em outra família" sai da tela quando a sessão termina, também com a pergunta aberta. Ficaram no teste.

## Limites

- A primeira versão só percebia a troca pelo módulo Família, apagava o armazenamento das duas abas e deixava a conversa aberta na tela. Achados da revisão do PR 1180.
- A troca feita noutra aba ou noutro aparelho só é percebida na leitura seguinte do contexto.
- A R8 olha o nome da variável no topo do arquivo; memória escondida dentro de um objeto ou de uma função passa por ela. O teste do app inteiro cobre o que aparece na tela.
- PR 1180. Parte do PR 1165 e entra depois dele. O PR 1168 traz as mesmas linhas no Calendário, de propósito, e os dois se juntam sem conflito. O PR 1178 (Android) também escreve a `DIV-2772`: quem entrar por último junta as duas linhas.
- Jornadas web 01/01 e 01/03 contra dev, antes do merge, com o web-app da branch servido na nuvem: passaram na primeira tentativa (12:31 UTC). Elas não abrem uma segunda aba da mesma pessoa: esse caso só tem o teste do app inteiro.
