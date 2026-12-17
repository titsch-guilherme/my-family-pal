---
id: ADR-0077
status: aprovado
deriva_de: [ADR-0043, ADR-0044, ADR-0066, DEC-472, 06-qualidade/estrategia-de-testes/README.md, 06-qualidade/auditorias-de-desenvolvimento/README.md]
afeta: [06-qualidade/auditorias-de-desenvolvimento, 06-qualidade/estrategia-de-testes, 06-qualidade/validacoes, .github/PULL_REQUEST_TEMPLATE, AGENTS.md]
atualizado: 2026-12-17
---

# ADR-0077 — Portão de desenvolvimento para o PR entrar e portão de qualidade para concluir o requisito

O responsável aprovou a separação em 2026-12-16, na rodada [dois portões](../../../08-governanca/atas-e-decisoes/revisoes/2026-12-16-dois-portoes/decisoes.json), e respondeu às cinco perguntas. Em duas a resposta foi diferente da proposta, e o texto abaixo já segue o que ele escreveu. Em 2026-12-17 ele fechou os pontos que faltavam (seção "Respostas do responsável"); o efeito da dívida antiga do RF tocado, pergunta D1 da rodada [portões e casos sem E2E](../../../08-governanca/atas-e-decisoes/revisoes/2026-12-17-portoes-e-casos-sem-e2e/itens.json), foi decidido na ausência dele e espera a revisão dele (`DEC-481`). Ele aprovou a rodada em 2026-12-17, em palavras ("revisao de Portões e casos sem E2E aprovada"), sem dizer qual das duas opções da D1 escolhe. A separação dos dois portões na ferramenta ainda não foi implementada; até lá vale o `gate` atual.

## Contexto

- Pedido do responsável em 2026-12-16: "precisamos separar os gates, o gate de desenvolvimento para o PR e outro de qualidade para finalizar o dev do requisito".
- No mesmo dia ele decidiu que um PR entra quando o portão dos requisitos que ele toca passa, e que o que sobrar é exceção pontual dele, registrada em DEC. A dívida do módulo inteiro fica fora do PR (`DEC-472`).
- Hoje o mesmo comando, `auditoria_dev.py gate`, tem dois modos (ADR-0044):
  - `--base origin/main`, usado no PR: limita a cobrança aos RFs que o diff toca;
  - `--fechamento`: cobra o módulo inteiro.
- O modo do PR ainda mistura duas coisas. Quando o diff cita um RF, ele cobra **tudo** daquele RF nos componentes afetados: casos de teste que nunca existiram, capturas de telas que o PR não mudou e cenários E2E a cobrir. Uma correção de poucas linhas herda a dívida inteira do requisito.
- O retrato de 2026-12-16 no modo `--fechamento` mostra o tamanho dessa dívida na `main`: 360 bloqueios no módulo 00, 735 no 01 e 1.432 no 03.

## Decisão

Dois portões, com perguntas diferentes:

| | Portão de desenvolvimento | Portão de qualidade |
|---|---|---|
| Pergunta | Esta mudança está certa e não piorou nada? | Este requisito está pronto e provado? |
| Olha para | O que o PR mudou | O RF inteiro, em todas as camadas e plataformas |
| Quando | Antes de o PR entrar | Quando o RF é dado por concluído; pode levar vários PRs |
| Resultado | O PR pode ser mergeado | O RF passa a `implementado` e o registro a `verificado em dev` |
| Dívida antiga | A de RF não tocado aparece como aviso. A do RF tocado também é aviso, e fica com dono: quem mexeu nele (item 9, a revisar) | Bloqueia |
| Comando | `gate <modulo> --base origin/main` | `gate <modulo> --fechamento`, para o módulo ou para RFs escolhidos |

### O que cada portão cobra

| Assunto | Portão de desenvolvimento (PR) | Portão de qualidade (RF) |
|---|---|---|
| Suítes | As dos componentes que o PR muda rodaram no código atual e passaram | Todas as suítes dos componentes do RF |
| Testes do RF | O comportamento que o PR cria ou muda tem teste que cita o RF. Correção de defeito traz um teste que falhava antes | Cada caso da tabela de casos de teste tem teste passando na camada declarada, em cada plataforma. Caso que não existe numa plataforma fica "não se aplica", com o motivo |
| Registro de validação | Nenhum registro fica quebrado ou a revalidar **por causa deste PR** | Registro sem erro, base fechada e execução em dev registrada |
| Requisito | O portão de requisitos vale também para o PR que corrige defeito: a correção é planejada para atender o RF. Ele cobra só os RFs tocados | RF aprovado |
| Spec | O RF que o PR implementa tem spec do componente | Specs `implementada` em todos os componentes |
| Capturas e aderência | Só das telas que o PR altera: captura nova, aderência de 95% ou exceção, sem divergência localizada | Todas as telas e estados do RF, com capturas atuais |
| E2E | As jornadas existentes que passam pelo que mudou foram executadas e passaram, salvo falha que já existia na `main`, reportada com evidência | Cada caso planejado para E2E coberto. O que o E2E não cobre sai do E2E na tabela de casos de teste e passa para a camada que o cobre; nenhum caso fica sem cobertura em nenhuma plataforma em que ele existe |
| Repositório | Caixa preta (`ADR-0066`), `verificar_merge.py` e CI verdes | Não repete |
| Decisões citadas | As entradas da `config.json` que o PR cria ou muda citam decisão vigente | Todas as entradas do módulo citam decisão vigente |

No web, o E2E roda contra o app publicado em dev. Se o PR muda o próprio web-app ou um serviço, a jornada só prova a mudança depois do deploy. Nesse caso o PR diz "aguardando deploy", como já prevê a estratégia de testes, e o resultado é registrado depois.

### Para onde vai cada bloqueio de hoje

Contagem no modo `--fechamento`, na `main` de 2026-12-16. A coluna "Desenvolvimento" diz quando o bloqueio também vale para um PR.

| Bloqueio do `gate` | 00 | 01 | 03 | Desenvolvimento (PR) | Qualidade (RF) |
|---|---|---|---|---|---|
| Suíte sem resultado, vazia, velha ou com falha | 2 | 2 | 2 | Sim, nos componentes que o PR muda | Sim |
| Teste que cita o RF falhando | 0 | 0 | 0 | Sim | Sim |
| Entrada do pacote mudou sem classe | 0 | 0 | 0 | Sim, se foi o PR que mudou | Sim |
| Decisão citada que não está vigente | 3 | 0 | 0 | Só nas entradas que o PR cria ou muda | Sim |
| Registro de validação ausente ou com erro | 0 | 9 | 0 | Só se foi o PR que quebrou, ou se ele implementa o RF | Sim |
| RF a revalidar | 14 | 25 | 2 | Só se a mudança da base veio do PR | Sim |
| Nenhum teste do componente cita o RF | 3 | 25 | 0 | Sim, para o RF que o PR implementa ou corrige | Sim |
| Cenário sem teste ligado | 9 | 18 | 0 | Só o cenário que o PR cria ou muda | Sim |
| Caso sem teste unitário ou mockado | 82 | 139 | 470 | Só o caso que o PR cria ou muda | Sim |
| Caso sem teste de screenshot | 84 | 73 | 200 | Só nas telas que o PR altera | Sim |
| Caso sem teste E2E | 22 | 54 | 362 | Não. Cobra executar as jornadas que já existem | Sim |
| Captura que falta, velha ou sem comparação | 57 | 211 | 341 | Só nas telas que o PR altera | Sim |
| Aderência abaixo de 95%, divergência localizada ou exceção perdida | 0 | 0 | 0 | Só nas telas que o PR altera | Sim |
| Resumo por RF do fechamento (specs, registro, status) | 84 | 179 | 55 | Não | Sim |
| **Total** | **360** | **735** | **1.432** | | |

Zero em aderência não quer dizer que todas as telas estão aderentes: a captura velha é barrada antes de a nota ser olhada.

## Consequências

- Um PR pequeno deixa de herdar a dívida do requisito que ele cita. Em troca, "o PR entrou" deixa de sugerir que o requisito está pronto.
- A dívida continua visível: o portão do PR passa a imprimir, como aviso, quantos bloqueios de qualidade o RF ainda tem.
- A ferramenta precisa aprender a separar o que o PR causou do que já existia. Hoje ela mede a idade da captura pela pasta inteira do app, então qualquer mudança no app envelhece todas as capturas. A implementação terá de ligar arquivos a telas, e enquanto isso não existir a lista de telas alteradas é declarada no PR e conferida na revisão.
- O comando `pronto` só sabe cobrar o módulo inteiro. Ele precisa aceitar uma lista de RFs, para a correção de defeito.
- A mudança da ferramenta, do README da auditoria, da estratégia de testes (§4), dos templates de PR e do `AGENTS.md` vai num PR próprio. Até lá vale o `gate` atual com a `DEC-472`.

## Alternativas

- **Manter um portão com dois modos, como hoje.** Não resolve: o modo do PR continua cobrando a dívida do RF citado.
- **Comparar o total de bloqueios do PR com o da `main` e só exigir que não suba.** É simples, mas aceita trocar um bloqueio por outro e obriga a rodar tudo duas vezes.
- **Cobrar a qualidade só por módulo.** Adia a prova para o fim e deixa requisitos prontos presos aos que não estão.

## Respostas do responsável

Rodada de 2026-12-16. As frases entre aspas são dele.

1. **Cenário que o E2E não cobre:** "Um cenario nao coberto deve mudar o teste case planejado para nao cobrir mais com E2E e definir qual camada cobre no lugar, nenhum test case fica com 0 de cobertura". A proposta de aceitar "não coberto, com motivo" foi recusada. A lista fechada de motivos da matriz E2E (`ADR-0066`, decisão 7) deixa de bastar: o caso muda de camada na tabela de casos de teste, e o portão de qualidade cobra o teste nessa camada.
2. **Exceção:** só o responsável dá, numa mensagem ou cartão dele. Fica numa DEC que diz o RF, o bloqueio e até quando vale, e é citada no PR.
3. **Unidade do portão de qualidade:** por RF, com o relatório somando por capacidade e por módulo.
4. **PR que corrige defeito em código já entregue:** "uma vez que encosta no codigo é responsavel por ele, quando planejamento do defeito for feito, deve ser feito de forma a atender o RF". A proposta de dispensar o portão de requisitos (`pronto`, regra 20 do `AGENTS.md`) foi recusada.
5. **E2E do PR:** precisa passar, salvo falha que já existia na `main`, reportada com evidência.

Respostas de 2026-12-17, às sugestões feitas na conversa do projeto ("2. ok"):

6. **"Cobertura 0" vale por plataforma:** um caso coberto no Android e sem teste no iOS conta como sem cobertura no iOS.
7. **Caso que não existe numa plataforma:** conta como "não se aplica", com o motivo escrito na tabela de casos de teste.
8. **Portão de requisitos na correção de defeito:** cobra só os RFs tocados.
9. **Dívida antiga do RF tocado:** fica com quem mexeu nele. O responsável aceitou essa frase, mas não escolheu o efeito dela no PR. **Decidido na ausência dele, por recomendação, e a revisar por ele (`DEC-481`):** a dívida só tem dono. O PR entra se não criar nem piorar nada, e quem mexeu responde pelo RF até o portão de qualidade. A alternativa é a dívida bloquear o PR, com exceção dele caso a caso. **Até ele confirmar, o `gate` continua com a alternativa:** bloqueia, e só uma exceção dele libera.
