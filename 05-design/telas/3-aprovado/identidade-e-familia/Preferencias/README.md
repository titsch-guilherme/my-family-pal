---
id: TELA-IDF-PREFERENCIAS
status: aprovado
modulo: identidade-e-familia
componentes: [IconButton, ListItem, TopBar, NavigationRail, Sheet, Checkbox, SegmentedControl, Field, Button]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-17
reaprovar: "2026-12-23 (r34 do módulo 03): item Padrões de treino e estados treinos e treinosErro (RF-SAU-TREINO-019)"
---

# 20. Preferências

Protótipo: [`Preferencias.dc.html`](Preferencias.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)). Nova na rodada r27, a pedido do responsável (IDF-P-25 e IDF-P-28): uma tela própria com as preferências da conta de quem usa o app. O adulto a abre pelo item "Preferências" do próprio perfil ([PerfilAdulto](../PerfilAdulto/README.md), [FamiliaAdaptativa](../FamiliaAdaptativa/README.md)); o dependente com conta vinculada, pelo mesmo item na aba Família ([InicioDependente](../InicioDependente/README.md), estado `familia`).

| | |
|---|---|
| Estados (`?state=`) | `adulto` (aberta pelo próprio perfil), `iphone` (Idioma mostra o idioma atual e abre os Ajustes do sistema, IDF-P-26), `dependente` (a mesma tela, com uma nota de que os adultos continuam cuidando do perfil; nenhuma ação de família), `idioma` (folha com Idioma do sistema, English (US) e Português (Brasil)), `unidades` (folha no modo simples), `unidadesGranular` (folha com uma unidade por tipo de medida), `somDescanso` (folha com os sons Clássico e Grave; escolher toca o som uma vez, RF-SAU-EXECUCAO-014), `treinos` (folha Padrões de treino: séries, repetições, tempo por série e descanso), `treinosErro` (a mesma folha com um valor fora do limite) |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` (`?size=`): tela interna, com voltar no TopBar; NavigationRail a partir do foldable, coluna central de até 720 px |
| Requisitos | RF-IDF-MEMBRO-011 (C02, C03, C05, C07), RF-IDF-MEMBRO-012 (C02, C03); RF-APP-NAV-010 (entrada de Personalizar navegação); RF-SAU-EXECUCAO-014 (C01, C02); RF-SAU-TREINO-019 (C01, C06) |
| Componentes do design system | [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md) (opção única, `mfp-checkbox--card` com rádio), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md) |
| Classes usadas | `mfp-top-bar` com `mfp-icon-button--outline` (voltar), `mfp-list--divided` + `mfp-list-item` + `mfp-list-item__chevron` (ícone de link externo no Idioma do iPhone), `mfp-sheet`, `mfp-checkbox--card`, `mfp-segmented` |
| Textos | Grupo `preferences` do catálogo de textos (`preferences.*`); "Personalizar navegação" é o texto do módulo 00 |

## Decisões de desenho

- Cinco itens, nesta ordem: Idioma, Unidades, Som do fim do descanso (r29, pedido do Guilherme em 2026-12-19), Personalizar navegação e Padrões de treino. Nos quatro primeiros não há botão de salvar: cada escolha vale na hora e vai para a conta (ADR-0070, ADR-0082).
- **Padrões de treino** (RF-SAU-TREINO-019) tem "Salvar": são quatro números digitados, conferidos juntos, e ficam com os treinos do membro, não com a conta (`RN-SAU-TREINO-019`). O dependente com conta não vê o item: quem muda os padrões dele é o responsável, no perfil do dependente ([Dependente](../Dependente/README.md), estado `padroesTreino`).
- O mesmo desenho serve ao adulto e ao dependente com conta vinculada. Para o dependente, a única diferença é a nota no fim e o voltar, que leva à aba Família.
- Quem ainda não tem família vê só Idioma e Unidades (o perfil mostra "Idioma e unidades" no item), porque Personalizar navegação depende das abas da família, e os padrões de treino, de ser membro de uma.
- As folhas de Idioma e Unidades são as que a r27 propôs no PerfilAdulto, mudadas de lugar sem mudar o conteúdo.
