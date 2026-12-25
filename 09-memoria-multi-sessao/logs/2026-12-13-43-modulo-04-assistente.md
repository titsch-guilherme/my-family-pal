---
id: MEM-LOG-2026-12-13-43
iteracao: 43
status: ativo
data: 2026-12-13
executado_por: agente (Claude Code, Mac do responsável, worktree peaceful-blackwell-b4e547)
pedido: thread "Escrever o módulo do assistente" ([prompt](../../98-prompt/2026-12-13-008-modulo-04-assistente.md))
atualizado: 2026-12-13
resumo: "Módulo 04 (assistente) escrito no formato do pacote: 37 RFs e 164 cenários em 7 capacidades, contratos `agent`, ADR-0052 a 0056 (propostos), 3 telas geradas de conversas gravadas, ProposalCard, e a **avaliação do assistente como contexto de qualidade próprio** (113 casos, limiares estatísticos, rubricas; portão GA). `pronto` passa em tudo menos na aprovação; rodada r01 aguarda o responsável"
---

# Iteração 43 — Módulo 04 (assistente): requisitos, ADRs, contratos, design e avaliação como contexto próprio

> **Atualização (2026-12-13):** a rodada r01 voltou e a avaliação automatizada descrita aqui foi trocada por telemetria (ADR-0053 reescrito). Ver a [iteração 44](2026-12-13-44-modulo-04-retornos-da-r01.md).

## Pedido

Escrever RF, RNF, ADR e design do assistente, já no formato do pacote de implementação (iteração 36), e ajustar a Qualidade, porque testes com modelo de linguagem não são determinísticos e precisam de um contexto próprio. O responsável ficou ausente e pediu para seguir sem depender dele, documentando as decisões.

## O que foi feito

| Área | Entrega |
|---|---|
| Requisitos | Módulo [`04-assistente-ia`](../../01-requisitos-funcionais/04-assistente-ia/README.md) reescrito: **37 RFs e 164 cenários em 7 capacidades**. Novas: `cardapio-por-pedido` (volta de `BL-ALI-CARDAPIO-01`) e `receita-por-foto-ou-texto` (volta de `BL-ALI-RECEITA-01`). Reescritas: conversação, confirmações e limites, catálogo de ferramentas, planos de treino, registro alimentar. Perguntas `IA-P-01` a `IA-P-19` |
| Catálogo de ferramentas | As tabelas passam a ser **geradas dos contratos** (`x-assistant`): 85 ferramentas de 3 serviços |
| RNF | `api-agente`: `RNF-AGENTE-QUAL-001` reescrito e `-002` a `-004`, `CUSTOS-002`, `PRIV-002` e `-003`, `SEG-014` e `-015` novos |
| ADRs (propostos) | [0052](../../03-arquitetura/01-sistema/02-decisoes-adr/0052-laco-proprio-do-agente-sobre-a-api-converse.md) laço próprio sobre a API Converse (PQ-046); [0053](../../03-arquitetura/01-sistema/02-decisoes-adr/0053-qualidade-do-assistente-por-telemetria-e-observabilidade.md) avaliação como contexto próprio; [0054](../../03-arquitetura/01-sistema/02-decisoes-adr/0054-propostas-do-assistente-com-salvamento-atomico.md) propostas com salvamento atômico; [0055](../../03-arquitetura/01-sistema/02-decisoes-adr/0055-fotos-enviadas-ao-assistente-com-processamento-efemero.md) fotos efêmeras; [0056](../../03-arquitetura/01-sistema/02-decisoes-adr/0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema.md) protocolo de conversa por eventos e cartões do sistema. ADR-0024 com atualização |
| Contratos | `codigo/contratos/agent/`: 4 queries, 7 commands e o evento do fluxo de resposta; [catálogo do assistente](../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |
| Design | Três telas em `1-rascunho/assistente-ia` (Assistente com 54 estados, HistoricoConversas com 5, AcoesDoAssistente com 3), **geradas** por `05-design/_ferramentas/gerar_prototipos_assistente.py` a partir das conversas gravadas. Componente novo [ProposalCard](../../05-design/design-system/componentes/1-rascunho/ProposalCard/README.md). Índice em [`telas/assistente-ia.md`](../../05-design/telas/assistente-ia.md) |
| Textos e dados | 110 chaves `assistant.*` no catálogo de textos (pt-BR e en-US, três plataformas); [`dados-de-exemplo/04-assistente-ia.json`](../../01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json) com 49 conversas no formato de `QRY-GetConversation` |
| Qualidade | [`avaliacao-do-assistente`](../../06-qualidade/avaliacao-do-assistente/README.md) reescrita como contexto próprio: **113 casos em 8 conjuntos**, `limiares.json`, 6 rubricas, calibração do juiz e a ferramenta `avaliacao.py` (`verificar`, `resumo`, `marcar`, `catalogo`, `decidir`). Estratégia de testes, validações e README da Qualidade atualizados |
| `auditoria_dev.py` | `pronto` aceita cenário provado por caso de avaliação, ganha a seção "Avaliação do assistente" e lê os dados de exemplo por módulo como dados |
| Pacote do módulo 04 | `config.json`, `roteiro-de-captura.json` (62 capturas), `auditoria-prototipo.json`, specs em `11-especificacoes/04-assistente-ia` |
| Revisão | Rodada **r01** em `10-revisoes-de-requisitos/04-assistente-ia/revisoes/2026-12-12-r01/` (68 itens para decidir), publicada como artefato |
| Registro | `PQ-310` a `PQ-315`; PQ-046 encaminhada; `DEC-081` a `DEC-087`; `ADI-001`, `-002`, `-004` e `-013` em revisão |

## A separação dos dois contextos de qualidade

| | Determinístico | Avaliação do assistente |
|---|---|---|
| Prova | O que o sistema garante | O que o modelo faz |
| Modelo | Roteirizado | O de verdade |
| Resultado | Passa ou falha | Taxa em 5 execuções por caso, com intervalo de confiança |
| Portão | G0 e G1 | GA, dentro do G2 |

- Conjuntos críticos (permissões, confirmação, injeção, saúde e segurança; 54 casos): todas as execuções passam, sem juiz.
- Conjuntos de qualidade (ferramentas, propostas, conversa, idioma; 59 casos): limite inferior do intervalo de Wilson a 95%.
- As telas mostram conversas gravadas, então as capturas não dependem do modelo.

## Resultado das verificações

| Verificação | Resultado |
|---|---|
| `auditar-prototipo.cjs 04-assistente-ia` | 248 renderizações, 0 bloqueios, 0 textos fora do catálogo |
| `avaliacao.py verificar` | coerente; 121 dos 164 cenários citados por casos |
| `catalogo_de_textos.py verificar` | 481 textos, 30 destinos |
| `auditoria_dev.py pronto 04-assistente-ia` | 8 de 9 seções passam (matriz com 123 de 123 cenários ligados, 29 por caso de avaliação). **Falta só a aprovação dos requisitos**, que depende da rodada |
| `revisao_requisitos.py auditar` | 0 de 37 RFs prontos; só aprovações bloqueiam (RFs, 5 ADRs, 3 telas, ProposalCard, 11 perguntas) |

## Decisões tomadas sem consulta (o responsável pode desfazer)

`DEC-081` a `DEC-087` no [registro](../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md): dois contextos de qualidade e mudança no `pronto`; telas com conversas gravadas e protótipos gerados; tabelas de ferramentas geradas dos contratos; "responsável" segue o módulo dono do dado (`DIV-015`); contrato `GenerateWeeklyMenu` não tocado e pedido fora dos quatro tipos recusado; compensação em vez de commands em lote; numeração (ADR-0056) e artefatos compartilhados de volta à rodada.

## Pendências

- **Rodada r01 do módulo 04**: o responsável decide os 68 itens. As perguntas de produto abertas são `IA-P-08`, `-09`, `-11` e `-13` a `-19`.
- O catálogo de textos e os dados de exemplo (já aprovados) mudaram e **voltam à rodada**; até lá, o `pronto` dos outros módulos acusa esses dois itens como alterados.
- `options.constraints` no contrato `GenerateWeeklyMenu` só entra depois da decisão da `IA-P-15`.
- O executor da avaliação (`pnpm eval` no `api-agente`) nasce com o código do serviço; os limiares são proposta até a primeira execução real (PQ-313).
- O ADR-0051 está em uso por outra frente (variantes dos apps), ainda não mesclada.
