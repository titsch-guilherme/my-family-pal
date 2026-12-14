---
id: TELA-IDF-ACEITARCONVITE
status: aprovado
modulo: identidade-e-familia
componentes: [Button, Avatar, ProgressBar, EmptyState, Banner, Sheet]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-08
aprovado_em: 2026-12-08
---

# 11. Aceitar convite (app ou web-app)

Protótipo: [`AceitarConvite.dc.html`](AceitarConvite.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

| | |
|---|---|
| Estados (`?state=`) | `carregando`, `valido`, `validoComSenha` (com o login por e-mail e senha ligado), `validoConectado`, `indisponivel`, `jaMembro`, `outraFamilia`, `trocarConfirmar`, `trocarUnicoAdulto`, `saidaBloqueada`, `vinculo`, `vinculoContaEmFamilia`, `erroRede` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): layout de entrada (`proto-entry`) com a arte da capa ao lado a partir do foldable |
| Requisitos | RF-IDF-CONVITE-004, -009 a -014; RF-IDF-SENHA-003 ("Entrar a partir do convite", com o toggle) |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [ProgressBar](../../../../design-system/componentes/3-aprovado/ProgressBar/README.md), [EmptyState](../../../../design-system/componentes/3-aprovado/EmptyState/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md) |
| Classes usadas | `mfp-avatar--xl` + `--placeholder`, `mfp-button--google|primary|secondary|outline|danger`, `mfp-empty-state` (`--danger|--success`), `mfp-banner--warning`, `mfp-progress--indeterminate`, `mfp-dialog` |

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
- Os pontos "a confirmar" desta tela em `identidade-e-familia.md` foram decididos ou aceitos como estão.
