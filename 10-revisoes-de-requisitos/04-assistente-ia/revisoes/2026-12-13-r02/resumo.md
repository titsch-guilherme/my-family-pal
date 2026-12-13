---
id: REV-IA-2026-12-13-r02
status: registrado
deriva_de: [10-revisoes-de-requisitos/04-assistente-ia/revisoes/2026-12-13-r02/decisoes.json]
afeta: [01-requisitos-funcionais/04-assistente-ia]
atualizado: 2026-12-13
---

# Rodada 2026-12-13-r02 — 04-assistente-ia

Revisor: **Guilherme** · exportado em 2026-12-13T14:26:41.000Z · registrado em 2026-12-13T09:32:10

Resultado: **74 aprovados**, **1 rejeitados (retrabalho)**, 0 sem decisão, de 75 itens.

> Decisões dadas por mensagem na thread do projeto em 2026-12-13T14:26Z (cmsg_01BhvHafZXCXoX3zaoHyXggyHSr8bruEFkWcfHq9qaf4yP), sem exportar pela página; arquivo montado pelo agente a partir da mensagem, reproduzida no feedback do WorkoutCoach.

## Retrabalho (rejeitados)

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Componente | WorkoutCoach | WorkoutCoach | Apenas o novo componente precisa de ajustes: O componente para ajustar o peso e repetições está com sobreposição  Faça ele em 2 rows 1 com o texto e outra com o botão de + e - e faça o componente mais compacto   O restante está aprovado |

## Aprovados

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Módulo | MOD-IA | 04-assistente-ia | — |
| Pergunta em aberto | IA-P-20 | O que a telemetria do assistente pode guardar de texto de conversa? A pessoa pode enviar uma conversa para análise? (PQ-316) | — |
| Pergunta em aberto | IA-P-21 | O que o assistente faz com uma foto, além de criar receita? (PQ-317) | — |
| Pergunta em aberto | IA-P-22 | No modo treino, o pedido ditado é enviado ao fim da fala, sem revisão? (PQ-318) | — |
| Pergunta em aberto | IA-P-23 | Quais cartões de visualização entram agora? (PQ-319) | — |
| Pergunta em aberto | IA-P-24 | O assistente troca, acrescenta ou pula exercício pela conversa? (PQ-320) | — |
| Pergunta em aberto | IA-P-25 | Quais os limites de tentativas e de passos por pedido? (PQ-321) | — |
| Requisito | RF-IA-TREINO-001 | Entrar e sair do modo treino | — |
| Requisito | RF-IA-TREINO-002 | Painel do treino em andamento | — |
| Requisito | RF-IA-TREINO-003 | Registrar a série por toque, por fala ou por texto | — |
| Requisito | RF-IA-TREINO-004 | Descanso entre séries | — |
| Requisito | RF-IA-TREINO-005 | Tirar dúvida do exercício | — |
| Requisito | RF-IA-TREINO-006 | Andamento do treino e troca de exercício | — |
| Requisito | RF-IA-TREINO-007 | Concluir ou descartar o treino | — |
| Requisito | RF-IA-TREINO-008 | Modo treino sem conexão e retomada | — |
| Capacidade | CAP-IA-TREINO | acompanhamento-de-treino | — |
| Requisito | RF-IA-CARDAPIO-001 | Gerar o cardápio da semana com pedidos | — |
| Capacidade | CAP-IA-CARDAPIO | cardapio-por-pedido | — |
| Requisito | RF-IA-FERRAMENTAS-001 | Cobertura total das funcionalidades | — |
| Requisito | RF-IA-FERRAMENTAS-002 | Ficha obrigatória de cada ferramenta | — |
| Requisito | RF-IA-FERRAMENTAS-003 | Ferramentas espelham commands e queries | — |
| Requisito | RF-IA-FERRAMENTAS-004 | Ferramentas visíveis conforme o papel do usuário | — |
| Requisito | RF-IA-FERRAMENTAS-005 | Membro-alvo nas ferramentas | — |
| Requisito | RF-IA-FERRAMENTAS-006 | Catálogo atualizado junto com a capacidade | — |
| Capacidade | CAP-IA-FERRAMENTAS | catalogo-de-ferramentas | — |
| Requisito | RF-IA-LIMITES-001 | Agir com as capacidades do usuário autenticado | — |
| Requisito | RF-IA-LIMITES-002 | Paridade com a interface | — |
| Requisito | RF-IA-LIMITES-003 | Autorização final pelo serviço de destino | — |
| Requisito | RF-IA-LIMITES-004 | Níveis de confirmação | — |
| Requisito | RF-IA-LIMITES-005 | Como a confirmação acontece | — |
| Requisito | RF-IA-LIMITES-006 | Ações em nome de dependente só pelo responsável | — |
| Requisito | RF-IA-LIMITES-007 | Dados de outro adulto (sem restrição entre adultos) | — |
| Requisito | RF-IA-LIMITES-008 | Auditoria das ações do assistente | — |
| Requisito | RF-IA-LIMITES-009 | Conteúdo não é instrução | — |
| Requisito | RF-IA-LIMITES-010 | Permissões atuais a cada pedido | — |
| Requisito | RF-IA-LIMITES-011 | Pedidos em lote | — |
| Requisito | RF-IA-LIMITES-012 | Não revelar o que o usuário não pode ver | — |
| Requisito | RF-IA-LIMITES-013 | Tela "Ações do assistente" | — |
| Requisito | RF-IA-LIMITES-014 | Limites em temas de saúde | — |
| Requisito | RF-IA-LIMITES-015 | Limite de tentativas por pedido | — |
| Capacidade | CAP-IA-LIMITES | confirmacoes-e-limites | — |
| Requisito | RF-IA-CONVERSA-001 | Acesso ao assistente | — |
| Requisito | RF-IA-CONVERSA-002 | Pedido em linguagem natural | — |
| Requisito | RF-IA-CONVERSA-003 | O assistente sabe quem é o usuário | — |
| Requisito | RF-IA-CONVERSA-004 | Referência a membros por nome e desambiguação | — |
| Requisito | RF-IA-CONVERSA-005 | Resultado da ação com cartão e atalho | — |
| Requisito | RF-IA-CONVERSA-006 | Sugestões iniciais conforme permissões | — |
| Requisito | RF-IA-CONVERSA-007 | Pedido fora do que o app faz ou não permitido | — |
| Requisito | RF-IA-CONVERSA-008 | Falha ao executar | — |
| Requisito | RF-IA-CONVERSA-009 | Histórico de conversas | — |
| Requisito | RF-IA-CONVERSA-010 | Ações que dependem do dispositivo | — |
| Requisito | RF-IA-CONVERSA-011 | Resposta em tempo real, com opção de parar | — |
| Requisito | RF-IA-CONVERSA-012 | Limite de uso atingido e assistente indisponível | — |
| Requisito | RF-IA-CONVERSA-013 | Sem conexão | — |
| Requisito | RF-IA-CONVERSA-014 | Foto na conversa | — |
| Requisito | RF-IA-CONVERSA-015 | Ditado por voz | — |
| Requisito | RF-IA-CONVERSA-016 | Cartões de visualização | — |
| Requisito | RF-IA-CONVERSA-017 | Avaliar a resposta | — |
| Capacidade | CAP-IA-CONVERSA | conversacao | — |
| Requisito | RF-IA-PLANOS-001 | Sugerir e montar um plano de treino | — |
| Capacidade | CAP-IA-PLANOS | planos-de-treino | — |
| Requisito | RF-IA-RECEITA-001 | Criar uma receita a partir de foto ou de texto | — |
| Capacidade | CAP-IA-RECEITA | receita-por-foto-ou-texto | — |
| Requisito | RF-IA-REGISTRO-001 | Registrar uma refeição a partir de uma descrição livre | — |
| Capacidade | CAP-IA-REGISTRO | registro-alimentar | — |
| Artefato | ART-TEXTOS | Catálogo de textos dos apps | — |
| Artefato | ART-DADOS-EXEMPLO | Dados de exemplo canônicos | — |
| Tela | assistente-ia/Assistente | Assistente | — |
| Componente | ViewCard | ViewCard | — |
| ADR | ADR-0024 | Provedor de LLM: Amazon Bedrock (proposto) | — |
| ADR | ADR-0053 | Qualidade do assistente: testes determinísticos para o sistema, telemetria e observabilidade para o modelo | — |
| ADR | ADR-0063 | Limite de tentativas e de passos do agente por pedido | — |
| ADR | ADR-0064 | Ditado por voz: a fala vira texto no aparelho | — |
| ADR | ADR-0065 | Modo treino do assistente: o painel é do app e a sessão é a do aparelho | — |

## Atenção

Estes itens mudaram entre a geração da página e o registro; a decisão vale para a versão revisada e a próxima auditoria os marca como alterados:

- TELA:assistente-ia/Assistente
- COMP:WorkoutCoach

