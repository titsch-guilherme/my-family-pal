---
id: MOD-ALI
status: aprovado   # aprovado na r03 (2026-12-13)
deriva_de: [98-prompt/2026-12-12-001-alimentacao-lifesum.md, 00-visao/proposta-de-valor, 00-visao/roadmap, 98-prompt/2026-12-07-001-initial-review.md, 05-design/_arquivo/0-prototipo-inicial]
afeta: [app-android, app-ios, web-app, api-agente, servico-alimentacao, web-admin-app]
atualizado: 2026-12-27
---

# 02-alimentacao

> **Módulo aprovado** nas rodadas `2026-12-12-r01` a `2026-12-12-r04` de `10-revisoes-de-requisitos/02-alimentacao` (71 RFs, 6 capacidades, perguntas em aberto, ADRs, componentes, telas e fluxos; aprovado em 2026-12-13). A revisão tinha sido adiada em 2026-12-07 (`ADI-005`).

Módulo de alimentação (fase `VIS-FASE-1` do roadmap): catálogo de alimentos, catálogo de receitas da família, metas de calorias e macros por membro, o cardápio semanal único planejado pelo app e, proposto em 2026-12-12, o diário alimentar e as restrições alimentares de cada membro.

## Visão do módulo

Tirar da cabeça de quem organiza o trabalho de planejar o que a família come na semana. A família cadastra (ou importa do catálogo base) os alimentos, monta seu catálogo de receitas e define, para cada membro que quiser, uma **meta diária de macros**. O app então planeja **um único cardápio semanal** para a família, usando só as receitas da família e buscando atender as metas de todos os membros que têm meta (pedido, primeira iteração). Tudo o que existe nas telas também pode ser pedido ao assistente (`VIS-PRI-03`).

## Referência de funcionalidades: Lifesum (2026-12-12)

O responsável pediu os requisitos funcionais do módulo tomando o **Lifesum** como base (24 capturas, iteração 33). O Lifesum é só **referência de funcionalidade**: o visual segue o design system do My Family Pal, como foi feito com o JEFIT no módulo 03. O que muda o que já estava sugerido virou pergunta nova (`ALI-P-21` a `ALI-P-36`); tudo o que veio do Lifesum está marcado **[sugestão ALI-P-NN]** até a decisão.

| Funcionalidade do Lifesum | No My Family Pal | Onde |
|---|---|---|
| Diário com as refeições do dia, data navegável e "Track" | Diário alimentar por membro, com as cinco refeições de `RN-INI-RESUMO-003` e "Comi o planejado" ligado ao cardápio da família | [`diario-alimentar`](capacidades/diario-alimentar/README.md) |
| "Recommended … kcal" em cada refeição | Faixa recomendada por refeição | `RF-ALI-DIARIO-013` |
| Topo do diário (consumido, restante, meta, cartões de macro) e "Daily intake" na busca | Resumo do dia com barra por macro e "Ajustar meta"; sem calorias gastas (`ALI-P-34`) | `RF-ALI-DIARIO-014` |
| Botão "+" com café da manhã, almoço, jantar, lanches e exercício | Botão "Adicionar" com as cinco refeições e "Exercício" (registro rápido do módulo 03) | `RF-ALI-DIARIO-015` |
| Detalhe da refeição: total, faixa, situação, % por macro, nutrientes, "Adjust my meal" | Detalhe da refeição registrada | `RF-ALI-DIARIO-016` |
| Itens escolhidos na busca (contador) | Adicionar vários alimentos de uma vez | `RF-ALI-DIARIO-017` |
| Detalhe do alimento: quantidade, "How much?", refeição, anéis de % e informação nutricional | Medidas do alimento, distribuição das calorias por macro, nutrientes opcionais | `RF-ALI-ALIMENTO-010`, `-013`, `-014` |
| "Verified by Lifesum" e favorito (coração) | Selo "Verificado" do catálogo base; favoritos da família e recentes por membro | `RF-ALI-ALIMENTO-015`, `RF-ALI-DIARIO-009` |
| Leitor de código de barras com lanterna e digitação | Leitor a partir do diário, além do catálogo | `RF-ALI-DIARIO-004`, `RF-ALI-ALIMENTO-002` |
| "Create food" em etapas, porção padrão ou personalizada, g ou mL | Cadastro em três etapas com valores da porção do rótulo; alimento líquido em mL; categoria | `RF-ALI-ALIMENTO-011`, `-012`, `-016` |
| Refeição salva com ingredientes, foto e "per serving" | Receita da família com ingredientes em medidas do alimento e valores por ingrediente; foto no backlog (`BL-ALI-RECEITA-01`) | `RF-ALI-RECEITA-008`, `-009` |
| "Adjust calories" e "Adjust macronutrients" (somar 100%) | Meta por calorias e % além da meta em gramas; restaurar padrão | `RF-ALI-MACRO-009`, `-011` |
| "My goal" (perder, manter, ganhar), peso, peso alvo, ritmo por semana, resultado em kcal e % | Meta sugerida para adultos a partir do objetivo de peso do módulo Saúde; nunca para dependentes | `RF-ALI-MACRO-010`, `-012` |
| "Dietary needs & preferences" (dietas e alergias) | Dieta e alergias por membro, respeitadas no cardápio de toda a família | [`preferencias-e-restricoes`](capacidades/preferencias-e-restricoes/README.md) |
| Registro por conversa (IA) | Registro pelo chat a partir de uma descrição livre; decisão adiada (ALI-P-33, `ADI-013`) | `04-assistente-ia`, `RF-IA-REGISTRO-001` |
| Hábitos (água), programas ("Sugar Detox"), comparar produtos, "Track with AI" por foto, calorias gastas ("Burned"), progresso e perfil Premium | Fora desta proposta (`ALI-P-30`, `ALI-P-34`); progresso e peso já estão no módulo 03 | — |

## Escopo

| Entra | Não entra (nesta fase) |
|---|---|
| Catálogo base de alimentos (pré-cadastrado; EUA inicialmente) com busca por nome e por código de barras | Curadoria do catálogo base (fica no backoffice: `01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base`) |
| Alimentos próprios da família | Efeito de fibras, sódio e açúcar no cardápio; metas desses nutrientes (decidido em 2026-12-12, ALI-P-14) |
| Receitas da família com ingredientes e macros calculados | Catálogo de receitas pré-cadastradas pela plataforma (decidido em 2026-12-12, ALI-P-11) |
| Meta diária de macros por membro (adulto, ou dependente definida pelo responsável) | Gasto calórico extra por atividade física na meta do dia (backlog `BL-ALI-MACRO-01`, ALI-P-16) |
| Cardápio semanal único da família, gerado pelo app, ajustável e aprovável; replicar refeição ou cardápio anterior (backlog, proposto) | Um cardápio por pessoa |
| Lista de compras única da família, preenchida pelo cardápio aprovado (pedido em 2026-12-24; antes fora da fase, ALI-P-18) | Mais de uma lista, preços, lojas e estoque da despensa |
| Catálogo inicial de alimentos gerado uma vez a partir das fontes (`RF-ALI-ALIMENTO-017`) | Uso pelo assistente, pedidos pontuais na geração e foto da receita: adiados até haver provedor de LLM (ADR-0024, `ADI-001`; `BL-ALI-CARDAPIO-01`, `BL-ALI-RECEITA-01`; revisão r02); integração com mercados; suplementação (`BL-ALI-DIARIO-01`) |
| Diário alimentar por membro, com o planejado e o consumo estimado nos dias futuros (decidido em 2026-12-12, ALI-P-21, ALI-P-31) | Hábitos (água), programas prontos, comparar produtos, registro por foto (decidido em 2026-12-12, ALI-P-30) |
| Meta por calorias e %; meta sugerida para adultos, com ritmo de 0,5% a 1% do peso por semana (decidido em 2026-12-12, ALI-P-15, ALI-P-23, ALI-P-24) | Meta sugerida para dependentes (nunca); registro sem conexão (offline só leitura, ALI-P-36) |
| Dieta e alergias por membro (decidido em 2026-12-12, ALI-P-26); nutrientes opcionais (decidido em 2026-12-12, ALI-P-27); medidas caseiras (decidido em 2026-12-12, ALI-P-28) | Metas de nutrientes além de calorias e macros |

Tecnologia (cálculo do cardápio, base do catálogo, leitura de código de barras) é decidida em `03-arquitetura`. Este módulo descreve só o comportamento.

## Atores

| Ator | Quem é | O que faz neste módulo |
|---|---|---|
| Administrador | Membro adulto com papel de administrador | Tudo o que o membro adulto faz; neste módulo não tem permissão a mais |
| Membro adulto | Adulto ativo da família | Cadastra alimentos e receitas, planeja e aprova o cardápio (decidido em 2026-12-12, ALI-P-05), gerencia a própria meta de macros e, como responsável, os dados de alimentação dos dependentes |
| Dependente com conta vinculada | Dependente que entra no app | Consulta o cardápio, receitas e alimentos; vê e altera a própria meta (decidido em 2026-12-07, PQ-026; revisto em 2026-12-08) |
| Responsável | **Qualquer membro adulto da família** (decidido em 2026-12-12, revisão r01 do 02); revê, para este módulo, `PQ-025` (responsáveis = administradores) e responde `PQ-214` | Define e altera a meta, o diário e as restrições do dependente |
| Operador | Equipe do produto (backoffice) | Cuida do catálogo base (outro módulo) |
| Assistente | Assistente de IA (ver `01-requisitos-funcionais/04-assistente-ia`) | Executa as ações do módulo **em nome do usuário do chat, com as permissões dele** |

Qualquer adulto da família gerencia os dependentes neste módulo, não só o administrador (decidido em 2026-12-12, revisão r01 do 02); a mudança na matriz do módulo 01 está em `DIV-015`. Permissões gerais: matriz em `01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/regras-de-negocio` (`RN-IDF-MEMBRO-012`). Complemento deste módulo:

| Ação | Administrador | Membro adulto | Dependente com conta vinculada |
|---|---|---|---|
| Ver cardápio, receitas e alimentos | ✓ | ✓ | ✓ (PQ-026) |
| Criar, editar e excluir receita e alimento próprio | ✓ | ✓ | ✗ |
| Gerar, ajustar e aprovar o cardápio | ✓ | ✓ (ALI-P-05) | ✗ |
| Ver e mudar a lista de compras | ✓ | ✓ | ✓ (decidido em 2026-12-23, ALI-P-43) |
| Ver e definir a **própria** meta de macros | ✓ | ✓ | ✓ (PQ-026, revisto em 2026-12-08) |
| Ver e definir a meta de macros de um **dependente** | ✓ | ✓ | ✗ |
| Ver o valor da meta de outro **adulto** | ✓ (PQ-028) | ✓ (PQ-028) | ✗ |
| Ver a cobertura (%) das metas de cada membro no cardápio | ✓ | ✓ | só a própria |
| Ver e registrar no **próprio** diário | ✓ | ✓ | ✓ (ALI-P-22) |
| Ver e registrar no diário de outro **adulto** | ✓ | ✓ (ALI-P-22) | ✗ |
| Ver e registrar no diário de um **dependente** | ✓ | ✓ | ✗ |
| Definir dieta e alergias (próprias / outro adulto / dependente) | ✓ / ✓ / ✓ | ✓ / ✓ / ✓ | só as próprias (ALI-P-26) |
| Calcular meta sugerida | ✓ adultos | ✓ adultos | ✗ (ALI-P-24) |
| Definir ou alterar a meta de outro **adulto** (sem delegação) | ✓ (PQ-028) | ✓ (PQ-028) | ✗ |

## Idioma, unidades e mercado

Decidido em 2026-12-07 (PQ-147, PQ-001): o app é multi-idioma desde o início (en-US e pt-BR) e a **unidade de medida é configuração do app**; internamente tudo é armazenado em unidades internacionais (SI) e convertido só na apresentação. O catálogo de alimentos considera o catálogo dos EUA inicialmente (mercado primário). Requisitos: `RN-ALI-ALIMENTO-011` e `-012`, `RN-ALI-RECEITA-003`. Internacionalização da interface: `02-requisitos-nao-funcionais/01-sistema/internacionalizacao`.

## Capacidades

| Capacidade | Resumo | Requisitos |
|---|---|---|
| [catalogo-de-alimentos](capacidades/catalogo-de-alimentos/README.md) | Catálogo base, busca por nome e código de barras, alimentos próprios, medidas, nutrientes, categoria, verificado | `RF-ALI-ALIMENTO-001` a `-020` |
| [catalogo-de-receitas](capacidades/catalogo-de-receitas/README.md) | Receitas da família, refeições em que se aplicam, ingredientes, macros calculados, valores por ingrediente | `RF-ALI-RECEITA-001` a `-012` |
| [macros-por-membro](capacidades/macros-por-membro/README.md) | Meta diária de macros por membro (gramas, ou calorias e %); meta sugerida para adultos; dependente pelo responsável | `RF-ALI-MACRO-001` a `-012` |
| [cardapio-semanal](capacidades/cardapio-semanal/README.md) | Cardápio único semanal gerado pelo app, ajustes, cobertura das metas, aprovação | `RF-ALI-CARDAPIO-001` a `-020` |
| [lista-de-compras](capacidades/lista-de-compras/README.md) | Lista única da família, preenchida pelo cardápio aprovado; escrever, marcar, reordenar e limpar | `RF-ALI-COMPRAS-001` a `-007` (novo, 2026-12-24) |
| [diario-alimentar](capacidades/diario-alimentar/README.md) | O que cada membro comeu, por dia e refeição, contra a meta; "Comi o planejado"; favoritos; faixa por refeição | `RF-ALI-DIARIO-001` a `-017` (novo, 2026-12-12) |
| [preferencias-e-restricoes](capacidades/preferencias-e-restricoes/README.md) | Dieta e alergias por membro; cardápio e avisos as respeitam | `RF-ALI-RESTRICAO-001` a `-006` (novo, 2026-12-12) |

## Estados e termos do módulo

| Termo | Definição curta | Casa da definição |
|---|---|---|
| Alimento do catálogo base | Item pré-cadastrado pela equipe, somente leitura para famílias | `RN-ALI-ALIMENTO-001` |
| Alimento da família | Item próprio da família, ou item do base adicionado ao catálogo da família | `RN-ALI-ALIMENTO-002` |
| Valores por 100 g | kcal, proteína, carboidrato e gordura por 100 g; base de todo cálculo | `RN-ALI-ALIMENTO-004` |
| Macros da receita | Soma dos ingredientes, por porção; sempre derivados | `RN-ALI-RECEITA-004` |
| Meta de macros | Gramas diárias de proteína, carboidrato e gordura de um membro; kcal derivada | `RN-ALI-MACRO-001` |
| Cobertura | Quanto do alvo de cada macro, de cada membro, o cardápio atinge no dia (em %) | `RN-ALI-CARDAPIO-005` |
| Cardápio semanal | Um por família e semana (segunda a domingo); estados **Rascunho** e **Aprovado** | `RN-ALI-CARDAPIO-001`, `-002` |
| Refeição do cardápio | Café da manhã, almoço, lanche da tarde, jantar e, opcional, lanche da noite (nomes de `RN-INI-RESUMO-003`) (INI-P-08; sem tipo "sobra"; replicar é feature de backlog, PQ-145) | `RN-ALI-CARDAPIO-003` |
| Porção por membro | Fração de porção que cada membro com meta come em cada refeição | `RN-ALI-CARDAPIO-004` |
| Ingrediente flexível | Ingrediente que o cardápio pode aumentar ou diminuir para chegar à meta de cada membro | `RN-ALI-RECEITA-014`, `RN-ALI-CARDAPIO-017` |
| Lista de compras | Lista única e permanente da família: a comprar e comprados | `RN-ALI-COMPRAS-001` |
| Item do cardápio, item escrito | Item que o app calcula a partir do cardápio aprovado; item de texto livre | `RN-ALI-COMPRAS-002` |
| Diário alimentar | O que um membro comeu num dia, por refeição | `RN-ALI-DIARIO-001` |
| Registro | Um item do diário (alimento, receita, refeição do cardápio ou calorias rápidas), com valores copiados no momento | `RN-ALI-DIARIO-001` |
| Restante | Meta − consumido no dia | `RN-ALI-DIARIO-003` |
| Medida | Forma de dizer a quantidade de um alimento (gramas, mL, fatia, colher…), com equivalência em g ou mL | `RN-ALI-ALIMENTO-013` |
| Meta sugerida | Meta de calorias e macros calculada para um adulto a partir do objetivo de peso | `RN-ALI-MACRO-013` |
| Restrições | Dieta e alergias ou intolerâncias de um membro | `RN-ALI-RESTRICAO-001` |

Termos já definidos em `00-visao/glossario` (seção 3). Os termos novos acima entram no glossário depois da aprovação do módulo (o glossário está aprovado e não foi alterado agora).

## Dependências

- Módulo `01-identidade-e-familia`: membros, dependentes, responsável, matriz de permissões.
- Módulo `04-assistente-ia`: catálogo de ferramentas e níveis de confirmação (`RN-IA-LIMITES-005`).
- Módulo `05-backoffice`: curadoria do catálogo base (`gestao-de-catalogo-base`), incluindo selo verificado, medidas, categorias, nutrientes e alérgenos dos itens base.
- Módulo `03-saude-e-exercicios`: objetivo de peso e registros de peso usados pela meta sugerida (`RN-ALI-MACRO-014`).
- Módulo `07-inicio`: nomes e janelas das refeições (`RN-INI-RESUMO-003`).
- Artefatos anexos: `_artefatos/catalogo-de-restricoes-alimentares`, `_artefatos/catalogo-de-nutrientes`, `_artefatos/catalogo-de-medidas-de-porcao`, `_artefatos/catalogo-de-categorias-de-alimentos`, `_artefatos/catalogo-de-objetivos-nutricionais`.
- RNF: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`, `desempenho` (geração do cardápio), `usabilidade-e-acessibilidade`, `02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs`.
- Arquitetura: `03-arquitetura/01-sistema/03-cqrs-e-eventos`, `03-arquitetura/01-sistema/06-integracoes` (fonte do catálogo base).
- Design: `05-design/_arquivo/0-prototipo-inicial` (telas `Cardapio`, `Receitas`, `Alimento`, `Assistente`).

## Dados sensíveis

**Metas de macros, diário alimentar, alergias e intolerâncias e os dados pessoais da meta sugerida (altura, sexo, data de nascimento, nível de atividade) são dados de saúde**, e os de dependentes são também dados de dependentes. Receitas e alimentos da família não são sensíveis. Adultos veem e editam as metas uns dos outros (decidido em 2026-12-07, PQ-028); retenção do histórico de metas e exclusão ao sair da família ou excluir a conta: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade` (e `IDF-P-11`). O módulo mostra o aviso de que o app **não substitui orientação de profissional de saúde** (decidido em 2026-12-12, ALI-P-15).

## Perguntas em aberto

As linhas marcadas "Decidido em 2026-12-07" têm a resposta do responsável (revisão da iteração 07); as marcadas "Decidido em 2026-12-12" vêm da [revisão r01 do módulo](../../10-revisoes-de-requisitos/02-alimentacao/revisoes/2026-12-12-r01/resumo.md) (ata: `08-governanca/atas-e-decisoes/2026-12-12-revisao-r01-alimentacao.md`). Seguem abertas só `ALI-P-09` e `ALI-P-12` (parcialmente decididas) e `ALI-P-33` (adiada). Nos requisitos, a marca **[sugestão ALI-P-NN]** virou **(decidido em 2026-12-12, ALI-P-NN)**.

| # | Pergunta | Sugestão registrada | Afeta |
|---|---|---|---|
| ALI-P-01 | Quais refeições do dia entram no cardápio e como tratar sobras? O protótipo traz café da manhã, almoço, lanche e jantar; é comum (hipótese a validar) o jantar do dia anterior virar almoço | **Decidido em 2026-12-07 (PQ-145):** quatro refeições padrão; **sem tipo "sobra"**; copiar/replicar uma refeição ou cardápio anterior entra como feature de backlog ("replicar"/"duplicar", `RF-ALI-CARDAPIO-010` e `-012`). Lista de compras fora da fase 1 | `RF-ALI-CARDAPIO-001`, `-010`, `RN-ALI-CARDAPIO-003` |
| ALI-P-02 | A meta é em gramas de macros, em calorias, ou ambos? | **Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão.** Meta em gramas por dia de proteína, carboidrato e gordura, cada macro opcional (ao menos um; ex.: "proteína 30 g" para um dependente); calorias derivadas (4/4/9 kcal por g) e exibidas só quando os três estão definidos | `RF-ALI-MACRO-001`, `RN-ALI-MACRO-001`, `-002` |
| ALI-P-03 | O que significa "meta atendida"? O protótipo mostra cobertura entre 93% e 102% | **Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão.** Atendida quando cada macro do dia fica entre 90% e 110% do alvo; a faixa é um parâmetro do produto | `RF-ALI-CARDAPIO-003`, `RN-ALI-CARDAPIO-005` |
| ALI-P-04 | Como as porções por membro são definidas? O protótipo mostra porções diferentes por pessoa (ex.: 1,5 / 1 / 1,2) | **Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão.** O app calcula, em passos de 0,25 porção, entre 0,5 e 3 por refeição; membro sem meta come 1 porção e não entra no cálculo | `RF-ALI-CARDAPIO-002`, `-004`, `RN-ALI-CARDAPIO-004` |
| ALI-P-05 | Quem gera, ajusta e aprova o cardápio? Editar um cardápio aprovado o devolve a rascunho? | **Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão.** Qualquer membro adulto; dependente com conta só vê. Editar um aprovado mantém "Aprovado" e registra a alteração | `RF-ALI-CARDAPIO-004`, `-005`, `RN-ALI-CARDAPIO-002` |
| ALI-P-06 | Restrições e preferências: pedidos pontuais ("sem peixe") valem só para a geração? Existem restrições permanentes por membro (alergias, evitar ultraprocessados, açúcar adicionado)? | **Pedidos pontuais adiados em 2026-12-12 (revisão r02 do módulo 02): dependem do assistente e do LLM (`BL-ALI-CARDAPIO-01`).** **Confirmado em 2026-12-12 (revisão r01 do módulo 02).** Só pedidos pontuais por geração (excluir alimento, categoria ou receita; refeição mais leve). Restrições permanentes por membro ficam para uma fase futura **Revista em 2026-12-12 pela (decidido em 2026-12-12, ALI-P-26)** (referência Lifesum). | `RF-ALI-CARDAPIO-007`, `RN-ALI-CARDAPIO-008` |
| ALI-P-07 | O que fazer quando o catálogo de receitas não permite atingir as metas (poucas receitas, metas incompatíveis)? | **Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão.** Gerar o melhor possível, mostrar a cobertura e um aviso; nunca inventar receitas | `RF-ALI-CARDAPIO-009`, `RN-ALI-CARDAPIO-007` |
| ALI-P-08 | Quantas vezes uma receita pode repetir na semana? | **Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão.** No máximo 2 vezes por semana, quando houver receitas suficientes | `RN-ALI-CARDAPIO-006` |
| ALI-P-09 | Quais unidades de medida os ingredientes aceitam? | **Parcialmente decidido em 2026-12-07 (PQ-147):** unidade de medida configurável no app; armazenamento em unidades internacionais (g, mL) e conversão só na apresentação. Medidas caseiras (xícara, colher) seguem fora desta fase (sugestão) **Revista em 2026-12-12 pela (decidido em 2026-12-12, ALI-P-28)** (referência Lifesum). | `RF-ALI-RECEITA-003`, `RN-ALI-RECEITA-003` |
| ALI-P-10 | Quem edita e exclui receitas? A exclusão afeta cardápios já planejados? | **Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão.** Qualquer membro adulto; excluir pede confirmação simples e não altera cardápios existentes (o cardápio guarda uma cópia dos macros da receita no momento da geração) | `RF-ALI-RECEITA-004`, `-005`, `RN-ALI-RECEITA-006` |
| ALI-P-11 | Existe um catálogo de receitas pré-cadastradas pela plataforma? | **Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão.** Não nesta fase; só receitas da família | escopo |
| ALI-P-12 | Qual a fonte do catálogo base (tabelas oficiais, base colaborativa, licenciada) e quem a mantém? | **Parcialmente decidido em 2026-12-07 (PQ-147):** o catálogo base considera o catálogo dos EUA inicialmente (fontes candidatas: USDA FoodData Central e Open Food Facts); a fonte final e a manutenção pelo backoffice seguem para a arquitetura | `RF-ALI-ALIMENTO-001`, `RF-BKO-CATBASE-*` |
| ALI-P-13 | Alimento do catálogo base pode ser alterado pela família? Alterações no base afetam receitas existentes? | **Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão.** Família não altera o base; "adicionar ao catálogo da família" cria um alimento próprio vinculado, com valores copiados e porção padrão editável. Mudanças no base não alteram retroativamente o alimento da família | `RF-ALI-ALIMENTO-004`, `RN-ALI-ALIMENTO-003` |
| ALI-P-14 | Outros nutrientes (fibras, sódio, açúcar adicionado) entram? Famílias podem querer limitar açúcar adicionado e ultraprocessados (hipótese a validar) | **Decidido em 2026-12-12 (revisão r01 do módulo 02):** Só exibir fibras, açúcares, sódio e os outros nutrientes do catálogo, sem efeito no cardápio nem metas desses nutrientes. _Sugestão anterior:_ Fora desta fase; só kcal, proteína, carboidrato e gordura **Revista em 2026-12-12 pela (decidido em 2026-12-12, ALI-P-27)** (referência Lifesum). | `RN-ALI-ALIMENTO-004` |
| ALI-P-15 | O app sugere metas ou limites (ex.: para crianças)? | **Decidido em 2026-12-12 (revisão r01 do módulo 02):** Para perder ou ganhar peso, ritmo de 0,5% a 1% do peso corporal por semana, a partir do gasto em repouso informado pela pessoa ou calculado (peso, altura, idade, sexo e nível de atividade física semanal). _Sugestão anterior:_ Não: só guarda o que o usuário informa e exibe aviso de que não substitui profissional de saúde **Revista em 2026-12-12 pela (decidido em 2026-12-12, ALI-P-24)** (referência Lifesum). | `RF-ALI-MACRO-001`, `-002` |
| ALI-P-16 | A meta varia por dia da semana (treino/descanso)? Guarda-se histórico de alterações? | **Decidido em 2026-12-12 (revisão r01 do módulo 02):** Uma meta única para todos os dias da semana; o gasto calórico extra das atividades físicas fica no backlog (`BL-ALI-MACRO-01`); alterações continuam guardadas como versões. _Sugestão anterior:_ Uma meta diária única por membro; alterações guardadas como versões com data, prazo de retenção em privacidade | `RF-ALI-MACRO-004`, `-008` |
| ALI-P-17 | Quem vê o quê sobre as metas dos outros? O protótipo mostra a cobertura por pessoa, com nome | **Decidido em 2026-12-07 (PQ-028):** adultos veem os valores das metas uns dos outros (não só a cobertura em %); dependente com os responsáveis | `RF-ALI-MACRO-007`, `RF-ALI-CARDAPIO-003`, `RN-ALI-MACRO-006` |
| ALI-P-18 | A lista de compras semanal (derivada do cardápio) entra neste módulo? Organizar as compras é parte da rotina de quem planeja (hipótese a validar) | **Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão.** Fora desta fase; candidata à próxima, a partir do cardápio aprovado | escopo |
| ALI-P-19 | Um adulto pode gerir a meta (e o plano) de outro adulto, por delegação? Cenário plausível a validar: um adulto planeja a dieta do cônjuge | **Decidido em 2026-12-07 (PQ-028 e PQ-144):** sem delegação; todo adulto vê e edita a meta de outro adulto | `RF-ALI-MACRO-006`, `RN-ALI-MACRO-007` |
| ALI-P-20 | Cardápios de semanas passadas são guardados? Por quanto tempo? | **Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão.** Sim, para consulta; retenção em RNF | `RF-ALI-CARDAPIO-008` |
| ALI-P-21 | O módulo ganha um **diário alimentar** (o que cada membro comeu), como no Lifesum? Hoje o módulo só planeja | **Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão.** Sim, por membro, ao lado do cardápio; "Comi o planejado" registra a refeição do cardápio com a porção do membro; a cobertura do cardápio continua sendo o plano (PQ-270) | `RF-ALI-DIARIO-*` |
| ALI-P-22 | Quem vê e registra o diário de outro membro? | **Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão.** Aplicar a regra de adultos (decidida em 2026-12-07): todo adulto vê e edita o diário de outro adulto; dependente com os responsáveis; dependente com conta registra o próprio (PQ-271) | `RF-ALI-DIARIO-011`, `RN-ALI-DIARIO-008` |
| ALI-P-23 | A meta pode ser definida por **calorias e distribuição em %**, além de gramas? | **Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão.** Sim, dois modos; os gramas continuam sendo a meta guardada; % inteiros que somam 100% (PQ-272) | `RF-ALI-MACRO-009`, `-011` |
| ALI-P-24 | O app **calcula uma meta sugerida** a partir do objetivo de peso (revê `ALI-P-15`)? | **Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão.** Sim, só para adultos: Mifflin-St Jeor × nível de atividade, ajuste pelo ritmo (7.700 kcal/kg), piso por sexo, conta à mostra, aviso de saúde, a pessoa aceita ou ajusta; nunca para dependentes (PQ-273) | `RF-ALI-MACRO-010`, `-012`, `RN-ALI-MACRO-004` |
| ALI-P-25 | Onde ficam altura, sexo, data de nascimento e nível de atividade? `RN-IDF-MEMBRO-009` diz que o app não coleta data de nascimento, mas `RF-SAU-PROGRESSO-008` já pede sexo e idade (`DIV-012`) | **Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão.** Num "perfil de saúde" do membro no módulo 03, opcional, pedido só quando uma conta precisa (gordura estimada, meta sugerida); revisar a frase de `RN-IDF-MEMBRO-009` para "não coleta no cadastro" (PQ-274) | `RN-ALI-MACRO-015`, `RF-SAU-PROGRESSO-008` |
| ALI-P-26 | **Restrições permanentes** por membro (dieta e alergias) entram agora (revê `ALI-P-06`)? | **Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão.** Sim; catálogo fechado de dietas e alérgenos (principais alérgenos dos EUA); o cardápio exclui receitas incompatíveis com quem come a refeição; avisos sem bloquear (PQ-275) | `RF-ALI-RESTRICAO-*` |
| ALI-P-27 | **Nutrientes além dos macros** (fibras, açúcares, sódio…) entram (revê `ALI-P-14`)? | **Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão.** Sim, opcionais, só para exibir e somar; metas continuam só de calorias e macros (PQ-276) | `RF-ALI-ALIMENTO-013`, `RF-ALI-DIARIO-012`, `RF-ALI-RECEITA-009` |
| ALI-P-28 | **Medidas caseiras e porções nomeadas** (fatia, colher, xícara) entram (revê parte de `ALI-P-09`)? | **Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão.** Sim; cada medida tem equivalência em g ou mL; volume para sólido só com densidade; cadastro pelos valores da porção do rótulo (PQ-277) | `RF-ALI-ALIMENTO-010`, `-016`, `RF-ALI-RECEITA-008` |
| ALI-P-29 | O diário mostra uma **faixa recomendada de calorias por refeição**? | **Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão.** Sim, para quem tem meta de calorias: participação por refeição do artefato ± 5 pontos; só informativa (PQ-278) | `RF-ALI-DIARIO-013` |
| ALI-P-30 | Hábitos (água), programas prontos (ex.: "Sugar Detox"), comparar produtos no leitor e registro por foto entram? | **Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão.** Fora desta proposta; água é candidata à próxima fase; registro por foto depende do provedor de LLM (ADR-0024 adiado) (PQ-279) | escopo |
| ALI-P-31 | O diário aceita **datas futuras**? | **Decidido em 2026-12-12 (revisão r01 do módulo 02):** Sim: dias futuros mostram as refeições planejadas no cardápio, com a porção do membro, e o consumo estimado se ele seguir o planejado; registrar continua só hoje e no passado. _Sugestão anterior:_ Não: hoje e passado; o futuro é o cardápio (PQ-280) | `RF-ALI-DIARIO-002`, `RN-ALI-DIARIO-005` |
| ALI-P-32 | Existe um selo de **alimento verificado**? | **Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão.** Sim, marcado pelo operador nos itens do catálogo base; alimentos da família nunca são verificados (PQ-281) | `RF-ALI-ALIMENTO-015` |
| ALI-P-33 | O assistente registra refeições a partir de uma **descrição livre** ("comi dois ovos e um pão")? | **Adiado em 2026-12-12 (revisão r01 do módulo 02, `ADI-013`):** o requisito fica no módulo do assistente e é decidido quando ele for desenvolvido. _Sugestão anterior:_ Sim (`RF-IA-REGISTRO-001`): mapeia para alimentos do catálogo, mostra um cartão para confirmar, nunca inventa valores (PQ-282) | `RF-IA-REGISTRO-001` |
| ALI-P-34 | O diário mostra **calorias gastas em exercício** e as soma ao restante, como o Lifesum ("Burned")? | **Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão.** Não nesta fase: o app não estima gasto calórico (precisaria de peso, intensidade e dado de saúde a mais); o restante é meta − consumido; o botão "Adicionar" leva ao registro rápido de treino do módulo 03 (PQ-283) | `RF-ALI-DIARIO-014`, `RN-ALI-DIARIO-015` |
| ALI-P-35 | Onde fica o **Diário** na navegação? `RN-APP-NAV-008` (aprovada) dá a Alimentação as seções Cardápio · Receitas · Alimentos (`DIV-014`) | **Decidido em 2026-12-12 (revisão r01 do módulo 02): aceita a sugestão.** Quarta seção, "Cardápio · Diário · Receitas · Alimentos", abrindo em Cardápio como hoje; metas e restrições abrem a partir do Diário, do Cardápio e do perfil do membro (PQ-284) | `RN-APP-NAV-008`, `RF-ALI-DIARIO-001` |
| ALI-P-36 | O diário aceita **registro sem conexão** (exceção ao ADR-0042)? | **Decidido em 2026-12-12 (revisão r01 do módulo 02):** Não: ações são online first; sem conexão o diário é só leitura (ADR-0049 rejeitado). _Sugestão anterior:_ Sim, só nos apps mobile e só no próprio diário ou no do dependente, com itens já guardados no aparelho (ADR-0049) (PQ-285) | `RN-ALI-DIARIO-019` |
| ALI-P-37 | Quantas **receitas por refeição** o guia de primeiro uso pede antes de gerar o primeiro cardápio (`BL-ALI-GUIA-01`, "pelo menos 2 ou 3")? | **Decidido em 2026-12-19 (revisão r18 do módulo 02): aceita a sugestão.** Café da manhã 2, almoço e jantar 3, lanche 2: com no máximo 2 usos por semana (`RN-ALI-CARDAPIO-006`), 3 receitas cobrem 6 dos 14 almoços e jantares sem repetir mais que o permitido, e 2 cobrem 4 dos 7 cafés e lanches; o melhor esforço completa o resto (PQ-377) | `RN-ALI-CARDAPIO-014`, `RF-ALI-CARDAPIO-013` |
| ALI-P-38 | Até quanto o cardápio pode mudar um **ingrediente flexível**? | **Decidido em 2026-12-22 (revisão r20 do módulo 02): aceita a sugestão.** Entre **metade e o dobro** da quantidade da receita para a porção do membro (parâmetro do produto). Dá folga para a meta sem virar outro prato; acima disso, fica o aviso de meta não atendida (PQ-436) | `RN-ALI-CARDAPIO-017`, `RF-ALI-CARDAPIO-014` |
| ALI-P-39 | A pessoa pode **mudar à mão** a quantidade de um ingrediente flexível no cardápio? | **Decidido em 2026-12-22 (revisão r20 do módulo 02): aceita a sugestão.** Sim, em "Ajustar refeição", qualquer adulto e para qualquer membro. A mudança fica como manual e é descartada ao gerar de novo, como já acontece com a porção (PQ-437) | `RN-ALI-CARDAPIO-018`, `RF-ALI-CARDAPIO-014` |
| ALI-P-40 | "Ajustar refeição" mostra o **total a preparar** de cada ingrediente flexível? | **Decidido em 2026-12-22 (revisão r20 do módulo 02): aceita a sugestão.** Sim, a soma do que cada membro come. Com quantidades diferentes por pessoa, quem cozinha precisa do total (PQ-438) | `RN-ALI-CARDAPIO-018`, `RF-ALI-CARDAPIO-014` |
| ALI-P-41 | Com ingredientes flexíveis, as **porções inteiras** continuam mudando por membro (0,5 a 3)? | **Decidido em 2026-12-22 (revisão r20 do módulo 02): aceita a sugestão.** Sim: primeiro as porções, como hoje, que acertam as calorias; depois os ingredientes flexíveis, que acertam os macros que faltam. Sem as porções, uma pessoa com meta de calorias muito maior esbarraria no limite dos ingredientes (PQ-439) | `RN-ALI-CARDAPIO-017`, `RN-ALI-CARDAPIO-004`, `RF-ALI-CARDAPIO-014` |
| ALI-P-42 | Os ingredientes entram na lista **sozinhos ao aprovar** o cardápio, ou só quando alguém toca em "Adicionar à lista"? | **Decidido em 2026-12-23 (revisão r22 do módulo 02): aceita a sugestão.** Sozinhos, ao aprovar. É o que faz a lista ser automática, e quem já tem algo em casa remove com dois toques (PQ-1220) | `RN-ALI-COMPRAS-003`; `RF-ALI-COMPRAS-002` |
| ALI-P-43 | O **dependente com conta** pode mexer na lista (adicionar, marcar, remover, limpar)? | **Decidido em 2026-12-23 (revisão r22 do módulo 02): aceita a sugestão.** Sim, como qualquer membro. A lista não mostra metas nem dados de saúde, e pedir algo que acabou é útil para todos (PQ-1221) | `RN-ALI-COMPRAS-013`; `RF-ALI-COMPRAS-001` |
| ALI-P-44 | Na primeira versão, dá para **marcar itens sem conexão**? | **Decidido em 2026-12-23 (revisão r22 do módulo 02): aceita a sugestão.** Não: a lista guardada aparece, mas marcar pede conexão, como no resto do app. No mercado com sinal ruim isso vai incomodar, então `BL-ALI-COMPRAS-01` seria a primeira melhoria depois. Fazer já exige uma exceção ao ADR-0042 e regras para juntar mudanças de aparelhos diferentes (PQ-1222) | `RN-ALI-COMPRAS-015`; `RF-ALI-COMPRAS-001` |
| ALI-P-45 | Os **alimentos do dia a dia** de cada membro (`RN-ALI-MACRO-017`) também entram na lista? | **Decidido em 2026-12-23 (revisão r22 do módulo 02): aceita a sugestão.** Não por enquanto: eles não aparecem no cardápio, e a pessoa não entenderia de onde vieram. Quem quiser escreve o item (PQ-1223) | `RN-ALI-COMPRAS-004`; `RF-ALI-COMPRAS-002` |
| ALI-P-46 | Os **comprados** somem sozinhos depois de um tempo? | **Decidido em 2026-12-23 (revisão r22 do módulo 02): aceita a sugestão.** Sim, 30 dias depois de marcados, além do botão "Limpar comprados". Evita acumular centenas de itens antigos (PQ-1224) | `RN-ALI-COMPRAS-012`; `RF-ALI-COMPRAS-007` |
| ALI-P-47 | Por onde se **abre** a lista? | **Decidido em 2026-12-23 (revisão r22 do módulo 02): aceita a sugestão.** Por um ícone no topo do Cardápio e por "Ver lista" ao aprovar. Uma quinta seção em Alimentação apertaria as quatro atuais no celular (PQ-1225) | `RF-ALI-COMPRAS-001`; tela `Cardapio` |
| ALI-P-52 | Os produtos de marca aparecem também na **busca por nome**, ou só pelo código de barras? | **Decidido em 2026-12-24 (revisão r25 do módulo 02): aceita a sugestão.** Também na busca, depois dos alimentos genéricos. Quem escreve a marca vê os produtos dela primeiro. Só pelo código, quem usa o web teria que digitar os números (PQ-1710) | `RN-ALI-ALIMENTO-022` (e); `RF-ALI-ALIMENTO-020` |
| ALI-P-53 | O nome do produto de marca é **traduzido** para o português? | **Decidido em 2026-12-24 (revisão r25 do módulo 02): aceita a sugestão.** Não. Fica o nome da embalagem, ou o nome em português que a própria fonte trouxer. A tradução automática já trocou centenas de nomes de alimentos (`DEC-1561`), e não dá para revisar centenas de milhares (PQ-1711) | `RN-ALI-ALIMENTO-022` (c); `RF-ALI-ALIMENTO-020` |
| ALI-P-54 | O **"pode conter"** do rótulo conta como alérgeno do produto? | **Decidido em 2026-12-24 (revisão r25 do módulo 02): aceita a sugestão.** Sim. O app avisa a mais, e nunca a menos, quem tem alergia. O aviso não bloqueia o registro (PQ-1712) | `RN-ALI-ALIMENTO-022` (d); `RF-ALI-ALIMENTO-020` |
| ALI-P-55 | Como **oferecer a cópia adaptada** dos dados, que a licença ODbL pede quando o app os usa em público? | **Decidido em 2026-12-24 (revisão r25 do módulo 02): aceita a sugestão.** Um arquivo público para baixar, com link em "Licenças e atribuições". A carga pode ir para `dev` antes; em `prod`, só com o link no ar. O texto desse link entra numa rodada do módulo 01. A validação jurídica segue na PQ-050 (PQ-1713) | `RN-ALI-ALIMENTO-022` (g); `RF-IDF-SOBRE-005`; ADR-0046 |
| ALI-P-56 | Um produto de marca, ou a cópia dele no catálogo da família, mostra o **selo de dieta** ("Vegano", "Vegetariano")? | **Decidido em 2026-12-25 (revisão r27 do módulo 02): aceita a sugestão.** Não. A fonte muitas vezes não diz se o produto serve à dieta, e o app não separa esse silêncio do que a família marcou. O que a família marcar vale para os avisos e para o cardápio, e a tela do web já funciona assim. Mostrar pede um campo novo no serviço, que diga quem marcou (PQ-1940) | `RN-ALI-ALIMENTO-022` (f); `RF-ALI-ALIMENTO-020` |
| ALI-P-57 | Na cobertura do cardápio, o app **marca o macro atendido** (entre 90% e 110% da meta)? Hoje a tela aprovada mostra só a porcentagem: 97% e 80% aparecem do mesmo jeito | **Decidido em 2026-12-25 (revisão r27 do módulo 02): aceita a sugestão.** Sim. O selo de sucesso "Meta atendida", que já existe no design system, entra ao lado da porcentagem nos três apps e responde de relance se o dia está bom. O protótipo `Cardapio` e o texto voltam para aprovação antes do código. Se a resposta for não, sai do cenário e da regra a frase que pede a marca (PQ-1950) | `RN-ALI-CARDAPIO-005`; `RF-ALI-CARDAPIO-003` |
| ALI-P-58 | Numa receita com ingrediente flexível, se mudar só os flexíveis **não fecha a meta**, o app muda a porção como último recurso? | **Decidido em 2026-12-27 (revisão r33 do módulo 02): aceita a sugestão.** Não. A porção fica em 1 e o app avisa que a meta não fechou. É o que o pedido diz (e revê, para essas receitas, a `ALI-P-41`), e ninguém é surpreendido com duas porções do prato. Quem quiser muda a porção à mão (PQ-2360) | `RN-ALI-CARDAPIO-019`; `RF-ALI-CARDAPIO-017` C03 |
| ALI-P-59 | Até onde o app pode **aumentar ou diminuir** um ingrediente flexível sozinho? Hoje vai de metade ao dobro da receita (`ALI-P-38`) | **Decidido em 2026-12-27 (revisão r33 do módulo 02): aceita a sugestão.** De metade ao triplo. Antes a porção ia até 3 e os flexíveis até o dobro dela; sem mudar a porção, o dobro deixaria mais dias fora da meta. À mão, a pessoa vai de 0 até quanto quiser (PQ-2361) | `RN-ALI-CARDAPIO-017`; `RF-ALI-CARDAPIO-014` C05 |
| ALI-P-60 | No diário, o prato vira **um registro com os ingredientes dentro** ou **um registro separado para cada ingrediente**? | **Decidido em 2026-12-27 (revisão r33 do módulo 02): aceita a sugestão.** Um registro por prato, com os ingredientes sempre à vista abaixo dele. O dia continua fácil de ler, e editar, copiar ou remover o almoço é um toque só (PQ-2362) | `RN-ALI-DIARIO-021`; `RF-ALI-DIARIO-018` |
| ALI-P-61 | Ao registrar, dá para ajustar também os ingredientes que **não são flexíveis**? | **Decidido em 2026-12-27 (revisão r33 do módulo 02): recusada a sugestão.** Sim, no diário: a pessoa pode não ter um ingrediente em casa e não ter usado. Cada um pode ser tirado ou ter a quantidade mudada, sem impacto no cardápio (PQ-2363) | `RN-ALI-DIARIO-022`; `RF-ALI-DIARIO-019` C09 a C13 |
| ALI-P-62 | No passo a passo, cada tela é **um dia com todas as refeições** ou **uma refeição por vez**? | **Decidido em 2026-12-27 (revisão r33 do módulo 02): aceita a sugestão.** Um dia por tela, com uma refeição aberta de cada vez. São 7 passos em vez de 28, e a pessoa vê o dia fechar a meta enquanto escolhe (PQ-2364) | `RN-ALI-CARDAPIO-021`; `RF-ALI-CARDAPIO-016` |
| ALI-P-63 | O que acontece com as refeições que a pessoa **não escolheu** no passo a passo? | **Decidido em 2026-12-27 (revisão r33 do módulo 02): aceita a sugestão.** O app oferece "Completar com o app" em qualquer passo e no resumo, sem mexer no que foi escolhido. Se a pessoa criar assim mesmo, a refeição fica vazia, com aviso (PQ-2365) | `RN-ALI-CARDAPIO-021`, `-022`; `RF-ALI-CARDAPIO-016` C07 |
| ALI-P-64 | Se a pessoa **sai no meio** do passo a passo, onde ficam as escolhas? | **Decidido em 2026-12-27 (revisão r33 do módulo 02): aceita a sugestão.** No aparelho dela, por até 7 dias. O cardápio da família só muda no fim, e não aparece um cardápio pela metade para os outros. O limite é não dar para continuar em outro aparelho (PQ-2366) | `RN-ALI-CARDAPIO-022`; `RF-ALI-CARDAPIO-016` C11 |
| ALI-P-65 | O **alimento composto** também pode ter ingrediente flexível? | **Decidido em 2026-12-27 (revisão r33 do módulo 02): aceita a sugestão.** Agora não. Os ingredientes dele aparecem no diário, mas a marca de flexível continua só nas receitas. Pode entrar depois, como um requisito próprio (PQ-2367) | `RN-ALI-DIARIO-021`; `RF-ALI-DIARIO-018` C03 |
| ALI-P-66 | Se o cardápio fica pronto em menos de um segundo, a tela "gerando" **espera um pouco** para mostrar a animação e as frases? | **Decidido em 2026-12-27 (revisão r34 do módulo 02): aceita a sugestão.** Sim: fica até a terceira frase, cerca de 5 segundos, com "Ver agora" para pular. O cálculo costuma ser rápido, e sem esse tempo a animação quase não apareceria (PQ-2368) | `RN-ALI-CARDAPIO-023`; `RF-ALI-CARDAPIO-018` C03 |
