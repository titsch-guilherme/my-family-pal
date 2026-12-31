---
id: TELA-APP-NAVEGACAO
status: aprovado
modulo: compartilhado
componentes: [TabBar, NavigationRail, TopBar, IconButton, ListItem, Avatar, Badge, SegmentedControl, Sheet, Button, ActionDock, Snackbar, Checkbox, Chip, ProgressBar]
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-28
aprovado_em: 2026-12-11
---

# Navegação principal

Protótipo: [`NavegacaoPrincipal.dc.html`](NavegacaoPrincipal.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)). Corrigido em 2026-12-23 (DIV-524, mecânica): o estado `perfilPreferencias` mostra também "Som do fim do descanso", como a tela Preferencias aprovada na r31 do 01. Em 2026-12-24 (DEC-1021, DIV-526) ganhou "Padrões de treino", o quinto item.

Tela própria do módulo `00-compartilhado` (decisão do responsável em 2026-12-12, opção 1): mostra a navegação em todas as formas e a tela "Personalizar navegação", que não tinha protótipo. O conteúdo de cada destino é só exemplo; a tela de cada destino continua sendo a do módulo dono.

| | |
|---|---|
| Estados (`?state=`) | `padrao`, `selo`, `secoes`, `secoesAlimentacao`, `telaInterna`, `comMais`, `maisAberto`, `personalizar`, `personalizarComMais`, `personalizarAlterada`, `personalizarAtalhos`, `atalhosLimite`, `restaurar`, `salvo`, `perfilPreferencias`, `dependente` |
| Tamanhos de tela | `compact` (TabBar), `medium` e `expanded` (NavigationRail), `large` (gaveta com todos os destinos, sem "Mais") |
| Requisitos | RF-APP-NAV-001 a RF-APP-NAV-010; RF-APP-DADOS-005 (estado `salvo`); RF-INI-ATALHO-002, RF-INI-ATALHO-003 (Atalhos no Início, `DEC-310`) |
| Componentes do design system | [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md) |

## Estado por requisito

| Estado | O que mostra | Requisitos |
|---|---|---|
| `padrao` | Cinco destinos na ordem padrão, Família ativa, com a lista de Família como no protótipo Familia do 01 (descrição, renomear, Ana com convite aguardando, sem selo, "Adicionar membro"); a partir de 840 px, lista e detalhe lado a lado com "Escolha um membro" (FamiliaAdaptativa) | RF-APP-NAV-001, -002, -004 |
| `selo` | A mesma lista, com o convite da Ana expirado: selo "1" em Família, anunciado como "1 convite falhou" | RF-APP-NAV-006 |
| `secoes` | Saúde com Treinos, Objetivos e Medidas (SegmentedControl no celular, subitens na gaveta, o atual com fundo), aberta em Treinos como em TreinosPlano (`visaoGeral`) | RF-APP-NAV-007 |
| `secoesAlimentacao` | Alimentação com Diário, Cardápio, Receitas e Alimentos (Diário primeiro, DEC-526), na seção Cardápio como em Cardapio (`semana`); a primeira visita abre em Diário, como em Diario (`hoje`) (APP-P-03; ALI-P-35) | RF-APP-NAV-007 |
| `telaInterna` | Perfil da Marina visto pelo administrador (PerfilAdulto, `adminVeMembro`): no celular a barra some e aparece "Voltar"; em tela larga a navegação fica | RF-APP-NAV-005 |
| `comMais`, `maisAberto` | Sete destinos (Calendário e Tarefas só como exemplo): barra com quatro + "Mais", "Mais" atual com o Calendário aberto por ele; a folha lista os outros e "Personalizar navegação"; a gaveta (`large`) lista os sete | RF-APP-NAV-010 |
| `personalizar`, `personalizarAlterada` | Ordem com Início fixo em primeiro, mover para cima e para baixo (acessível) e arrastar; "Salvar" e "Restaurar padrão" só com a ordem mudada | RF-APP-NAV-010 |
| `personalizarComMais` | Seis destinos, com Tarefas (módulo 08) no fim da ordem: os quatro primeiros sob "Na barra" e os outros sob "Em Mais" (`RN-APP-NAV-002`). Tarefas entra também nas opções de atalho, e Família e Tarefas aparecem marcadas, porque são os atalhos padrão de quem não escolheu (`RN-INI-ATALHO-003`). Com cinco destinos vale `personalizar`, sem grupos | RF-APP-NAV-010, RF-INI-ATALHO-003 |
| `personalizarAtalhos`, `atalhosLimite` | Seção "Atalhos no Início" ("Até 4 atalhos") depois da ordem dos destinos: uma caixa de seleção por seção (Cardápio, Diário, Receitas, Alimentos; Treinos, Objetivos, Medidas) e por destino (Assistente, Família); Receitas e Medidas marcados; com quatro marcados, as outras opções ficam indisponíveis. A ordem no Início é a ordem em que foram marcados | RF-INI-ATALHO-002 |
| `restaurar`, `salvo` | Confirmação de restaurar ("…e os atalhos do Início voltam ao padrão") e Snackbar "Ordem da navegação salva" acima de "Adicionar membro" (`DEC-630`), igual com e sem conexão (a ordem é enviada quando a conexão volta) | RF-APP-NAV-010, RF-APP-DADOS-005, RF-INI-ATALHO-003 |
| `perfilPreferencias` | "Seu perfil" (PerfilAdulto, `proprioUltimoAdmin`) com a entrada "Personalizar navegação" depois das ações da conta (APP-P-07) | RF-APP-NAV-010 |
| `dependente` | A Lia vê os mesmos cinco destinos; em Família, só os nomes dos membros e nenhuma ação (RF-IDF-MEMBRO-005), com o mesmo conteúdo do estado `familia` do InicioDependente: texto de apoio, papel de cada adulto, sem convites pendentes e o Badge só na linha dela | RF-APP-NAV-008 |

Os critérios de comportamento (voltar à raiz ao tocar no destino atual, rolar ao topo, endereços do navegador, voltar do Android) não têm estado visual próprio e são verificados nos testes (RF-APP-NAV-003, RF-APP-NAV-009).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos.

## Atualização de 2026-12-12

Alinhado aos requisitos a pedido do Guilherme ("desatualizados em relação ao requisito"):

- RF-APP-NAV-007 (APP-P-03): novo estado `secoesAlimentacao`, que faltava.
- RF-APP-NAV-010: "Mais" atual com o Calendário aberto por ele, como no cenário.
- O conteúdo de exemplo de Família, da tela interna e de "Seu perfil" segue os protótipos aprovados do 01 (Familia, FamiliaAdaptativa, PerfilAdulto); a entrada "Personalizar navegação" fica em "Seu perfil" (APP-P-07). O selo só aparece em `selo`, com o convite da Ana expirado; em `padrao` o convite dela está aguardando (atualização de 2026-12-17, `DEC-573`; aguarda reaprovação).
- RF-APP-NAV-008: a Lia continua vendo só os nomes.

A navegação não mudou. Aguarda reaprovação.

## Atualização de 2026-12-12 (depois da r06)

- Estado `dependente` alinhado ao estado `familia` do InicioDependente (01), que é a origem do RF-APP-NAV-008: texto "Quem gerencia a família são os administradores. Você vê só os nomes dos membros.", Guilherme ("Administrador · seu responsável"), Marina ("Membro") e Lia por último ("Dependente · conta vinculada", com o Badge). Na r06 o estado mostrava só os nomes, sem texto de apoio nem papel, o que divergia do protótipo de origem. Vai para reaprovação na r07.

## Atualização de 2026-12-14 (módulo 07, `DEC-310`)

- "Personalizar navegação" ganha a seção **Atalhos no Início** (`RN-APP-NAV-013`, `RN-INI-ATALHO-002`), que faltava: estados `personalizarAtalhos` e `atalhosLimite`. Componente novo na tela: [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md), já aprovado.
- A confirmação de "Restaurar padrão" diz que os atalhos também voltam ao padrão (`RN-INI-ATALHO-003`).
- "Salvar" e "Restaurar padrão" ficam ativos também quando só os atalhos mudaram.

A tela fica em `3-aprovado` porque os três apps já comparam a navegação com este caminho; a mudança vai para reaprovação na rodada r03 do `07-inicio`.

## Atualização de 2026-12-16 (RF-APP-DADOS-005)

A tela passa a citar RF-APP-DADOS-005, que não tinha tela: a ordem salva sem conexão é o estado `salvo` (antes só o README de DadosEConexao dizia isso). O protótipo não muda. Vai para reaprovação na próxima rodada.

## Atualização de 2026-12-17 (`DEC-577`, `DEC-630`)

- "Sobre o app" depois da lista de Família (RF-IDF-SOBRE-001) e "Atualizar" na TopBar larga do web-app (RF-APP-DADOS-002), como em FamiliaAdaptativa.
- `secoes` e `secoesAlimentacao` mostram o conteúdo real de TreinosPlano e Cardapio, no lugar das três linhas de exemplo. Os donos do desenho continuam sendo aqueles protótipos.
- Na gaveta, a seção atual tem fundo (classe `mfp-nav-rail__section` do NavigationRail, que os protótipos dos módulos já usavam).
- `salvo`: o Assistente subiu uma posição, e o Snackbar fica acima do botão principal.
- `dependente`: o texto e os papéis do estado `familia` de InicioDependente, que é a origem.

Vai para reaprovação na r15.

## Atualização de 2026-12-28 (DIV-2510)

- Estado novo `personalizarComMais`: "Personalizar navegação" com seis destinos, que faltava desde que o web ganhou Tarefas. Os grupos "Na barra" e "Em Mais" já estavam no web e no Android, com textos do catálogo.
- `personalizar` não muda: é a tela com cinco destinos, como estão hoje o Android, o iPhone e o web de dev e de prod, onde Tarefas está escondida.
- No rail (`medium` e `expanded`), `comMais` e `maisAberto` mostram quatro destinos e "Mais", como manda a `RN-APP-NAV-002`. Antes listavam os sete.
- iPhone: com mais de cinco destinos, o código escreve "Na barra" ou "Em Mais" embaixo do nome de cada linha, sem os títulos dos grupos. Só aparece quando o iPhone ganhar Tarefas; nessa hora, ele passa aos títulos deste desenho. O Android já usa os títulos.

Vai para reaprovação na r21.
