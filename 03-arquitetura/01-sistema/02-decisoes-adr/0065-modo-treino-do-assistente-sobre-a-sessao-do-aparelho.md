---
id: ADR-0065
status: aprovado
deriva_de: [10-revisoes-de-requisitos/04-assistente-ia/revisoes/2026-12-12-r01/decisoes.json, 01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino, ADR-0038, ADR-0039, ADR-0042, ADR-0056, 03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-saude-exercicios.md]
afeta: [api-agente, app-android, app-ios, web-app, codigo/contratos/agent]
atualizado: 2026-12-13
aprovado_em: 2026-12-13   # revisão holística (04-assistente-ia)
---

# ADR-0065 — Modo treino do assistente: o painel é do app e a sessão é a do aparelho

## Contexto

Pedido do responsável na rodada r01 do módulo 04 (2026-12-13): um modo do assistente para acompanhar o treino em andamento, tirar dúvida do exercício, registrar a execução e finalizar o treino, com um componente visual próprio, fácil de usar na academia, onde a pessoa não está olhando para o celular o tempo todo.

O módulo 03 já decidiu onde a sessão de treino vive (ADR-0038): nos apps, **no aparelho**, e ela só chega ao serviço ao concluir; no web-app, no serviço, série a série. Academia costuma ter sinal ruim, e o assistente exige conexão (ADR-0042). Se cada série registrada passasse pelo modelo, o treino dependeria da rede, demoraria e custaria tokens em toda série.

## Decisão (proposta)

1. **O painel do treino é um componente do app**, não uma mensagem do assistente. Ele fica fixo acima do campo de mensagem enquanto o modo está aberto e lê a **mesma sessão** que a tela `ExecucaoTreino`: a do aparelho nos apps, a do serviço no web.

2. **Tocar no painel não chama o modelo.** Registrar série, ajustar valores, descanso, pular exercício e concluir são ações do app sobre a sessão, com as regras do módulo 03. Funcionam sem rede nos apps e não contam no uso do assistente.

3. **Falar ou escrever chama o modelo, que propõe; o app aplica.** O pedido vai com um retrato curto da sessão (`sessionContext`: exercício e série atuais, alvos, o que falta, número de revisão). O modelo usa as mesmas ferramentas do catálogo (`log_workout_set`, `finish_workout_session`, `discard_workout_session`). O executor valida e escolhe o destino:

| Onde a sessão vive | O que o executor faz |
|---|---|
| No serviço (web) | Chama o command do `servico-saude`, como qualquer ferramenta |
| No aparelho (apps) | Devolve no fluxo de eventos uma parte `session_action`, validada pelo schema do command e presa ao número de revisão da sessão. O app aplica na sessão local e mostra a linha de resultado com "Desfazer" |

4. **Se a sessão mudou no meio** (a pessoa tocou no painel enquanto o modelo respondia), o número de revisão não bate, o app não aplica e a conversa mostra que nada foi registrado.

5. **Concluir e descartar passam pelo mesmo caminho da tela.** Nos apps, o app envia a sessão inteira por `CMD-FinishWorkoutSession`; sem rede, ela fica "Não sincronizada" e sobe depois (`RN-SAU-EXECUCAO-010`). O cartão de resumo é montado com a resposta do command.

6. **O retrato da sessão é mínimo:** nomes de exercícios, séries e cargas da sessão atual. Não vai histórico, e nada do retrato entra em log (`RNF-AGENTE-PRIV-002`).

7. **Segundo plano e tela:** o modo treino mantém a tela acesa. O que acontece com o app em segundo plano continua sendo o do ADR-0039, porque a sessão é a mesma.

8. **Dúvidas de exercício** são consultas comuns (`get_exercise`), respondidas com os dados da biblioteca e mostradas no cartão "Guia do exercício", montado pelo sistema.

## Alternativas consideradas

| Alternativa | Por que não |
|---|---|
| Toda sessão acompanhada pelo assistente vive no serviço, também nos apps | O painel pararia sem rede, e uma sessão começada na tela de execução não seria vista pelo assistente |
| O modelo registra cada série chamando o serviço, e o painel só mostra | Custo e espera em toda série; duas cópias da sessão nos apps (a do aparelho e a do serviço) |
| O painel como cartão dentro de uma mensagem | Sobe com a conversa e some da vista, o contrário do que se quer na academia |
| Um app de treino separado do assistente | Já existe: é a tela `ExecucaoTreino`. O pedido é ter o assistente junto |

## Consequências

- Registrar por toque é imediato e sem custo; só dúvidas, fala e texto gastam modelo.
- Uma parte nova no contrato da conversa (`session_action`) e um campo novo no pedido (`sessionContext`). Nenhum contrato do módulo 03 muda.
- Os apps precisam aplicar ações na sessão local com conferência de revisão: mais um caminho para testar, todo determinístico.
- Trocar ou acrescentar exercício por conversa não entra: a ferramenta não existe no catálogo do módulo 03 (`CMD-UpdateWorkoutSessionDraft` não é exposta ao assistente). O painel leva à tela de execução para isso (`IA-P-24`).

## Perguntas em aberto

- Expor ao assistente a troca e o pulo de exercício exige ferramenta nova no módulo 03 (`IA-P-24`, PQ-320).
