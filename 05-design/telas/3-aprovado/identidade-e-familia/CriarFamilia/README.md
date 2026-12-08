---
id: TELA-IDF-CRIARFAMILIA
status: aprovado
modulo: identidade-e-familia
componentes: [Button, IconButton, Field, Avatar, ProgressBar, Banner, Sheet]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-08
aprovado_em: 2026-12-08
---

# 2. Criar sua família (quem entra sem convite)

Protótipo: [`CriarFamilia.dc.html`](CriarFamilia.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

| | |
|---|---|
| Estados (`?state=`) | `padrao`, `vazio`, `criando`, `erro`, `removido`, `sairConta` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): layout de entrada (`proto-entry`) com a arte da capa ao lado a partir do foldable |
| Requisitos | RF-IDF-FAMILIA-001, -003; RF-IDF-AUTH-005, -008 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [Field](../../../../design-system/componentes/3-aprovado/Field/README.md), [Avatar](../../../../design-system/componentes/3-aprovado/Avatar/README.md), [ProgressBar](../../../../design-system/componentes/3-aprovado/ProgressBar/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md) |
| Classes usadas | `mfp-field`, `mfp-banner--info|warning|danger`, `mfp-button--primary --lg --block` (desativado sem nome), `mfp-button--text`, `mfp-icon-button` + `mfp-avatar--sm`, `mfp-dialog` |

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro.
- Os pontos "a confirmar" desta tela em `identidade-e-familia.md` foram decididos ou aceitos como estão.
