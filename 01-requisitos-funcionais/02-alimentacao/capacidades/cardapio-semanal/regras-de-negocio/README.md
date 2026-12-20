---
id: RN-ALI-CARDAPIO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal]
afeta: [app-android, app-ios, web-app, api-agente, servico-alimentacao]
atualizado: 2026-12-12
---

# regras-de-negocio — cardapio-semanal

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-ALI-CARDAPIO-001 | Existe **no máximo um cardápio por família e por semana**, único para toda a família (não há cardápio por pessoa). A semana vai de segunda a domingo. | pedido (iteração 1); protótipo | RF-ALI-CARDAPIO-001, -002, -006, -011 |
| RN-ALI-CARDAPIO-002 | Estados: **Rascunho** e **Aprovado** (diagrama abaixo). Gerar cria Rascunho. Aprovar muda para Aprovado. Gerar de novo substitui o cardápio e volta a Rascunho. Editar um aprovado o mantém aprovado, com registro da alteração. | protótipo; (decidido em 2026-12-12, ALI-P-05) | RF-ALI-CARDAPIO-002, -005, -006 |
| RN-ALI-CARDAPIO-003 | O cardápio tem, por dia, as refeições **café da manhã, almoço, lanche da tarde e jantar** (nomes de `RN-INI-RESUMO-003`; corrigido em 2026-12-12, `DIV-011`) e, opcional, o **lanche da noite** (en-US "Late-night snack"); uma refeição tem uma ou mais receitas. As refeições em que a receita se aplica (uma ou mais, `RN-ALI-RECEITA-002`) definem onde ela entra: Café da manhã → café da manhã; Almoço e jantar → almoço e jantar; Lanches → lanche da tarde e lanche da noite. Ao gerar, o usuário pode escolher quais refeições planejar (padrão: as quatro primeiras; o lanche da noite só quando escolhido). | protótipo; (decidido em 2026-12-07, PQ-145: sem tipo "sobra"); lanche da noite: (decidido em 2026-12-10, INI-P-08, revisão r02 do `07-inicio`) | RF-ALI-CARDAPIO-001, -002, -004 |
| RN-ALI-CARDAPIO-004 | **Porções por membro:** cada membro **com meta** recebe uma fração de porção por refeição, calculada pelo app em passos de 0,25 entre 0,5 e 3. Membro sem meta come 1 porção e não entra no cálculo. O usuário pode alterar a porção manualmente; gerar de novo descarta as porções manuais (`RN-ALI-CARDAPIO-002`). | protótipo ("1,5 / 1 / 1,2 porç."); (decidido em 2026-12-12, ALI-P-04) | RF-ALI-CARDAPIO-001, -004 |
| RN-ALI-CARDAPIO-005 | **Cobertura** de um macro, para um membro e um dia = soma, nas refeições do dia, de (porções do membro × macro por porção da receita) ÷ alvo diário do macro × 100. Considera só os macros definidos na meta. O macro é "atendido" quando a cobertura está entre **90% e 110%** (parâmetro do produto). Cobertura da semana: média dos dias. | protótipo ("Metas atendidas no dia"); (decidido em 2026-12-12, ALI-P-03) | RF-ALI-CARDAPIO-003 |
| RN-ALI-CARDAPIO-006 | O cardápio usa **apenas receitas elegíveis do catálogo da família** (`RN-ALI-RECEITA-007`) e os **alimentos com refeições marcadas pela família** (`RN-ALI-ALIMENTO-021`), cada um só nas refeições marcadas. Uma receita ou um alimento aparece no máximo 2 vezes por semana, salvo falta de opções. | pedido (iteração 1); (decidido em 2026-12-12, ALI-P-08); alimentos: (decidido em 2026-12-19, rodada r19) | RF-ALI-CARDAPIO-002, -009, RF-ALI-ALIMENTO-019 |
| RN-ALI-CARDAPIO-007 | **Melhor esforço:** o app busca a melhor cobertura possível. Se não alcança a faixa, o cardápio é gerado mesmo assim, com aviso por dia e membro. Nunca cria receitas nem inclui alimento fora do catálogo da família. Sem receitas elegíveis para um tipo de refeição, essa refeição fica vazia com aviso. Sem metas, usa porção padrão. | (decidido em 2026-12-12, ALI-P-07) | RF-ALI-CARDAPIO-009 |
| RN-ALI-CARDAPIO-009 | Ajustar uma refeição (trocar receita, adicionar, remover, mudar porções) recalcula a cobertura do dia. **Trocar uma receita** sugere, para cada membro, a porção da nova receita que **mantém as calorias** da porção que ele tinha da receita trocada, arredondada aos passos de `RN-ALI-CARDAPIO-004`; a porção sugerida pode ser mudada e conta como automática até o membro mudá-la. Adicionar uma receita usa as porções automáticas. Receita de categoria incompatível com a refeição é permitida com aviso. (troca que mantém as calorias decidida em 2026-12-16, DEC-526) | protótipo; derivado; feedback ALI-07 | RF-ALI-CARDAPIO-004 |
| RN-ALI-CARDAPIO-010 | Aprovar guarda um instantâneo: metas usadas, cobertura e receitas (nome e macros por porção, `RN-ALI-RECEITA-006`). Mudanças posteriores em metas, receitas ou alimentos não alteram o aprovado. | (decidido em 2026-12-12, ALI-P-05) | RF-ALI-CARDAPIO-005 |
| RN-ALI-CARDAPIO-011 | Pode-se gerar cardápio para a semana atual e futuras. Semanas passadas são somente leitura e guardadas para consulta; prazo de retenção em RNF. | (decidido em 2026-12-12, ALI-P-20) | RF-ALI-CARDAPIO-008 |
| RN-ALI-CARDAPIO-012 | **Replicar (duplicar):** o usuário copia uma refeição (receitas e porções) de outro dia ou refeição para um destino, ou copia um cardápio semanal anterior para outra semana. A cópia é uma refeição comum, independente da original: **não existe tipo especial "sobra"** nem vínculo entre original e cópia. Porções e cobertura são recalculadas com as metas vigentes (`RN-ALI-CARDAPIO-004`, `-005`); a cópia de uma semana entra em Rascunho. Backlog, a detalhar. | (decidido em 2026-12-07, PQ-145) | RF-ALI-CARDAPIO-010, -012 |
| RN-ALI-CARDAPIO-013 | **Permissões:** ver o cardápio: qualquer membro; gerar, ajustar, aprovar: membro adulto (decidido em 2026-12-12, ALI-P-05); dependente com conta vinculada só vê. Os valores das metas de outros adultos são visíveis a adultos (`RN-ALI-MACRO-006`, PQ-028). O assistente tem as mesmas permissões. | `RN-IDF-MEMBRO-012`; (decidido em 2026-12-07, PQ-028) | todos |
| RN-ALI-CARDAPIO-014 | **Guia de primeiro uso:** aparece no Cardápio, para membros adultos, enquanto a família **nunca gerou nem replicou um cardápio** e o membro não o dispensou. Passos, nesta ordem, cada um com o seu progresso: (1) **Meta de cada adulto**: feito quando todo membro adulto tem meta (`RN-ALI-MACRO-004`); progresso "N de M adultos"; a ação abre a meta do primeiro adulto sem meta. (2) **Receitas de café da manhã**: feito com pelo menos **2** receitas elegíveis (`RN-ALI-RECEITA-007`) que se aplicam ao café da manhã. (3) **Receitas de almoço e jantar**: pelo menos **3**. (4) **Receitas de lanche**: pelo menos **2**. Uma receita conta em cada refeição em que se aplica (`RN-ALI-RECEITA-002`). As quantidades são parâmetros do produto (decidido em 2026-12-19, ALI-P-37). O progresso é lido dos dados da família a cada abertura, sem nada guardado em duplicidade (como `RN-INI-PASSOS-002`). "Gerar cardápio" continua disponível com passos por fazer. **Dispensar** esconde o guia só para quem dispensou, em todos os aparelhos dele (como `RN-INI-PASSOS-003`). Os primeiros passos do Início trocam a parte de alimentação por este guia (`BL-INI-GUIA-01`, módulo 07). | feedback ALI-01 (`BL-ALI-GUIA-01`) | RF-ALI-CARDAPIO-013 |
| RN-ALI-CARDAPIO-015 | **Avisos dispensáveis e empilhados:** os avisos de atenção do cardápio (metas não atendidas, ninguém com meta, refeição vazia, poucas receitas para variar e poucas receitas compatíveis com as restrições, `RN-ALI-CARDAPIO-007` e `RN-ALI-RESTRICAO-004`) podem ser **dispensados** por qualquer membro que os vê. A dispensa vale **só para quem dispensou**, em todos os aparelhos dele, e para aquele aviso daquele cardápio. O aviso dispensado **volta** quando o cardápio da semana muda (gerar de novo, ajustar uma refeição, replicar uma refeição ou aprovar) e o aviso continua valendo. Com **dois ou mais avisos**, a tela mostra um só, recolhido, com "Mais N avisos"; tocar abre a lista, e "Mostrar menos" recolhe; a tela abre sempre recolhida. Ordem: ninguém com meta, refeição vazia, meta não atendida (por dia e membro), poucas receitas compatíveis com as restrições, poucas receitas para variar. O aviso de informação "Rascunho" fica fora da pilha e não se dispensa. | feedback ALI-04 (`BL-ALI-CARDAPIO-02`); (decidido em 2026-12-19, resposta 2A da rodada r18) | RF-ALI-CARDAPIO-009 |
| RN-ALI-CARDAPIO-016 | **Alimentos do dia a dia no cardápio:** ao gerar, ajustar ou replicar, as porções de cada membro com meta são calculadas (`RN-ALI-CARDAPIO-004`) para a meta **menos** a soma dos alimentos do dia a dia dele (`RN-ALI-MACRO-017`), em calorias e em cada macro. A cobertura (`RN-ALI-CARDAPIO-005`) soma as refeições do dia e os alimentos do dia a dia. Se os alimentos do dia a dia já passam da meta, o membro recebe as porções mínimas e o aviso de meta não atendida (`RN-ALI-CARDAPIO-007`). Os alimentos do dia a dia não aparecem como refeição nem no cartão da refeição. Aprovar guarda os alimentos do dia a dia usados no instantâneo (`RN-ALI-CARDAPIO-010`). | feedback ALI-06; (decidido em 2026-12-19, resposta 1A da rodada r18) | RF-ALI-MACRO-013 |

## Estados

| Estado | Significado | Vai para | Quando |
|---|---|---|---|
| (sem cardápio) | Semana sem plano | Rascunho | Gerar |
| Rascunho | Proposta editável | Aprovado | Aprovar |
| Rascunho | | Rascunho | Gerar de novo (substitui) |
| Aprovado | Plano oficial da semana | Aprovado | Editar refeição (registra alteração) |
| Aprovado | | Rascunho | Gerar de novo (substitui; confirmação simples) |

```mermaid
stateDiagram-v2
  [*] --> Rascunho: gerar
  Rascunho --> Rascunho: ajustar / gerar de novo
  Rascunho --> Aprovado: aprovar
  Aprovado --> Aprovado: ajustar (registrado)
  Aprovado --> Rascunho: gerar de novo (confirmação)
```

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Substituir cardápio | "Já existe um cardápio para esta semana. Gerar outro substitui o atual. Continuar?" |
| Meta não atendida | "A meta de {macro} de {nome} ficou em {x}% em {dia}." |
| Sem metas | "Nenhum membro tem meta de macros. O cardápio foi gerado sem considerar metas." |
| Sem receitas | "Cadastre receitas para gerar o cardápio." |
| Receita incompatível | "Esta receita é de {categoria}. Usar mesmo assim no {refeição}?" |
