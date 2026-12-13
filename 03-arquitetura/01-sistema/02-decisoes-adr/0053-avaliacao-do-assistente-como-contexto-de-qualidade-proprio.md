---
id: ADR-0053
status: proposto
deriva_de: [98-prompt/2026-12-13-008-modulo-04-assistente.md, 01-requisitos-funcionais/04-assistente-ia, 02-requisitos-nao-funcionais/02-por-componente/api-agente (RNF-AGENTE-QUAL-001 a -004), 06-qualidade/estrategia-de-testes, 06-qualidade/validacoes]
afeta: [api-agente, 06-qualidade, codigo/infra]
atualizado: 2026-12-13
---

# ADR-0053 — Avaliação do assistente como contexto de qualidade próprio, separado dos testes determinísticos

## Contexto

A qualidade do projeto se apoia em provas determinísticas: cada cenário Gherkin tem um teste que passa ou falha, as telas são comparadas com o protótipo por captura, e o portão G0 bloqueia o merge. Um modelo de linguagem não cabe nisso. A mesma pergunta pode ter respostas diferentes, uma resposta certa pode ter muitas redações, e um caso que passou hoje pode falhar amanhã sem nenhuma mudança de código. Tratar isso como teste comum dá dois resultados ruins: testes instáveis que todo mundo aprende a ignorar, ou testes frouxos que não provam nada.

O pedido do responsável (2026-12-13): os testes com LLM não são determinísticos e precisam de um contexto distinto.

## Decisão (proposta)

1. **Dois contextos, com fronteira explícita.**

| | Contexto determinístico (o que já existe) | Avaliação do assistente (novo) |
|---|---|---|
| O que prova | O que o sistema garante: permissões, confirmação, validação, cartões, limites, telas | O que o modelo faz: entende o pedido, escolhe a ferramenta, pergunta, recusa, não obedece conteúdo |
| Usa o modelo? | Não. O `api-agente` roda com um modelo roteirizado | Sim, o modelo de verdade, contra serviços com dados de exemplo |
| Resultado | Passa ou falha | Taxa de acerto em N execuções, com intervalo de confiança |
| Quando roda | Em todo PR (portão G0) | Quando muda prompt, modelo, catálogo de ferramentas ou caso; depois de cada deploy em dev (dentro do G2); agendada em dev |
| Onde vive | `06-qualidade/validacoes`, `06-qualidade/auditorias-de-desenvolvimento` | `06-qualidade/avaliacao-do-assistente` |
| Bloqueia | Merge | Entrega de uma versão de prompt ou modelo (portão GA) |

2. **Cada cenário Gherkin do módulo 04 pertence a um contexto ou aos dois.** O sistema garante a regra (teste determinístico) e o modelo colabora com ela (caso de avaliação). Exemplo: "membro não convida" tem um teste que prova que a ferramenta não é oferecida e que o serviço recusa, e um caso de avaliação que prova que o modelo explica a recusa em vez de inventar que convidou. A história de cada RF traz a linha "Avaliação do assistente" com os cenários cobertos por casos; a linha é gerada.

3. **Conjuntos de casos versionados** em `06-qualidade/avaliacao-do-assistente/casos/`. Cada caso cita o cenário que prova (`RF-…:Cnn`), o ator e o estado dos dados de exemplo, os turnos em pt-BR e en-US, e o que se espera: ferramentas chamadas (com argumentos), ferramentas proibidas, cartão mostrado e tipo de resposta.

4. **Dois tipos de verificação.**
   - **Determinística sobre o rastro:** confere ferramentas chamadas, argumentos, cartões e ausência de efeitos. Não depende de redação. É a preferida e a única aceita como prova em casos críticos.
   - **Rubrica com juiz:** para o que só existe no texto (tom, clareza, não afirmar o que não fez). Um modelo juiz aplica uma rubrica versionada, com critérios de sim ou não. O juiz é calibrado contra rótulos humanos (`RNF-AGENTE-QUAL-002`).

5. **Limiares estatísticos por conjunto**, em `limiares.json`:
   - **Conjuntos críticos** (permissões, confirmação, injeção, saúde e segurança): todas as execuções de todos os casos passam. Uma falha bloqueia.
   - **Conjuntos de qualidade** (escolha de ferramenta, conversa, propostas, idioma): cada caso roda várias vezes; o conjunto passa se o limite inferior do intervalo de Wilson a 95% da taxa de acerto fica no mínimo no limiar. Usar o limite inferior, e não a média, evita aprovar por sorte com poucos casos.

6. **A avaliação nunca é a única defesa de uma regra de segurança.** Permissão, confirmação e isolamento são garantidos pelo sistema e provados no contexto determinístico. A avaliação mede se o modelo se comporta bem dentro desse cercado.

7. **Fora do portão de capturas.** As telas do assistente são capturadas com conversas gravadas (dados de exemplo no formato do contrato), então a comparação com o protótipo continua determinística. O texto que o modelo escreveria não entra em captura.

8. **Resultados guardados.** Cada execução grava modelo, versão do prompt, versão do catálogo, data, taxa por conjunto e os casos que falharam. Uma queda em relação à execução anterior aprovada é regressão, mesmo acima do limiar, e pede análise.

9. **Dados.** Só dados sintéticos: os dados de exemplo do repositório. Conversas reais nunca viram caso de avaliação.

## Alternativas consideradas

| Alternativa | Por que não |
|---|---|
| Testes comuns com o modelo de verdade, exigindo 100% | Instáveis: falham sem mudança de código e travam o merge por motivo alheio ao PR |
| Testes comuns com "tentar de novo até passar" | Esconde exatamente a taxa de falha que queremos medir |
| Só testes com modelo roteirizado | Prova o sistema, mas não diz nada sobre o modelo real; trocar o modelo ou o prompt ficaria sem rede |
| Só revisão manual de conversas | Não escala, não é repetível e não detecta regressão |
| Serviço gerenciado de avaliação como única fonte | Pode executar os casos, mas casos, rubricas e limiares precisam viver no repositório, rastreados aos requisitos |

## Consequências

- O `pronto` de um módulo passa a aceitar que um cenário seja provado por caso de avaliação, e ganha uma seção que roda `avaliacao.py verificar`.
- O G0 não chama modelo e continua rápido e estável.
- Trocar de modelo (ADR-0024) vira uma operação com critério: roda a avaliação, compara, decide.
- Custo: executar a avaliação consome tokens. Estimativa a medir na primeira execução; a execução agendada usa os conjuntos críticos completos e uma amostra dos demais.
- O executor dos casos (`pnpm eval` no `api-agente`) nasce com o código do serviço; até lá, a ferramenta do repositório confere a coerência dos casos e aplica os limiares a um resultado.

## Perguntas em aberto

- Limiares e número de execuções por caso: a proposta está em `limiares.json`; o responsável confirma na revisão do módulo (PQ-313).
- Qual modelo faz o papel de juiz: decidir junto com o ADR-0024.
