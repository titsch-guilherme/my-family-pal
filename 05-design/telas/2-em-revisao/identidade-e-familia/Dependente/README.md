---
id: TELA-IDF-DEPENDENTE
status: proposto
modulo: identidade-e-familia
componentes: [Button, IconButton, Field, Badge, Avatar, ListItem, Card, TopBar, Snackbar, Sheet, NavigationRail]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-08
---

# 8. Perfil de dependente

Protótipo: [`Dependente.dc.html`](Dependente.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

| | |
|---|---|
| Estados (`?state=`) | `criado`, `semConta`, `vinculoPendente`, `vinculada`, `confirmarCancelarVinculo`, `confirmarDesvincular`, `confirmarConverter`, `confirmarRemover`, `editarNome` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): coluna centralizada de até 720 px com NavigationRail a partir do foldable; em tablet e web, o mesmo conteúdo aparece no painel de detalhe da [FamiliaAdaptativa](../FamiliaAdaptativa/README.md) (estado `lia`) |
| Requisitos | RF-IDF-MEMBRO-001 a -004, -006, -007, -009; RF-IDF-CONVITE-014; RF-IDF-FAMILIA-007 |
| Componentes do design system | [Button](../../../../design-system/componentes/2-em-revisao/Button/README.md), [IconButton](../../../../design-system/componentes/2-em-revisao/IconButton/README.md), [Field](../../../../design-system/componentes/2-em-revisao/Field/README.md), [Badge](../../../../design-system/componentes/2-em-revisao/Badge/README.md), [Avatar](../../../../design-system/componentes/2-em-revisao/Avatar/README.md), [ListItem](../../../../design-system/componentes/2-em-revisao/ListItem/README.md), [Card](../../../../design-system/componentes/2-em-revisao/Card/README.md), [TopBar](../../../../design-system/componentes/2-em-revisao/TopBar/README.md), [Snackbar](../../../../design-system/componentes/2-em-revisao/Snackbar/README.md), [Sheet](../../../../design-system/componentes/2-em-revisao/Sheet/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md) |
| Classes usadas | `mfp-card`, `mfp-card__title--display`, `mfp-list--divided` + `mfp-list-item__icon--alimentacao|saude`, `mfp-badge` (Sem conta) / `--warning` (Vínculo pendente) / `--success` (Vinculada) / `--info` (Dependente), `mfp-snackbar`, `mfp-dialog` |

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
- Os pontos "a confirmar" desta tela em `identidade-e-familia.md` foram decididos ou aceitos como estão.
