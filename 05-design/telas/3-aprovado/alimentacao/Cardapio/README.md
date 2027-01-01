---
id: TELA-ALI-CARDAPIO
status: aprovado
modulo: alimentacao
componentes: [Button, IconButton, Banner, Badge, Avatar, Card, Chip, Field, Checkbox, ListItem, EmptyState, ProgressBar, SegmentedControl, TopBar, TabBar, NavigationRail, ActionDock, Sheet, Snackbar, MealCard, SetupGuide, BannerStack, EnergySummaryCompact, StepProgress, Slider, ModuleScene]
deriva_de: [01-requisitos-funcionais/02-alimentacao, 05-design/telas/alimentacao.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-31
aprovado_em: 2026-12-19
---

# Cardápio

Protótipo: [`Cardapio.dc.html`](Cardapio.dc.html) (abrir por um servidor local, ver [como abrir](../../../alimentacao.md#como-abrir)). **Rascunho**: aguarda a revisão do responsável (rodada do módulo 02).

| | |
|---|---|
| Estados (`?state=`) | `semana`, `semanaAtendida`, `semanaFlexivel`, `semanaVarios`, `guia`, `vazio`, `montarContinuar`, `montarInicio`, `montarDia`, `montarVarios`, `montarVariosPronto`, `montarDiaPronto`, `montarCopiar`, `montarCopiarPrimeiro`, `montarCopiado`, `montarRepetir`, `montarCompletando`, `montarResumo`, `montarSubstituir`, `gerar`, `gerando`, `gerandoDemorado`, `gerandoMovimentoReduzido`, `rascunho`, `avisos`, `doisAvisos`, `aprovar`, `aprovado`, `refeicao`, `refeicaoNaoLida`, `refeicaoFlexivel`, `refeicaoFlexivelAjustada`, `refeicaoFlexivelMarina`, `refeicaoFlexivelLia`, `refeicaoVarios`, `trocarReceita`, `duplicarRefeicao`, `duplicarSemana`, `maisAcoes`, `limparDia`, `diaLimpo`, `descartar`, `descartado`, `semanaPassada`, `hoje`, `hojeFlexivel` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): uma coluna no celular; a partir de `expanded`, a cobertura das metas fica à esquerda e as refeições do dia à direita; NavigationRail a partir de `medium` |
| Requisitos | RF-ALI-CARDAPIO-001 a -021; RF-ALI-COMPRAS-001, -002, -008; RF-ALI-RESTRICAO-004; RF-ALI-MACRO-007; decisões ALI-P-04, ALI-P-20, ALI-P-26, ALI-P-35 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [Chip](../../../../design-system/componentes/3-aprovado/Chip/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [ProgressBar](../../../../design-system/componentes/3-aprovado/ProgressBar/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md), [MealCard](../../../../design-system/componentes/3-aprovado/MealCard/README.md), [SetupGuide](../../../../design-system/componentes/3-aprovado/SetupGuide/README.md), [BannerStack](../../../../design-system/componentes/3-aprovado/BannerStack/README.md), [EnergySummaryCompact](../../../../design-system/componentes/3-aprovado/EnergySummaryCompact/README.md), [StepProgress](../../../../design-system/componentes/3-aprovado/StepProgress/README.md), [ModuleScene](../../../../design-system/componentes/3-aprovado/ModuleScene/README.md), [Slider](../../../../design-system/componentes/3-aprovado/Slider/README.md) (em revisão) |

Seção "Cardápio", a segunda da alimentação, depois do Diário (`RN-APP-NAV-008`, DEC-526); deslizar muda a semana (RF-ALI-CARDAPIO-008 C03). O cardápio é **um só para a família**; cada refeição usa o [MealCard](../../../../design-system/componentes/3-aprovado/MealCard/README.md) aprovado, com as porções de cada membro. A cobertura das metas por pessoa fica num painel (ProgressBar), com visibilidade por `RF-ALI-MACRO-007`. Gerar abre um Sheet com o lanche da noite opcional e substituir o rascunho (pedidos pontuais no backlog, `BL-ALI-CARDAPIO-01`); quando as metas não fecham, um Banner `warning` explica e aponta para receitas ou metas. A geração é feita no serviço (ADR-0050).

Estados e o que cada um mostra: `semana`, `rascunho`, `aprovar` e `aprovado` mostram e aprovam a semana; `guia` é o guia de primeiro uso (componente SetupGuide, RF-ALI-CARDAPIO-013), para a família que nunca teve cardápio; `vazio`, `gerar`, `gerando` e `avisos` a geração; `refeicao`, `trocarReceita` e `duplicarRefeicao` o ajuste de uma refeição (`trocarReceita` com as porções sugeridas que mantêm as calorias, RN-ALI-CARDAPIO-009, DEC-526; `duplicarRefeicao` com a refeição de destino, a mesma por padrão, DIV-205); `duplicarSemana` e `semanaPassada` as semanas anteriores; `hoje` o cardápio do dia.

Navegação (RN-APP-NAV-006): os estados `hoje` são telas internas, abertas com "Voltar"; no `compact` não mostram a barra de abas, e de `medium` em diante o rail continua. Sincronizado com o requisito em 2026-12-14.

Sincronização da rodada r11 (2026-12-14, liberada pelo responsável), para alinhar o protótipo ao requisito e aos três apps:

- `rascunho` e `aprovado` (antes `avisos`) mostram a próxima semana com o cabeçalho "Próxima semana · 14 a 20 de dezembro", os avisos de meta e de poucas receitas (`RF-ALI-CARDAPIO-009`, `RF-ALI-RESTRICAO-004`), os chips dos dias e, de `medium` em diante, a cobertura ao lado das refeições do dia.
- `avisos` passa a ser o rascunho com os avisos; `gerar` abre o Sheet sobre o rascunho, com "Substituir o rascunho atual" marcado.
- `gerar` descreve as restrições de cada membro como o catálogo de restrições as nomeia.
- `semanaPassada` ganha os chips dos dias e perde o botão de ajustar (semana passada não se edita).
- `refeicao` e `duplicarSemana` sem o ícone à esquerda dos itens; porções de exemplo em 1.
- Sheets `gerar`, `duplicarRefeicao` e `duplicarSemana` com o botão Fechar no cabeçalho.

Avisos dispensáveis e empilhados (feedback ALI-04, rodada r19 do 02, `RN-ALI-CARDAPIO-015`):

- `rascunho` e `aprovado` mostram os avisos de atenção numa pilha recolhida (componente [BannerStack](../../../../design-system/componentes/3-aprovado/BannerStack/README.md)): o primeiro aviso, as camadas e "Mais 2 avisos". O "Rascunho" (informação) fica fora da pilha.
- `avisos` é a pilha aberta, com "Mostrar menos".
- `doisAvisos` é a pilha recolhida depois de fechar um dos três avisos: uma camada e "Mais 1 aviso" (texto confirmado pelo responsável em 2026-12-24, DIV-1186).
- Cada aviso tem o Fechar do Banner ("Fechar aviso"), que dispensa o aviso só para quem fechou.

Ingredientes flexíveis (feedback ALI-09, `RF-ALI-CARDAPIO-014`):

- `semanaFlexivel` e `hojeFlexivel` são o sábado de `semana` e `hoje` depois do ajuste: o cartão da refeição ajustada ganha a linha "Para você", com as quantidades de quem está vendo. As duas receitas ficam em 1 porção (`RF-ALI-CARDAPIO-017`). O pão do café (60 g para 100 g) e o arroz do almoço (46 g para 80 g) levam Guilherme de 85% para 95% das calorias e de 71% para 91% do carboidrato. Marina chega a 96% das calorias, com 75 g de pão e 60 g de arroz.
- `refeicaoFlexivel` mostra uma barra para cada ingrediente flexível, com a quantidade da receita marcada, e o total a preparar com a parte de cada um. O frango é flexível e ficou como na receita, porque a proteína do dia já estava na faixa.
- Sem ingrediente flexível, as telas continuam como em `semana`, `refeicao` e `hoje`.
- `ALI-P-38` a `ALI-P-41` foram decididas na r20; a revisão de 2026-12-27 propõe mudar o limite (`ALI-P-59`) e deixar a porção em 1 (`ALI-P-58`).

Selo "Meta atendida" (`ALI-P-57`, opção B escolhida pelo responsável em 2026-12-25, `RN-ALI-CARDAPIO-005`):

- Em todo painel de cobertura, cada macro entre 90% e 110% da meta ganha ✓ e a cor de sucesso. O leitor de tela diz "Atendido".
- `semanaAtendida` é a semana com o dia de Marina fechado: calorias e todos os macros na faixa, com o selo "Meta atendida" (Badge de sucesso) ao lado da porcentagem.
- Com um macro fora da faixa não há selo, mesmo com as calorias na faixa (`semana`: Marina com 101% das calorias e gordura em 127%).

Lista de compras (pedido do responsável em 2026-12-24, `RF-ALI-COMPRAS-001`, `-002`):

- Os estados com as seções no topo ganham o ícone "Lista de compras" (IconButton), que abre a tela [ListaDeCompras](../ListaDeCompras/README.md) (`ALI-P-47`).
- Em `aprovado`, o aviso ganha a ação "Ver lista".

Montar passo a passo (pedido do responsável em 2026-12-27, `RF-ALI-CARDAPIO-016`, `RN-ALI-CARDAPIO-021`, `-022`):

- `vazio` e `guia` passam a ter "Montar passo a passo" como ação principal e "Gerar cardápio" como atalho. A folha `gerar` também leva ao passo a passo.
- `montarInicio` escolhe a semana e as refeições. `montarDia` é um dia por tela: a cobertura fica presa no alto e uma refeição fica aberta por vez, com 3 sugestões. `montarDiaPronto` mostra o dia fechado, com a quantidade de cada pessoa.
- `montarRepetir` leva a refeição a outros dias; `montarResumo` é a semana inteira; `montarSubstituir` pede a confirmação quando já existe cardápio; `montarContinuar` retoma a montagem parada.
- O protótipo responde ao toque: dá para montar a semana inteira, e as quantidades são calculadas na hora. A conta dele é uma versão simples da do serviço, e as receitas e os valores são de exemplo.

- `montarCopiar` abre por "Copiar de segunda", em cada refeição aberta: traz qualquer refeição do dia anterior, como o jantar no almoço, ou o dia inteiro. `montarCopiarPrimeiro` é o primeiro dia, que lê o cardápio da semana anterior. `montarCopiado` é o resultado.

Refeição com vários alimentos (pedido do responsável em 2026-12-31, `RF-ALI-CARDAPIO-021`, `RN-ALI-CARDAPIO-026`, `-027`):

- Na refeição aberta de `montarDia`, "Buscar alimento ou receita" abre a busca do Diário (`AdicionarAlimento`, estado `cardapioBusca`) no lugar do antigo "Ver todas"; as 3 sugestões continuam. A refeição pronta ganha "Adicionar item".
- `montarVarios` é o almoço com quatro itens, cada um com a quantidade de cada pessoa e o × para tirar; `montarVariosPronto`, o dia fechado com ele.
- `semanaVarios` mostra o cartão da semana com os nomes juntos; `refeicaoVarios`, a página Ajustar refeição com uma barra por item e a "Porção do prato".
- "Escolher" (dia limpo), "Trocar" e "Adicionar item" (Ajustar refeição) abrem a mesma busca. "Trocar a receita" vira "Trocar".
- A pergunta de restrição na troca aparece na busca, e não aqui (estados `cardapioAviso`, `cardapioNaoLida` e `cardapioSemLista` de `AdicionarAlimento`; `DIV-2700`).
- A medida do ovo é "unidade", o nome usado no resto do app (`DIV-2700`).

Gerando (revisão r33, `RF-ALI-CARDAPIO-018`, `RN-ALI-CARDAPIO-023`):

- `gerando` usa a cena animada da apresentação dos módulos (ModuleScene), com quatro cenas novas de cozinha, uma frase por vez e uma barra que avança. No protótipo a sequência segue sem parar, para ver as 12 frases; "Ver agora" abre o rascunho. No app, o cardápio abre sozinho quando fica pronto.
- `gerandoDemorado` é a frase depois de 15 segundos; `gerandoMovimentoReduzido`, a cena parada; `montarCompletando`, a mesma espera em "Completar com o app", que termina no resumo.

Ajustar refeição pela barra (`RF-ALI-CARDAPIO-015`, `RN-ALI-CARDAPIO-020`):

- `refeicao`, `trocarReceita` e `refeicaoFlexivel` trocam os campos de texto pelo Slider, uma pessoa por vez. O impacto no dia dela (EnergySummaryCompact, antes e depois, macros) fica preso no alto enquanto a pessoa arrasta.
- `refeicaoFlexivelAjustada` é o arroz em 100 g; `refeicaoFlexivelMarina`, o ajuste no dia de Marina; `refeicaoFlexivelLia`, quem não tem meta.

Limpar o dia e descartar o cardápio (pedido do responsável em 2026-12-27, `RF-ALI-CARDAPIO-019`, `-020`):

- "Mais ações" abre a folha `maisAcoes`, com "Gerar cardápio", "Repetir uma semana", "Limpar <dia>" e "Descartar o cardápio". As duas novas pedem confirmação (`limparDia`, `descartar`).
- `diaLimpo` mostra cada refeição como "Sem refeição", com "Escolher"; `descartado` é a semana sem cardápio outra vez.

Restrições que o app não conseguiu ler (decidido em 2026-12-31, `RF-ALI-RESTRICAO-004` C05 e C06, `ALI-P-68`, `ALI-P-69`):

- `refeicaoNaoLida` é `refeicao` com o aviso "Não foi possível ler as restrições de Lia." e "Tentar de novo", abaixo do aviso do leite, que continua.
- A pergunta da troca fica na busca do cardápio (`AdicionarAlimento`, estados `cardapioNaoLida` e `cardapioSemLista`).

Visão do módulo, rastreabilidade e decisões aplicadas: [`alimentacao.md`](../../../alimentacao.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- As decisões que a tela desenha (`ALI-P-04`, `-20`, `-26`, `-35`) foram tomadas na revisão r01 do módulo 02 (2026-12-12).
