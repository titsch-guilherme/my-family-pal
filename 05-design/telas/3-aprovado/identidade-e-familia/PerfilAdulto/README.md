---
id: TELA-IDF-PERFILADULTO
status: aprovado
modulo: identidade-e-familia
componentes: [Button, IconButton, Field, Badge, Avatar, Card, TopBar, Banner, Sheet, NavigationRail, ListItem]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-26
aprovado_em: 2026-12-08
---

# 7. Perfil de adulto (de outro e o próprio)

Protótipo: [`PerfilAdulto.dc.html`](PerfilAdulto.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

| | |
|---|---|
| Estados (`?state=`) | `adminVeMembro`, `adminVeAdmin`, `membroVeOutro`, `proprioAdmin`, `proprioUltimoAdmin`, `proprioUnicoAdulto`, `proprioMembro`, `semFamilia`, `proprioComSenha` (item "Trocar senha", só para conta com senha), `senhaTrocada` (de volta da troca, DIV-2193), `confirmarPromover`, `confirmarRebaixar`, `confirmarRemover`, `confirmarSair`, `sairBloqueado`, `confirmarSairUnico`, `confirmarSairConta`, `confirmarSairContaUltimoAdmin`, `confirmarExcluirConta`, `confirmarExcluirContaUnico` (único administrador ou adulto: a família deixa de existir), `confirmarExcluirContaUltimoAdmin` (mesmo diálogo a partir de `proprioUltimoAdmin`, com outro adulto na família), `reautenticarSenha`, `reautenticarSenhaErrada`, `reautenticarSenhaLimite`, `reautenticarSenhaExcluindo` (a senha atual depois da confirmação reforçada, DIV-2194), `reautenticarSenhaOuGoogle` (conta com os dois meios), `reautenticarGoogle` (conta só com Google), `reautenticacaoRecusada` (voltou do Google com outra conta), `editarNome`. No próprio perfil, o item "Preferências" abre a tela [Preferências](../Preferencias/README.md), com Idioma, Unidades (RF-IDF-MEMBRO-012, inclusive o modo por tipo de medida) e Personalizar navegação (r27, IDF-P-25). Em todos os estados com ação destrutiva, a zona de perigo fica no fim da tela (r27) |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): coluna centralizada de até 720 px com NavigationRail a partir do foldable; em tablet e web, o mesmo conteúdo aparece no painel de detalhe da [FamiliaAdaptativa](../FamiliaAdaptativa/README.md) (estados `guilherme`, `marina`) |
| Requisitos | RF-IDF-FAMILIA-004 a -006, -008; RF-IDF-MEMBRO-008 a -012; RF-IDF-AUTH-008, RF-IDF-AUTH-010; RF-IDF-SENHA-007 (C01, C02); `RN-IDF-SENHA-014`; PQ-030 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Badge](../../../../design-system/componentes/3-aprovado/Badge/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md) |
| Classes usadas | `mfp-card`, `mfp-card--danger` (zona de perigo, r27), `mfp-list-item` (item Preferências), `mfp-badge--success`, `mfp-banner--info`, `mfp-button--secondary|outline|danger|text` (inclui "Excluir conta"), `mfp-dialog` (simples e reforçado) |

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
- Os pontos "a confirmar" desta tela em `identidade-e-familia.md` foram decididos ou aceitos como estão.
