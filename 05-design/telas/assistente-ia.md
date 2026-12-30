---
id: TELAS-IA
status: aprovado
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 05-design/conversa-com-assistente, 05-design/design-system, 05-design/design-system/componentes, 03-arquitetura/01-sistema/02-decisoes-adr/0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema, 01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-22
---

# Telas do assistente: conversa, histórico e ações

Protótipo navegável do módulo [`04-assistente-ia`](../../01-requisitos-funcionais/04-assistente-ia/README.md). São quatro telas: a conversa, a lista de conversas guardadas, a lista do que o assistente fez em nome da pessoa e a conexão com outra IA (MCP).

Design é nível 4: o protótipo **não cria requisitos**. O que ele desenha de perguntas ainda abertas (`IA-P-NN`) está na seção [Perguntas que o protótipo desenha](#perguntas-que-o-protótipo-desenha) e só vale depois da decisão do responsável na rodada r01 do módulo.

## Os protótipos são gerados

Os quatro arquivos `.dc.html` são **escritos por um roteiro**, não à mão:

```sh
python3 -I 05-design/_ferramentas/gerar_prototipos_assistente.py              # gera
python3 -I 05-design/_ferramentas/gerar_prototipos_assistente.py --verificar  # confere se estão em dia
```

O roteiro lê duas fontes:

1. **As conversas gravadas** em [`dados-de-exemplo/04-assistente-ia.json`](../../01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json), no formato de `QRY-GetConversation` ([ADR-0056](../../03-arquitetura/01-sistema/02-decisoes-adr/0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema.md)). Cada parte tipada da mensagem vira o componente correspondente.
2. **O catálogo de textos**, de onde vêm todos os rótulos fixos (`assistant.*`).

Por que assim: a resposta de um modelo de linguagem muda a cada execução, e uma captura de tela não pode depender disso. Com a conversa gravada, o protótipo, as capturas das três plataformas e os testes de interface mostram **a mesma conversa**, e a comparação com o protótipo continua determinística. O comportamento do modelo é acompanhado em outro lugar, a [observação do assistente em uso](../../06-qualidade/avaliacao-do-assistente/README.md) ([ADR-0053](../../03-arquitetura/01-sistema/02-decisoes-adr/0053-qualidade-do-assistente-por-telemetria-e-observabilidade.md)).

## Como abrir

```sh
python3 -I -m http.server 8000    # na raiz do repositório
```

Abra `http://localhost:8000/05-design/telas/3-aprovado/assistente-ia/Assistente/Assistente.dc.html`. Parâmetros: `?state=<id>&theme=system|light|dark&size=compact|medium|expanded|large`.

## Telas

| # | Tela | O que mostra | Estados | Requisitos |
|---|---|---|---|---|
| 1 | [Assistente](3-aprovado/assistente-ia/Assistente/README.md) | A conversa: início com sugestões por papel, resposta chegando com "Parar", cartões de resultado, confirmação simples e reforçada, propostas de plano, refeição e receita, escolha por botões, ações do aparelho, erros, limites e aviso de emergência. Desde a r02: cartões de visualização, foto na conversa, ditado por voz, avaliação da resposta, limite de tentativas e o **modo treino**. Desde 2026-12-22: assistente pausado pela equipe | 96 | RF-IA-CONVERSA-001, -004 a -006, -008 a -018; RF-IA-LIMITES-001, -004, -005, -010, -011, -013, -014, -015; RF-IA-TREINO-001 a -008; RF-IA-PLANOS-001; RF-IA-REGISTRO-001; RF-IA-RECEITA-001; RF-IA-CARDAPIO-001 |
| 2 | [HistoricoConversas](3-aprovado/assistente-ia/HistoricoConversas/README.md) | Conversas guardadas, apagar uma ou todas, atalho para as ações do assistente e, para quem foi liberado, para conectar outra IA | 7 | RF-IA-CONVERSA-009; RF-IA-MCP-002 |
| 3 | [AcoesDoAssistente](3-aprovado/assistente-ia/AcoesDoAssistente/README.md) | O que o assistente fez, tentou ou teve recusado em nome da pessoa (e sobre os dependentes), sem valores de saúde, com o nome do app de IA quando o pedido veio por MCP | 4 | RF-IA-LIMITES-013; RF-IA-MCP-006 |
| 4 | [ConexaoMcp](3-aprovado/assistente-ia/ConexaoMcp/README.md) | Aviso e aceite, endereço e passos para conectar um app de IA, permissão de cada app novo, apps conectados e desconexão | 14 | RF-IA-MCP-002, -003, -007, -010 |

Os outros 16 requisitos do módulo (catálogo de ferramentas, identidade, isolamento, injeção, auditoria) não têm tela: são comportamento do serviço e do modelo: o serviço é provado por teste, e o modelo é observado em uso, por telemetria (ADR-0053).

## Componentes

Aprovados: [ChatBubble](../design-system/componentes/3-aprovado/ChatBubble/README.md), [ConfirmCard](../design-system/componentes/3-aprovado/ConfirmCard/README.md), [Composer](../design-system/componentes/3-aprovado/Composer/README.md), [Chip](../design-system/componentes/3-aprovado/Chip/README.md), [Banner](../design-system/componentes/3-aprovado/Banner/README.md), [Badge](../design-system/componentes/3-aprovado/Badge/README.md), [ListItem](../design-system/componentes/3-aprovado/ListItem/README.md), [EmptyState](../design-system/componentes/3-aprovado/EmptyState/README.md), [Dialog](../design-system/componentes/3-aprovado/Dialog/README.md).

Aprovados nas rodadas r01 a r03 do módulo 04 (2026-12-13): [ProposalCard](../design-system/componentes/3-aprovado/ProposalCard/README.md), o cartão em que o assistente mostra o que montou antes de salvar; [ViewCard](../design-system/componentes/3-aprovado/ViewCard/README.md), o cartão de visualização de uma consulta; e [WorkoutCoach](../design-system/componentes/3-aprovado/WorkoutCoach/README.md), o painel do treino em andamento. Os dois últimos reaproveitam StepProgress, RestTimer, StatGroup e Badge, já aprovados no módulo 03.

## Os tipos de cartão

Tudo o que não é texto do assistente é montado **pelo sistema** a partir de dados validados. O modelo não escreve rótulo de botão, valor nem nome.

| Cartão | Quando aparece | Componente |
|---|---|---|
| Resultado | Uma ação foi feita. Traz "Abrir" (ou "Revisar") e, quando dá, "Desfazer" | `mfp-chat-result` no ChatBubble |
| Confirmação | Ação sensível (simples) ou que não pode ser desfeita (reforçada) | ConfirmCard |
| Proposta | O assistente montou um plano, uma refeição ou uma receita | ProposalCard |
| Escolha | O pedido é ambíguo e as opções são poucas (dois iogurtes, dois membros) | Chips |
| Ação do aparelho | Só o aparelho pode fazer: compartilhar convite, abrir o leitor, escolher foto | Button |
| Aviso | Erro, limite, indisponibilidade, permissão, emergência, limite de tentativas | ChatBubble `--error` ou Banner |
| Visualização | A pessoa pediu para **ver** algo que tem forma própria no app | ViewCard |
| Ação na sessão de treino | Uma série registrada por fala ou texto no modo treino, com "Desfazer" | `mfp-chat-result` no ChatBubble |

## Revisão: o que ganha cartão de visualização

Pedido do responsável na r01: rever quais funcionalidades integradas se beneficiam de um cartão próprio. Critério usado: a resposta tem **forma própria numa tela do app** (anel, barra, gráfico, lista numerada) e a pessoa costuma pedir para **ver**, não para mudar. Lista curta, sem forma própria, continua em texto.

| Consulta | Hoje (r01) | Proposta | Cartão | Estado no protótipo |
|---|---|---|---|---|
| "Como está meu dia?" (diário alimentar) | Texto | **Cartão agora** | Resumo do dia: calorias e meta, macros, refeições | `cartao-dia`, `cartao-dia-vazio`, `cartao-dia-dependente` |
| "O que tem no cardápio?" | Texto | **Cartão agora** | Cardápio da semana, um dia por linha | `cartao-cardapio` |
| "Qual é meu treino de hoje?" | Texto | **Cartão agora** | Treino de hoje, com "Começar treino" | `treino-hoje` |
| "Como faz esse exercício?" | Texto | **Cartão agora** | Guia do exercício: músculos, equipamento, passos | `treino-duvida` |
| Treino concluído | Cartão de resultado simples | **Cartão agora** | Treino concluído: duração, volume, séries, recordes | `treino-concluido`, `treino-nao-sincronizado` |
| "Como está meu peso?" (medidas) | Texto | **Cartão agora** | Evolução: valor mais recente, variação e gráfico | `cartao-medida` |
| Treino em andamento | Não existia | **Painel fixo**, não cartão | WorkoutCoach | `treino-*` |
| "Me mostra a receita X" | Texto com "Abrir" | Depois | Receita: porções, tempo, ingredientes | — |
| "Quanto tem de proteína no ovo?" | Texto | Depois | Alimento: tabela nutricional compacta | — |
| "Como estão meus objetivos?" | Texto | Depois | Objetivo: barra de progresso e prazo | — |
| "Quais são meus recordes?" | Texto | Depois | Recordes por exercício | — |
| Restrições e alergias de um membro | Texto | Continua em texto | Lista curta | — |
| Membros e convites | Texto | Continua em texto | Lista curta; ações já têm cartão de resultado | — |
| "O que você fez por mim hoje?" | Texto com "Ver todas as ações" | Continua em texto | A tela AcoesDoAssistente já é a visualização | `acoes-do-dia` |

O que entra agora e o que fica para depois é a pergunta `IA-P-23`.

## Modo treino

Pedido do responsável na r01: acompanhar o treino em andamento, tirar dúvida, registrar a execução e finalizar, com um componente fácil de usar na academia.

- **O painel é fixo e é do app.** Tocar em "Registrar série" não chama o assistente, não espera rede e não conta no limite de uso (ADR-0065).
- **A conversa continua atrás do painel**, para falar ("fiz 10 com 30"), perguntar ("como faz esse?") e concluir ("terminei, salva").
- **O microfone ganha destaque** no campo de mensagem, e o pedido ditado é enviado ao fim da fala (`IA-P-22`).
- **Respostas curtas**: no modo treino, o assistente responde em até duas frases.
- **A TabBar some** nas telas compactas enquanto o painel está aberto.
- **Dor ou mal-estar**: aviso de parar e procurar um profissional; nada de exercício substituto.

## Direção visual

- **Uma coluna em todos os tamanhos.** A conversa fica na largura de leitura mesmo em tablet e web; não há painel lateral de conversas (o histórico é outra tela).
- **O assistente é sálvia, a pessoa é verde escuro.** Vermelho só na confirmação reforçada e nas falhas.
- **Cartão resolvido fica apagado e tracejado**, sem botões de decisão, para que ninguém toque numa pergunta antiga.
- **Avisos de alérgeno e restrição usam a cor de atenção (latão), nunca vermelho**, como no módulo de alimentação.
- **"Em nome de" está sempre à vista** no campo de mensagem.

## Perguntas que o protótipo desenha

O protótipo mostra a proposta de cada pergunta. As perguntas `IA-P-20` a `IA-P-25` são novas e nada delas é regra até a decisão; as marcadas como decididas foram aprovadas na r01.

| Pergunta | O que o protótipo mostra | Estados |
|---|---|---|
| IA-P-20 | "Ajudou" e "Não ajudou" na última resposta; ao marcar "Não ajudou", motivo e a opção desmarcada de enviar a conversa | `avaliada`, `nao-ajudou` |
| IA-P-21 | Foto do prato vira proposta com medida padrão; embalagem leva ao leitor; foto de saúde não é avaliada | `foto-anexada`, `foto-prato`, `foto-embalagem`, `foto-equipamento`, `foto-saude` |
| IA-P-22 | Ditado com o texto aparecendo no campo; no modo treino, envio ao fim da fala | `ditando`, `microfone-negado`, `treino-serie-voz` |
| IA-P-23 | Seis cartões de visualização | `cartao-*`, `treino-hoje`, `treino-duvida`, `treino-concluido` |
| IA-P-24 | Troca de exercício leva à tela do treino | `treino-troca` |
| IA-P-25 | Aviso de limite de tentativas, com o que foi feito e "Tentar de novo" | `limite-tentativas`, `proposta-nao-fechou` |
| IA-P-11 (decidida na r01) | Lista "Ações do assistente" para a própria pessoa, com as ações sobre os dependentes dela, por 90 dias | AcoesDoAssistente, `acoes-do-dia` |
| IA-P-13 (decidida na r01) | Plano de treino só a pedido, em cartão de proposta, salvo de uma vez; sem plano quando há dor ou lesão | `plano` e seguintes, `plano-recusado` |
| IA-P-14 (decidida na r01) | Refeição descrita em texto, só com itens do catálogo, com medida padrão marcada | `refeicao` e seguintes |
| IA-P-15 (decidida na r01) | Pedidos para o cardápio da semana (quatro tipos) e recusa do que não cabe neles | `cardapio`, `cardapio-avisos`, `cardapio-recusado` |
| IA-P-16 (decidida na r01) | Receita a partir de foto ou texto colado, com a foto apagada depois de lida | `receita-foto` e seguintes |
| IA-P-17 (decidida na r01) | Teto mensal de uso por família, com a data em que volta | `limite` |
| IA-P-18 (decidida na r01) | Temas de saúde: sem diagnóstico, com aviso de emergência | `saude`, `plano-recusado` |
| IA-P-19 (decidida na r01) | Proposta vale 30 minutos | `plano-expirado` |

## Conectar outra IA: pontos a confirmar

Escolhas do desenho de 2026-12-22 que os requisitos não fixam, aprovadas na rodada r09 do módulo 04 (DEC-944).

1. **Onde fica a entrada:** em Conversas, abaixo de "Ações do assistente", e só para quem foi liberado.
2. **Nome da tela:** "Conectar outra IA", sem a sigla MCP, que aparece só no rótulo do endereço.
3. **Passos para o Claude no computador:** a [ajuda do Claude](https://support.claude.com/) descreve o conector personalizado pela página de conectores; o caminho no celular não foi confirmado.

## Pacote de implementação

- Auditoria do protótipo: `node 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditar-prototipo.cjs 04-assistente-ia` (117 estados em 4 tamanhos; zero texto fora do catálogo).
- Matriz cenário → estado → captura: [`roteiro-de-captura.json`](../../06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json).
- Prontidão: `python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py pronto 04-assistente-ia`.
