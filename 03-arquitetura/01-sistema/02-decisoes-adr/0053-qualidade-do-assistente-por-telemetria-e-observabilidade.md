---
id: ADR-0053
status: aprovado
deriva_de: [98-prompt/2026-12-13-008-modulo-04-assistente.md, 10-revisoes-de-requisitos/04-assistente-ia/revisoes/2026-12-12-r01/decisoes.json, 01-requisitos-funcionais/04-assistente-ia, 02-requisitos-nao-funcionais/02-por-componente/api-agente (RNF-AGENTE-QUAL-001 a -004), 02-requisitos-nao-funcionais/01-sistema/observabilidade, ADR-0010, ADR-0014, 06-qualidade/estrategia-de-testes]
afeta: [api-agente, 06-qualidade, codigo/infra, web-admin-app]
atualizado: 2026-12-13
aprovado_em: 2026-12-13   # revisão holística (04-assistente-ia)
---

# ADR-0053 — Qualidade do assistente: testes determinísticos para o sistema, telemetria e observabilidade para o modelo

> **Reescrito em 2026-12-13** depois da rodada r01 do módulo 04. A primeira versão propunha uma avaliação automatizada com casos, limiares estatísticos e juiz. O responsável rejeitou: "Vamos fazer a verificação e melhoria da parte não determinística do agente baseado em telemetria e observabilidade dos agentes do ambiente de dev e prod. O custo para executar essas validações de forma automatizada é muito alto para o momento atual do projeto. Vamos usar os dados de uso real de interação do usuário para fazer as melhorias. Deixe a esteira de automação e rubrica via judge no backlog apenas para implementação futura."

## Contexto

A qualidade do projeto se apoia em provas determinísticas: cada cenário tem um teste que passa ou falha, as telas são comparadas com o protótipo, e o portão G0 bloqueia o merge. Um modelo de linguagem não cabe nisso: a mesma pergunta tem respostas diferentes e um caso que passou hoje pode falhar amanhã sem mudança de código. Por isso o comportamento do modelo precisa de um contexto próprio, separado dos testes comuns.

Uma avaliação automatizada resolve isso com muitas execuções por caso, mas cada execução consome tokens, e o projeto ainda não tem usuários nem receita. O uso real, por outro lado, já paga o modelo e mostra o que importa: se a pessoa confirma ou cancela, se desfaz, se pede de novo.

## Decisão (proposta)

1. **Dois contextos, com fronteira explícita.**

| | Contexto determinístico | Observação em uso |
|---|---|---|
| O que cobre | O que o sistema garante | O que o modelo faz |
| Usa o modelo? | Não: modelo roteirizado | Sim: é o uso de verdade, em `dev` e em `prod` |
| Resultado | Passa ou falha | Sinais ao longo do tempo |
| Bloqueia | Merge (G0, G1) | Nada automaticamente |
| Onde vive | `06-qualidade/validacoes`, `06-qualidade/auditorias-de-desenvolvimento` | `06-qualidade/avaliacao-do-assistente/sinais.json`, painel do `api-agente` |

2. **Sem avaliação automatizada com modelo de verdade nesta fase.** Não existe portão GA. A promoção a `prod` de uma mudança de prompt ou de modelo depende do roteiro de fumaça feito à mão em `dev` e da leitura dos sinais.

3. **Cada pedido gera um registro estruturado** no `api-agente`: versão do prompt, modelo, versão do catálogo, ferramentas pedidas e o resultado de cada uma, bloqueios do executor, cartões mostrados e como foram resolvidos, limites atingidos, tokens e tempos. Os sinais de `sinais.json` são calculados a partir desses registros.

4. **Sinais que vêm da pessoa valem mais que sinais internos:** "Desfazer", cancelar uma confirmação, ajustar ou descartar uma proposta, "Tentar de novo" e a avaliação explícita da resposta ("ajudou" ou "não ajudou", `RF-IA-CONVERSA-017`).

5. **Texto de conversa** (decidido em 2026-12-13, IA-P-20):
   - Em `dev`, o registro guarda o texto dos pedidos e das respostas, com retenção de 14 dias. As contas de `dev` são da equipe.
   - Em `prod`, o registro **não** guarda texto de conversa nem valores de saúde (`RNF-OBS-003`, `RNF-AGENTE-PRIV-002`). A única exceção é a conversa que a própria pessoa escolhe enviar ao marcar "não ajudou": ela vai para um armazenamento separado, com acesso restrito e prazo de 30 dias.

6. **Rotina de melhoria** descrita em `06-qualidade/avaliacao-do-assistente`: leitura depois de cada mudança, revisão semanal, correção registrada com o sinal que a motivou, comparação do mesmo sinal entre a versão anterior e a nova, e volta da versão anterior do prompt se piorar.

7. **Nenhuma regra de segurança depende do modelo.** Permissão, confirmação, isolamento, validação de propostas e limites são garantidos pelo sistema e provados no contexto determinístico. Sem avaliação automatizada, essa regra passa a ser a única proteção, e por isso os sinais `SIN-IA-02` (bloqueio do executor) e `SIN-IA-04` (conteúdo externo) têm alerta quando saem de zero.

8. **Fora do portão de capturas.** As telas do assistente são capturadas com conversas gravadas, então a comparação com o protótipo continua determinística.

9. **A esteira automatizada fica no backlog** (`BKL-036`). Os casos, os limiares e as rubricas escritos na primeira versão ficam guardados em `06-qualidade/avaliacao-do-assistente/automacao-adiada/`, fora de qualquer portão.

## Alternativas consideradas

| Alternativa | Por que não agora |
|---|---|
| Avaliação automatizada com casos, limiares estatísticos e juiz (a primeira versão deste ADR) | Custo de tokens alto para o momento do projeto. Fica no backlog |
| Testes comuns com o modelo de verdade | Instáveis: falham sem mudança de código e travam o merge por motivo alheio ao PR |
| Guardar todas as conversas de `prod` para análise | Dado de saúde e de dependentes; contraria `RNF-OBS-003` e a minimização do ADR-0014 |
| Só revisão manual, sem sinais | Não mostra tendência nem regressão depois de uma mudança |

## Consequências

- Custo de qualidade do modelo perto de zero: só o armazenamento dos registros e o painel.
- Uma regressão de comportamento é percebida **depois** de chegar a `dev` ou a `prod`, pelo uso. Em troca, a volta é rápida: o prompt é versionado e a versão anterior pode ser reposta sem deploy de código.
- Com pouco uso, os sinais demoram a ser conclusivos. Nas primeiras semanas, a equipe é a principal fonte, em `dev`.
- O comando de prontidão do módulo 04 trata os cenários que dependem do modelo como observados em uso: não exigem teste nem captura.
- Os sinais alimentam a capacidade `monitoramento-do-assistente` do backoffice.
- Trocar de modelo (ADR-0024) fica sem uma medida prévia. O critério passa a ser o roteiro de fumaça e a comparação dos sinais em `dev`.

## Perguntas em aberto

- O que a telemetria pode guardar de texto em `dev` e em `prod` (`IA-P-20`).
- Quando reabrir a esteira automatizada: sugestão de gatilho em `automacao-adiada/README.md`.
