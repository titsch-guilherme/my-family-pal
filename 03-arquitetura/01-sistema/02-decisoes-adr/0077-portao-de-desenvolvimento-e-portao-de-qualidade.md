---
id: ADR-0077
status: proposto
deriva_de: [ADR-0043, ADR-0044, ADR-0066, DEC-472, 06-qualidade/estrategia-de-testes/README.md, 06-qualidade/auditorias-de-desenvolvimento/README.md]
afeta: [06-qualidade/auditorias-de-desenvolvimento, 06-qualidade/estrategia-de-testes, 06-qualidade/validacoes, .github/PULL_REQUEST_TEMPLATE, AGENTS.md]
atualizado: 2026-12-16
---

# ADR-0077 — Portão de desenvolvimento para o PR entrar e portão de qualidade para concluir o requisito

Proposta, sem efeito até a aprovação do responsável. Nada do que está aqui mudou o comportamento do `gate`.

## Contexto

- Pedido do responsável em 2026-12-16: "precisamos separar os gates, o gate de desenvolvimento para o PR e outro de qualidade para finalizar o dev do requisito".
- No mesmo dia ele decidiu que um PR entra quando o portão dos requisitos que ele toca passa, e que o que sobrar é exceção pontual dele, registrada em DEC. A dívida do módulo inteiro fica fora do PR (`DEC-472`).
- Hoje o mesmo comando, `auditoria_dev.py gate`, tem dois modos (ADR-0044):
  - `--base origin/main`, usado no PR: limita a cobrança aos RFs que o diff toca;
  - `--fechamento`: cobra o módulo inteiro.
- O modo do PR ainda mistura duas coisas. Quando o diff cita um RF, ele cobra **tudo** daquele RF nos componentes afetados: casos de teste que nunca existiram, capturas de telas que o PR não mudou e cenários E2E a cobrir. Uma correção de poucas linhas herda a dívida inteira do requisito.
- O retrato de 2026-12-16 no modo `--fechamento` mostra o tamanho dessa dívida na `main`: 360 bloqueios no módulo 00, 735 no 01 e 1.432 no 03.

## Decisão proposta

Dois portões, com perguntas diferentes:

| | Portão de desenvolvimento | Portão de qualidade |
|---|---|---|
| Pergunta | Esta mudança está certa e não piorou nada? | Este requisito está pronto e provado? |
| Olha para | O que o PR mudou | O RF inteiro, em todas as camadas e plataformas |
| Quando | Antes de o PR entrar | Quando o RF é dado por concluído; pode levar vários PRs |
| Resultado | O PR pode ser mergeado | O RF passa a `implementado` e o registro a `verificado em dev` |
| Dívida antiga | Aparece como aviso | Bloqueia |
| Comando | `gate <modulo> --base origin/main` | `gate <modulo> --fechamento`, para o módulo ou para RFs escolhidos |

### O que cada portão cobra

| Assunto | Portão de desenvolvimento (PR) | Portão de qualidade (RF) |
|---|---|---|
| Suítes | As dos componentes que o PR muda rodaram no código atual e passaram | Todas as suítes dos componentes do RF |
| Testes do RF | O comportamento que o PR cria ou muda tem teste que cita o RF. Correção de defeito traz um teste que falhava antes | Cada caso da tabela de casos de teste tem teste passando na camada declarada, em cada plataforma |
| Registro de validação | Nenhum registro fica quebrado ou a revalidar **por causa deste PR** | Registro sem erro, base fechada e execução em dev registrada |
| Spec | O RF que o PR implementa tem spec do componente | Specs `implementada` em todos os componentes |
| Capturas e aderência | Só das telas que o PR altera: captura nova, aderência de 95% ou exceção, sem divergência localizada | Todas as telas e estados do RF, com capturas atuais |
| E2E | As jornadas existentes que passam pelo que mudou foram executadas, e o resultado está no PR | Cada cenário coberto, ou não coberto com motivo aceito |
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
- Se aprovada, a mudança da ferramenta, do README da auditoria, da estratégia de testes (§4), dos templates de PR e do `AGENTS.md` vai num PR próprio. Até lá vale o `gate` atual com a `DEC-472`.

## Alternativas

- **Manter um portão com dois modos, como hoje.** Não resolve: o modo do PR continua cobrando a dívida do RF citado.
- **Comparar o total de bloqueios do PR com o da `main` e só exigir que não suba.** É simples, mas aceita trocar um bloqueio por outro e obriga a rodar tudo duas vezes.
- **Cobrar a qualidade só por módulo.** Adia a prova para o fim e deixa requisitos prontos presos aos que não estão.

## Perguntas em aberto

1. **Um cenário "não coberto, com motivo" bloqueia o portão de qualidade?** Recomendação: não bloqueia se o motivo é da lista fechada da matriz E2E; "a cobrir" bloqueia. Os motivos aparecem no relatório.
2. **Quem dá exceção e onde ela fica?** Recomendação: só o responsável, numa mensagem ou cartão dele. Fica numa DEC que diz o RF, o bloqueio e até quando vale, e é citada no PR.
3. **O portão de qualidade é por RF ou por capacidade?** Recomendação: por RF, com o relatório somando por capacidade e por módulo.
4. **Um PR que só corrige defeito em código já entregue precisa do portão de requisitos (`pronto`, regra 20 do `AGENTS.md`)?** Recomendação: não, se a correção não muda o comportamento descrito no RF. Se muda o RF, a regra ou a tela, precisa.
5. **O E2E do PR precisa passar ou só ser executado e reportado?** Recomendação: precisa passar, salvo falha que já existia na `main`, reportada com evidência.
