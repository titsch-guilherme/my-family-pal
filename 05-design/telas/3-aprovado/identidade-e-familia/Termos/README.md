---
id: TELA-IDF-TERMOS
status: aprovado
modulo: identidade-e-familia
componentes: [Button, ListItem, Banner]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-08
aprovado_em: 2026-12-08
---

# 12. Termos de Uso e Política de Privacidade

Protótipo: [`Termos.dc.html`](Termos.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

| | |
|---|---|
| Estados (`?state=`) | `primeiroAcesso` (antes de criar a conta → Criar sua família), `novaVersao` (usuário com conta; nova versão pede novo aceite), `recusou` (conta não criada → volta à introdução) |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`): layout de entrada (`proto-entry`), igual ao Login |
| Requisitos | RF-IDF-AUTH-011; PQ-051 |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md) |
| Classes usadas | `proto-entry`, logotipo oficial + nome, `mfp-list--divided` + `mfp-list-item` (um item por documento, com a versão), `mfp-button--primary --lg --block` ("Aceitar e criar conta" / "Aceitar e continuar"), `mfp-button--text` ("Não aceito"), `mfp-banner--warning` (recusou) |

Os textos dos termos e da política estão a definir (PQ-051; validação jurídica adiada, PQ-050). A tela não mostra o texto inteiro: cada item abre o documento completo, e o aceite registra a versão e a data (`RN-IDF-AUTH-011`). Fica entre o Login (primeiro acesso) e Criar sua família.

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- Os pontos "a confirmar" desta tela em `identidade-e-familia.md` foram decididos ou aceitos como estão.
