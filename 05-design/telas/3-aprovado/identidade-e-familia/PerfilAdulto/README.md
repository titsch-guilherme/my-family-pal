---
id: TELA-IDF-PERFILADULTO
status: aprovado
modulo: identidade-e-familia
componentes: [Button, IconButton, Field, Badge, Avatar, Card, TopBar, Banner, Sheet, NavigationRail, ListItem, Checkbox, SegmentedControl]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-18
aprovado_em: 2026-12-08
reaprovar: "2026-12-18 (rodada r27): zona de perigo no fim da tela (Card mfp-card--danger com Sair da família e Excluir conta no próprio perfil e Remover da família no de outro, RN-IDF-MEMBRO-014), seção Preferências com Idioma e Unidades (também sem família), estados proprioIphone, idioma, unidades e unidadesGranular (RF-IDF-MEMBRO-011 e -012). 2026-12-11: estado confirmarExcluirContaUltimoAdmin acrescentado (decisão do responsável, rodada da auditoria do iOS); seta de \"Personalizar navegação\" na mesma linha (sem mfp-card), estado confirmarSairContaUltimoAdmin (sair da conta sendo o único administrador, o seed do app) e e-mails de exemplo em example.test como no seed do app (decisão do responsável, 2026-12-11); entra na próxima revisão"
---

# 7. Perfil de adulto (de outro e o próprio)

Protótipo: [`PerfilAdulto.dc.html`](PerfilAdulto.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

| | |
|---|---|
| Estados (`?state=`) | `adminVeMembro`, `adminVeAdmin`, `membroVeOutro`, `proprioAdmin`, `proprioUltimoAdmin`, `proprioUnicoAdulto`, `proprioMembro`, `semFamilia`, `proprioComSenha` (item "Trocar senha", só para conta com senha), `confirmarPromover`, `confirmarRebaixar`, `confirmarRemover`, `confirmarSair`, `sairBloqueado`, `confirmarSairUnico`, `confirmarSairConta`, `confirmarSairContaUltimoAdmin` (**a reaprovar**), `confirmarExcluirConta`, `confirmarExcluirContaUnico` (único administrador ou adulto: a família deixa de existir), `confirmarExcluirContaUltimoAdmin` (mesmo diálogo a partir de `proprioUltimoAdmin`, com outro adulto na família; acrescentado em 2026-12-11, **a reaprovar**), `editarNome`, `proprioIphone` (Idioma abre os Ajustes do sistema; r27, **a reaprovar**), `idioma` (folha com Idioma do sistema, English (US) e Português (Brasil); r27, **a reaprovar**), `unidades` (folha no modo simples; r27, **a reaprovar**), `unidadesGranular` (folha com uma unidade por tipo de medida; r27, **a reaprovar**). Em todos os estados com ação destrutiva, a zona de perigo fica no fim da tela (r27, **a reaprovar**) |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): coluna centralizada de até 720 px com NavigationRail a partir do foldable; em tablet e web, o mesmo conteúdo aparece no painel de detalhe da [FamiliaAdaptativa](../FamiliaAdaptativa/README.md) (estados `guilherme`, `marina`) |
| Requisitos | RF-IDF-FAMILIA-004 a -006, -008; RF-IDF-MEMBRO-008 a -012; RF-IDF-AUTH-008, RF-IDF-AUTH-010; RF-IDF-SENHA-007 (C01, C02); PQ-030 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md) (opção única, `mfp-checkbox--card` com rádio), [SegmentedControl](../../../../design-system/componentes/3-aprovado/SegmentedControl/README.md) |
| Classes usadas | `mfp-card`, `mfp-card--danger` (zona de perigo, r27), `mfp-list-item`, `mfp-sheet`, `mfp-checkbox--card`, `mfp-segmented`, `mfp-badge--success`, `mfp-banner--info`, `mfp-button--secondary|outline|danger|text` (inclui "Excluir conta"), `mfp-dialog` (simples e reforçado) |

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
- Os pontos "a confirmar" desta tela em `identidade-e-familia.md` foram decididos ou aceitos como estão.
