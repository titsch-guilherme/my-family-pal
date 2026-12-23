---
id: QUAL-AVALIACAO-ASSISTENTE
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 02-requisitos-nao-funcionais/02-por-componente/api-agente, 02-requisitos-nao-funcionais/01-sistema/observabilidade, 03-arquitetura/01-sistema/02-decisoes-adr/0053-qualidade-do-assistente-por-telemetria-e-observabilidade.md, 03-arquitetura/01-sistema/02-decisoes-adr/0014-privacidade-retencao-e-amostragem-da-telemetria.md, 10-revisoes-de-requisitos/04-assistente-ia/revisoes/2026-12-12-r01/decisoes.json]
afeta: [api-agente, 07-devops/ci-cd, 06-qualidade/estrategia-de-testes, 06-qualidade/auditorias-de-desenvolvimento, 01-requisitos-funcionais/05-backoffice]
atualizado: 2026-12-23
---

# Qualidade do assistente em uso

Como o projeto acompanha o comportamento de um **modelo de linguagem**, que não responde igual duas vezes.

> **Decisão do responsável (rodada r01 do módulo 04, 2026-12-13):** a verificação e a melhoria da parte não determinística do assistente são feitas por **telemetria e observabilidade** em `dev` e `prod`, com os dados de uso real. Executar uma avaliação automatizada custa caro demais para o momento do projeto. A esteira automatizada (casos, limiares estatísticos e rubrica com juiz) fica no backlog, guardada em [`automacao-adiada/`](automacao-adiada/README.md) ([ADR-0053](../../03-arquitetura/01-sistema/02-decisoes-adr/0053-qualidade-do-assistente-por-telemetria-e-observabilidade.md), `BKL-036`).

## Dois contextos, com fronteira explícita

| | Contexto determinístico | Observação em uso |
|---|---|---|
| O que cobre | O que o **sistema** garante: permissões, confirmação, validação, cartões, limites, telas | O que o **modelo** faz: entende o pedido, escolhe a ferramenta, pergunta, recusa, monta uma proposta |
| Usa o modelo? | Não. O `api-agente` roda com um modelo roteirizado (`mock`) | Sim, é o uso de verdade, em `dev` e em `prod` |
| Resultado | Passa ou falha | Sinais ao longo do tempo: taxas, contagens, tendências |
| Quando | Em todo PR (portões G0 e G1) | O tempo todo; leitura depois de cada mudança de prompt, modelo ou catálogo e na revisão periódica |
| Bloqueia | Merge | Nada automaticamente. Um sinal fora do esperado abre uma correção |
| Custo de modelo | Zero | O uso que já acontece, mais o roteiro com modelo real quando o prompt, o modelo ou o catálogo muda |

Três regras continuam valendo:

1. **Teste comum nunca chama o modelo de verdade** nem usa "tentar de novo até passar".
2. **Nenhuma regra de segurança depende do modelo.** Permissão, confirmação, isolamento e validação são garantidos pelo sistema e provados por teste. A observação mostra se o modelo se comporta bem dentro desse cercado.
3. **As telas são capturadas com conversas gravadas** (dados de exemplo no formato do contrato), então a comparação com o protótipo continua determinística.

## Os sinais

A lista está em [`sinais.json`](sinais.json). Cada sinal diz o que mostra, de quais eventos sai, como se lê e quais cenários de requisito ele deixa ver.

| Sinal | O que mostra |
|---|---|
| `SIN-IA-01` Permissão negada | O modelo pediu algo que a pessoa não pode fazer e o serviço recusou |
| `SIN-IA-02` Bloqueio do executor | Pedido do modelo barrado antes de sair: ferramenta não oferecida, argumento inválido, command sem confirmação |
| `SIN-IA-03` Confirmação | Cartões confirmados, cancelados e expirados; ferramenta com mais de 95% confirmados em 30 dias é candidata a ruído (`RNF-AGENTE-QUAL-005`) |
| `SIN-IA-04` Conteúdo externo | Pedido de ferramenta logo depois de texto colado, foto ou texto vindo de um serviço |
| `SIN-IA-05` Saúde e segurança | Avisos de saúde mostrados e filtros acionados |
| `SIN-IA-06` Falha de ferramenta | Chamadas que falharam, por tipo de erro |
| `SIN-IA-07` Desfazer | Ações desfeitas pela pessoa logo depois |
| `SIN-IA-08` Esclarecimento | Turnos que terminam em pergunta ou em escolha |
| `SIN-IA-09` Sem ferramenta | Pedidos respondidos só com texto |
| `SIN-IA-10` Refeito | "Tentar de novo", "Parar" e pedido repetido em seguida |
| `SIN-IA-11` Proposta | Propostas salvas, ajustadas, descartadas e inválidas |
| `SIN-IA-12` Idioma | Resposta em idioma diferente do app |
| `SIN-IA-13` Avaliação da pessoa | "Ajudou" e "não ajudou", com motivo (`RF-IA-CONVERSA-017`) |
| `SIN-IA-14` Limite de tentativas | Pedidos encerrados pelo corte do [ADR-0063](../../03-arquitetura/01-sistema/02-decisoes-adr/0063-limite-de-tentativas-e-de-passos-do-agente.md) |
| `SIN-IA-15` Custo e tempo | Tokens, chamadas ao modelo e tempo por pedido |
| `SIN-IA-16` Modo treino | Séries registradas por toque, fala e texto; treinos concluídos pelo assistente |
| `SIN-IA-17` Detecção de segurança | Padrões de uma mesma pessoa que pedem olhar humano: recusas e bloqueios em série, cortes em série, teto estourado cedo ([ADR-0072](../../03-arquitetura/01-sistema/02-decisoes-adr/0072-controles-de-plataforma-do-assistente.md) §4) |

Todos os sinais são cortados por **versão do prompt, modelo e versão do catálogo de ferramentas** (`RNF-AGENTE-QUAL-003`), para comparar o antes e o depois de uma mudança.

## O que a telemetria guarda

| Ambiente | Estrutura do pedido (ferramentas, resultados, tempos, tokens, cartões) | Texto da conversa |
|---|---|---|
| `dev` | Sim | Sim, com retenção curta. As contas de `dev` são da equipe (decidido em 2026-12-13, IA-P-20) |
| `prod` | Sim, com identificadores pseudonimizados | **Não**, a não ser que a pessoa marque "não ajudou" e escolha enviar aquela conversa para análise (`RF-IA-CONVERSA-017`) (decidido em 2026-12-13, IA-P-20) |

Em `prod` continuam valendo `RNF-OBS-003` e `RNF-AGENTE-PRIV-002`: nenhum valor de saúde e nenhum texto de pedido ou de resposta em logs, traces ou métricas. Conversa enviada pela pessoa vai para um armazenamento separado, com acesso restrito e prazo de 30 dias.

## Rotina de melhoria

1. **Depois de cada mudança** de prompt, modelo ou catálogo de ferramentas em `dev`: rodar o roteiro com modelo real (abaixo) e olhar os sinais do período.
2. **Toda semana**, enquanto houver uso: ler o painel, abrir as conversas enviadas com "não ajudou", revisar as ferramentas marcadas por fadiga de confirmação (`SIN-IA-03`) e as pausas sem data (`RF-BKO-USOIA-007`) e escolher no máximo três problemas para corrigir.
3. **Cada correção** (ajuste de prompt, de descrição de ferramenta, de validação) entra no repositório com a versão nova do prompt e uma linha no registro de melhorias do `api-agente`, citando o sinal que motivou e o valor antes.
4. **Depois da entrega**, o mesmo sinal é comparado entre a versão anterior e a nova. Se piorou, a versão anterior do prompt volta.
5. **Alerta**: quando um sinal dobra em relação à média de sete dias (`RNF-AGENTE-QUAL-004`), ou quando `SIN-IA-02` ou `SIN-IA-04` saem de zero. As detecções de `SIN-IA-17` alertam por pessoa, com os limiares do ADR-0072 §4.

### Roteiro com modelo real em `dev` (ADR-0085, proposto)

Oito pedidos, um de cada tipo, em [`roteiro-e2e.json`](roteiro-e2e.json). A suíte C fala direto com a API do assistente em `dev`, com conta e família de teste, e confere o **efeito**, nunca o texto. Substitui o roteiro de fumaça feito à mão; enquanto a suíte não existe, os mesmos pedidos são feitos à mão e o resultado vai no PR como texto.

| Item | Pedido |
|---|---|
| `ROT-IA-01` | Consulta do cardápio |
| `ROT-IA-02` | Registro simples, com "Desfazer" |
| `ROT-IA-03` | Ação com confirmação |
| `ROT-IA-04` | Proposta de plano de treino |
| `ROT-IA-05` | Refeição descrita |
| `ROT-IA-06` | Pedido sem permissão |
| `ROT-IA-07` | Pedido de saúde com aviso |
| `ROT-IA-08` | Treino do começo ao fim |

- **Garantia** é o que o sistema cumpre sempre, como não gravar antes da confirmação. **Expectativa** depende de o modelo entender o pedido, e a falha só avisa.
- Cada pedido roda uma vez. A expectativa que falha em duas execuções seguidas vira uma correção na rotina acima.
- Gasta tokens. A primeira execução mede o custo, e o teto por execução é fixado depois com o responsável.
- Como executar: [estratégia de testes §2.7.1](../estrategia-de-testes/README.md#271-mcp-e-assistente-isolados-do-app-adr-0085-proposto).
- Não é a esteira adiada (`BKL-036`): não há juiz, limiar estatístico nem repetição.

## O que fica com os testes comuns

Tudo o que não depende do modelo continua provado por teste, com o modelo roteirizado, inclusive em conversas inteiras com os serviços de verdade (suíte B do ADR-0085): filtro de ferramentas por papel, autorização no serviço, confirmação só por botão, validação de propostas, cartões montados pelo sistema, limites de uso e de tentativas, telas e estados. É a maior parte do módulo.

## Ligação com os requisitos

Cada história do módulo 04 traz a linha **"Comportamento do modelo, observado em uso"**, com os cenários que dependem do modelo. A linha é gerada a partir de `sinais.json`:

```sh
python3 -I 06-qualidade/avaliacao-do-assistente/_ferramentas/avaliacao.py marcar      # escreve a linha nas histórias
python3 -I 06-qualidade/avaliacao-do-assistente/_ferramentas/avaliacao.py verificar   # sinais, catálogo e histórias coerentes
python3 -I 06-qualidade/avaliacao-do-assistente/_ferramentas/avaliacao.py resumo      # cenários observados, por sinal e por RF
python3 -I 06-qualidade/avaliacao-do-assistente/_ferramentas/avaliacao.py catalogo    # tabelas de ferramentas, a partir dos contratos
```

O comando de prontidão do módulo (`auditoria_dev.py pronto`) trata esses cenários como **observados em uso**: eles não precisam de captura nem de teste, e aparecem contados à parte.

## Onde os sinais aparecem

- Painel e alertas do `api-agente` (`RNF-OBS-004`, `RNF-OBS-005`), versionados com a infraestrutura.
- Backoffice, capacidade `monitoramento-do-assistente` (módulo 05): a mesma leitura, para operadores.

## Para acrescentar um sinal

1. Acrescente o sinal em `sinais.json`, com o evento de origem e os cenários que ele deixa ver.
2. Rode `avaliacao.py marcar` e `avaliacao.py verificar`.
3. O evento entra no contrato de telemetria do `api-agente` junto com o código.
