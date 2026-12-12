---
id: TELA-APP-NAVEGACAO
status: aprovado
modulo: compartilhado
componentes: [TabBar, NavigationRail, TopBar, IconButton, ListItem, Avatar, Badge, SegmentedControl, Sheet, Button, ActionDock, Snackbar]
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-12
aprovado_em: 2026-12-11
---

# Navegação principal

Protótipo: [`NavegacaoPrincipal.dc.html`](NavegacaoPrincipal.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

Tela própria do módulo `00-compartilhado` (decisão do responsável em 2026-12-12, opção 1): mostra a navegação em todas as formas e a tela "Personalizar navegação", que não tinha protótipo. O conteúdo de cada destino é só exemplo; a tela de cada destino continua sendo a do módulo dono.

| | |
|---|---|
| Estados (`?state=`) | `padrao`, `selo`, `secoes`, `telaInterna`, `comMais`, `maisAberto`, `personalizar`, `personalizarAlterada`, `restaurar`, `salvo`, `perfilPreferencias`, `dependente` |
| Tamanhos de tela | `compact` (TabBar), `medium` e `expanded` (NavigationRail), `large` (gaveta com todos os destinos, sem "Mais") |
| Requisitos | RF-APP-NAV-001 a RF-APP-NAV-010 |
| Componentes do design system | [TabBar](../../../../design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md) |

## Estado por requisito

| Estado | O que mostra | Requisitos |
|---|---|---|
| `padrao` | Cinco destinos na ordem padrão, Família ativa, com a lista de Família como no protótipo Familia do 01 (descrição, renomear, Ana com convite expirado e por isso o selo, "Adicionar membro"); a partir de 840 px, lista e detalhe lado a lado com "Escolha um membro" (FamiliaAdaptativa) | RF-APP-NAV-001, -002, -004 |
| `selo` | Selo "1" em Família, anunciado como "1 convite falhou" | RF-APP-NAV-006 |
| `secoes` | Saúde com Treinos, Objetivos e Medidas (SegmentedControl no celular, subitens na gaveta) | RF-APP-NAV-007 |
| `telaInterna` | Perfil da Marina visto pelo administrador (PerfilAdulto, `adminVeMembro`): no celular a barra some e aparece "Voltar"; em tela larga a navegação fica | RF-APP-NAV-005 |
| `comMais`, `maisAberto` | Sete destinos (Calendário e Tarefas só como exemplo): barra com quatro + "Mais", "Mais" atual; a folha lista os outros e "Personalizar navegação"; a gaveta (`large`) lista os sete | RF-APP-NAV-010 |
| `personalizar`, `personalizarAlterada` | Ordem com Início fixo em primeiro, mover para cima e para baixo (acessível) e arrastar; "Salvar" e "Restaurar padrão" só com a ordem mudada | RF-APP-NAV-010 |
| `restaurar`, `salvo` | Confirmação de restaurar e Snackbar "Ordem da navegação salva" | RF-APP-NAV-010 |
| `perfilPreferencias` | "Seu perfil" (PerfilAdulto, `proprioUltimoAdmin`) com a entrada "Personalizar navegação" depois das ações da conta (APP-P-07) | RF-APP-NAV-010 |
| `dependente` | A Lia vê os mesmos cinco destinos; Família como a vê um membro (Familia, estado `membro`): sem descrição, renomear nem "Adicionar membro" | RF-APP-NAV-008 |

Os critérios de comportamento (voltar à raiz ao tocar no destino atual, rolar ao topo, endereços do navegador, voltar do Android) não têm estado visual próprio e são verificados nos testes (RF-APP-NAV-003, RF-APP-NAV-009).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos.

## Atualização de 2026-12-12

O conteúdo de exemplo de cada destino passou a seguir os protótipos aprovados do 01 (Familia, FamiliaAdaptativa, PerfilAdulto), a pedido do Guilherme (os exemplos estavam desatualizados). A navegação não mudou. Aguarda reaprovação.
