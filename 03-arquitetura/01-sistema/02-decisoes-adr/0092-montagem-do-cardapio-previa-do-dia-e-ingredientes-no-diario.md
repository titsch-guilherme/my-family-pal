---
id: ADR-0092
status: aprovado
deriva_de: [01-requisitos-funcionais/02-alimentacao (RF-ALI-CARDAPIO-015, -016, -017; RF-ALI-DIARIO-018, -019; RN-ALI-CARDAPIO-019 a -022; RN-ALI-DIARIO-021, -022), ADR-0050, ADR-0017, ADR-0042]
afeta: [servico-alimentacao, api-agente, codigo/contratos/nutrition, app-android, app-ios, web-app]
atualizado: 2026-12-27
---

# ADR-0092 — Montagem do cardápio com prévia do dia no serviço, barra calculada no aparelho e ingredientes congelados no diário

## Contexto

- O cardápio passa a ser montado passo a passo, com sugestões e quantidades recalculadas a cada escolha (`RN-ALI-CARDAPIO-021`). Hoje o cálculo só roda dentro do `CMD-GenerateWeeklyMenu`, que grava a semana inteira (ADR-0050).
- A pessoa arrasta uma barra e vê as calorias do prato e do dia mudarem na hora (`RN-ALI-CARDAPIO-020`, `RN-ALI-DIARIO-022`). Uma ida ao serviço a cada movimento seria lenta e cara: a meta de leitura é 300 ms no p95 (`RNF-DESEMP-001`).
- O registro do diário guarda só o total do prato. O cardápio guarda a quantidade dos ingredientes flexíveis, mas a consulta não devolve as calorias e os macros de cada um.
- A receita com ingrediente flexível deixa de mudar a porção (`RN-ALI-CARDAPIO-019`), o que muda o item 2 do ADR-0050.

## Decisão

1. **O cálculo continua num lugar só, o serviço.** Escolher sugestões, porções e flexíveis é da mesma função que gera a semana. Os apps não copiam o algoritmo.
2. **Prévia do dia sem gravar.** Uma consulta nova, `PreviewMenuDay`, recebe as escolhas do dia e o que já está na semana e devolve, para cada refeição, as sugestões e as quantidades de cada membro, mais a cobertura do dia. Não grava nada e não publica evento. Vai por `POST`, porque leva a lista de escolhas no corpo. Meta de tempo: 300 ms no p95, com o catálogo de receitas em memória.
3. **A barra é conta de somar, no aparelho.** Quantidade vezes valor por grama, mais o resto do dia. As consultas passam a trazer as calorias e os macros de cada ingrediente e o total do dia por membro. O serviço refaz a conta ao salvar, e o valor dele é o que vale.
4. **A montagem é um rascunho do aparelho.** Fica guardada só no aparelho, por família, semana e membro, por até 7 dias, e sai junto com a conta. Guarda os ids das receitas e os dias prontos; não guarda metas nem cobertura, que são dados de saúde.
5. **Fechar a montagem é o `CMD-GenerateWeeklyMenu`,** com um campo opcional: as escolhas por dia e refeição e o que fazer com o que falta (completar ou deixar vazio). Sem o campo, o command faz o que faz hoje. "Completar com o app" e o atalho "Gerar cardápio" usam o mesmo caminho. O limite de 10 receitas fixadas do `pin_recipe` continua só para o assistente.
6. **Flexível no lugar da porção.** A receita com flexível entra na busca com porção 1. A busca avalia cada combinação já com o melhor ajuste possível dos flexíveis, para não aumentar a omelete quando o arroz resolveria. O limite passa de metade a triplo da receita.
7. **O registro congela os ingredientes.** `DiaryEntry` ganha uma lista opcional, com nome, quantidade, medida e valores de cada um. O total do prato é a soma. `CMD-LogFood`, `CMD-LogPlannedMeal` e `CMD-UpdateDiaryEntry` ganham a quantidade por ingrediente, opcional. Registros antigos ficam sem a lista; não há migração.
8. **Só campos opcionais** nos contratos que já existem, sem versão nova. A ordem de entrega é serviço, depois web, Android e iPhone.

## Alternativas consideradas

| Opção | Motivo |
|---|---|
| Copiar o algoritmo para os três apps | Rejeitada: três versões da mesma conta, que divergiriam no primeiro ajuste de peso |
| Consultar o serviço a cada movimento da barra | Rejeitada: a barra travaria em rede ruim, e o custo cresceria com cada arrasto |
| Gravar a montagem no serviço como um cardápio incompleto | Rejeitada por ora: precisaria de um estado novo, visível a toda a família, e de regra para duas pessoas montando juntas. É a opção certa se `ALI-P-64` pedir para continuar em outro aparelho |
| Um registro do diário por ingrediente | Rejeitada na proposta (`ALI-P-60`): um almoço viraria sete registros, e editar ou copiar o prato teria de juntar tudo de novo |
| Ler os ingredientes da receita ao abrir o diário | Rejeitada: editar a receita mudaria o passado (`RN-ALI-DIARIO-001`) |

## Consequências

- (+) O passo a passo, o atalho e o assistente produzem o mesmo resultado para as mesmas escolhas.
- (+) A barra responde na hora, inclusive com rede lenta.
- (−) O registro do diário cresce. Uma receita de 7 ingredientes leva cerca de 1,5 KB a mais; o limite é o da receita, 60 ingredientes.
- (−) A prévia roda várias vezes por montagem, perto de 30 consultas por semana montada.
- (−) A busca da geração fica mais pesada por causa do item 6. O orçamento de 5 s do ADR-0050 e o `RNF-DESEMP-008` continuam valendo e precisam ser medidos antes do merge.

## Relação com outros ADRs

**Atualiza** o ADR-0050 (item 2, porções). Usa ADR-0017 (contratos), ADR-0042 (sem conexão, só leitura) e ADR-0006 (Lambda).

## Perguntas em aberto

Nenhuma: ALI-P-58, ALI-P-59, ALI-P-60 e ALI-P-64 foram decididas em 2026-12-27 (`DEC-2360`).
