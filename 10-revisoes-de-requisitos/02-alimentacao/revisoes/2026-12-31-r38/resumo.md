---
id: REV-ALI-2026-12-31-r38
status: registrado
deriva_de: [10-revisoes-de-requisitos/02-alimentacao/revisoes/2026-12-31-r38/decisoes.json]
afeta: [01-requisitos-funcionais/02-alimentacao]
atualizado: 2026-12-31
---

# Rodada 2026-12-31-r38 — 02-alimentacao

Revisor: **Guilherme** · exportado em 2026-12-31T19:02:44Z · registrado em 2026-12-31T19:04:46

Resultado: **27 aprovados**, **0 rejeitados (retrabalho)**, -1 sem decisão, de 26 itens.

> Aprovado por mensagem na thread "Montar refeição com vários alimentos no cardápio" em 2026-12-31 19:02 UTC: "aprovado, apenas o o icone de codigo de barras na busca, deve manter o mesmo atual". O preenchimento deste arquivo é da thread.

## Aprovados

| Tipo | Item | Título | Feedback |
|---|---|---|---|
| Pergunta em aberto | ALI-P-77 | Qual é o **limite de quantidade** no diário? O exemplo do requisito diz 10 kg ou 10 L; a regra e o serviço param em 9.999. | — |
| Pergunta em aberto | ALI-P-78 | Ao trocar um prato do cardápio, o que o app diz quando **não conseguiu ler nem a lista de membros**? Hoje a regra manda dizer de quem faltou ler, e sem a lista não há nome. | — |
| Pergunta em aberto | ALI-P-79 | No passo a passo, as **3 sugestões** continuam, com a busca do Diário no lugar de "Ver todas"? | — |
| Pergunta em aberto | ALI-P-80 | Numa refeição com vários alimentos, **quem decide a quantidade** de cada pessoa? | — |
| Pergunta em aberto | ALI-P-81 | **Qualquer alimento** da busca pode entrar no cardápio, mesmo os que a família não marcou para refeições? | — |
| Pergunta em aberto | ALI-P-82 | "Gerar cardápio" e "Completar com o app" passam a **montar combinações** de alimentos sozinhos? | — |
| Pergunta em aberto | ALI-P-83 | A mesma busca vale também **fora do passo a passo**: no "Escolher" de um dia limpo e em "Trocar" e "Adicionar item" de Ajustar refeição? | — |
| Requisito | RF-ALI-CARDAPIO-001 | Ver o cardápio da semana | — |
| Requisito | RF-ALI-CARDAPIO-004 | Ajustar uma refeição | — |
| Requisito | RF-ALI-CARDAPIO-016 | Montar o cardápio passo a passo | — |
| Requisito | RF-ALI-CARDAPIO-019 | Limpar o planejamento de um dia | — |
| Requisito | RF-ALI-CARDAPIO-021 | Montar uma refeição com vários alimentos | — |
| Capacidade | CAP-ALI-CARDAPIO | cardapio-semanal | — |
| Capacidade | CAP-ALI-ALIMENTO | catalogo-de-alimentos | — |
| Requisito | RF-ALI-DIARIO-001 | Ver o diário do dia | — |
| Requisito | RF-ALI-DIARIO-003 | Registrar um alimento numa refeição | — |
| Requisito | RF-ALI-RESTRICAO-004 | Cardápio respeita as restrições de quem come | — |
| Capacidade | CAP-ALI-RESTRICAO | preferencias-e-restricoes | — |
| Casos de teste | RF-ALI-CARDAPIO-001 · casos de teste | Ver o cardápio da semana | — |
| Casos de teste | RF-ALI-CARDAPIO-021 · casos de teste | Montar uma refeição com vários alimentos | — |
| Casos de teste | RF-ALI-DIARIO-001 · casos de teste | Ver o diário do dia | — |
| Casos de teste | RF-ALI-RESTRICAO-004 · casos de teste | Cardápio respeita as restrições de quem come | — |
| Tela | alimentacao/AdicionarAlimento | Adicionar alimento | O ícone de código de barras na busca deve manter o mesmo atual. Corrigido antes do registro: os atalhos da busca do cardápio usam os mesmos ícones da busca do Diário. |
| Tela | alimentacao/Cardapio | Cardápio | — |
| Fluxo | alimentacao/02-planejar-a-semana | Fluxo 02. Planejar a semana da família | — |
| ADR | ADR-0096 | Refeição do cardápio com vários itens, numa entrada só por refeição | — |
| Pergunta em aberto | ALI-P-75 | Se o app fica aberto na **virada do dia**, o cardápio passa sozinho para o novo dia? | A regra escrita (RN-ALI-CARDAPIO-028) foi apresentada e aprovada nesta rodada. |

