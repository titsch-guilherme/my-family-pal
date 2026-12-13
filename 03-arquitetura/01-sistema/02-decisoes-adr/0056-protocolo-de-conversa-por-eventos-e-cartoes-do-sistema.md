---
id: ADR-0056
status: aprovado
deriva_de: [01-requisitos-funcionais/04-assistente-ia (RF-IA-CONVERSA-002, -003, -009, -010, -011; RF-IA-LIMITES-003 a -006), 02-requisitos-nao-funcionais/02-por-componente/api-agente (RNF-AGENTE-SEG-014, RNF-AGENTE-DESEMP-001), ADR-0007, ADR-0017, 98-prompt/2026-12-13-008-modulo-04-assistente.md]
afeta: [api-agente, app-android, app-ios, web-app, codigo/contratos/agent]
atualizado: 2026-12-13
aprovado_em: 2026-12-13   # revisão holística (04-assistente-ia)
---

# ADR-0056 — Conversa por fluxo de eventos tipados; cartões são do sistema, não do modelo

## Contexto

A conversa mostra mais do que texto: o que o assistente está fazendo, cartões de resultado com "Desfazer", cartões de confirmação, propostas, escolhas e ações de dispositivo. Três clientes (Android, iOS e web) precisam mostrar a mesma coisa. E a segurança do módulo depende de uma regra: o que a pessoa confirma é o que será executado (`RF-IA-LIMITES-003`), então o texto de um cartão não pode ser escrito pelo modelo.

O ADR-0007 já prevê resposta em streaming. Faltava definir o formato do que trafega e quem monta cada parte.

## Decisão (proposta)

1. **A resposta de `CMD-SendMessage` é um fluxo de eventos tipados** (Server-Sent Events, `text/event-stream`). Cada evento tem `type` e um corpo JSON com schema em `codigo/contratos/agent/stream/`. Tipos: `message.started`, `text.delta`, `tool.started`, `tool.finished`, `part.added` (um cartão completo), `message.completed`, `message.failed`.
2. **Uma mensagem é uma lista de partes tipadas** (`parts`): `text`, `tool_status`, `result_card`, `confirmation`, `proposal`, `choice`, `device_action`, `notice`. O mesmo formato é o que `QRY-GetConversation` devolve, então a conversa reaberta é igual à conversa ao vivo.
3. **Só a parte `text` vem do modelo.** Todas as outras são montadas pelo `api-agente` a partir de dados estruturados: o resultado de um command, os parâmetros de uma ação pendente, uma proposta validada. Rótulos e frases fixas dos cartões são chaves do catálogo de textos, resolvidas no cliente; nomes e valores vêm dos serviços.
4. **Os clientes não interpretam texto.** Nenhum cliente procura botões, links ou comandos dentro do texto do modelo. O texto é mostrado como texto simples com formatação mínima (parágrafos, listas, negrito); links não são clicáveis.
5. **Interromper e retomar:** `CMD-StopResponse` encerra a geração; o que já foi mostrado fica, marcado como interrompido. Se a conexão cai, o cliente lê o estado final com `QRY-GetConversation` (uma ação já executada continua executada e aparece no cartão de resultado).
6. **Idioma:** o cliente envia o idioma do app; o modelo responde nele e os cartões usam o catálogo de textos.

## Alternativas consideradas

| Alternativa | Por que não |
|---|---|
| O modelo escreve Markdown e o cliente transforma em cartões e botões | O modelo passaria a controlar o que a pessoa confirma; três clientes interpretando texto divergem; abre caminho para injeção por conteúdo |
| WebSocket | Não há necessidade de canal nos dois sentidos: o cliente fala por requisições comuns. SSE passa por CloudFront e pelo AgentCore Runtime sem infraestrutura extra |
| Resposta inteira ao final, sem streaming | Piora a percepção de espera (`RNF-AGENTE-DESEMP-001`) e não mostra o que está em andamento |
| Protocolo de interface de terceiros (por exemplo, um SDK de chat) | Prenderia os três clientes a um formato que não controlamos; o conjunto de partes aqui é pequeno e estável |

## Consequências

- O formato das partes é contrato versionado: testável por teste de contrato, sem modelo. É a maior parte dos testes determinísticos do módulo.
- O protótipo e as capturas de tela usam conversas gravadas nesse formato (dados de exemplo), então o portão de capturas não depende do modelo.
- Componentes novos de conversa no design system mapeiam um para um com os tipos de parte.
- Custo: mais um conjunto de schemas para manter; os clientes precisam de um leitor de SSE (nativo em todos).

## Perguntas em aberto

- O AgentCore Runtime entrega SSE de ponta a ponta atrás do CloudFront com o autorizador atual? Confirmar na PoC do ADR-0007.
