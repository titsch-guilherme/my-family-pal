---
id: ESP-ONB
status: gerado
deriva_de: [01-requisitos-funcionais/09-onboarding, 10-revisoes-de-requisitos/09-onboarding]
afeta: [app-android, app-ios, web-app]
---

# Specs de implementação — 09-onboarding

_Gerado por `11-especificacoes/_ferramentas/especificacao.py gerar 09-onboarding`; não edite à mão. Ajustes de mapeamento em [`config.json`](config.json)._

**39 specs** em 13 RFs, **39 prontas** para implementar (39 a fazer).

**Filas por componente:** [`app-android`](_por-componente/app-android.md) · [`app-ios`](_por-componente/app-ios.md) · [`web-app`](_por-componente/web-app.md) · design system: [`00-design-system`](../00-design-system/README.md)

Legenda: `AF` a fazer, `EI` em implementação, `OK` implementada, `AT` a atualizar (base mudou depois de começar), `OB` obsoleta; ⛔ = bloqueada. Colunas: `and` = `app-android`, `ios` = `app-ios`, `web` = `web-app`.

| RF | Título | `and` | `ios` | `web` |
|---|---|---|---|---|
| [RF-ONB-MODULOS-001](apresentacao-dos-modulos/RF-ONB-MODULOS-001/README.md) | Ver a apresentação na primeira abertura | [AF](apresentacao-dos-modulos/RF-ONB-MODULOS-001/app-android.md) | [AF](apresentacao-dos-modulos/RF-ONB-MODULOS-001/app-ios.md) | [AF](apresentacao-dos-modulos/RF-ONB-MODULOS-001/web-app.md) |
| [RF-ONB-MODULOS-002](apresentacao-dos-modulos/RF-ONB-MODULOS-002/README.md) | Avançar e voltar entre as páginas | [AF](apresentacao-dos-modulos/RF-ONB-MODULOS-002/app-android.md) | [AF](apresentacao-dos-modulos/RF-ONB-MODULOS-002/app-ios.md) | [AF](apresentacao-dos-modulos/RF-ONB-MODULOS-002/web-app.md) |
| [RF-ONB-MODULOS-003](apresentacao-dos-modulos/RF-ONB-MODULOS-003/README.md) | Pular a apresentação | [AF](apresentacao-dos-modulos/RF-ONB-MODULOS-003/app-android.md) | [AF](apresentacao-dos-modulos/RF-ONB-MODULOS-003/app-ios.md) | [AF](apresentacao-dos-modulos/RF-ONB-MODULOS-003/web-app.md) |
| [RF-ONB-MODULOS-004](apresentacao-dos-modulos/RF-ONB-MODULOS-004/README.md) | Ver a animação de cada módulo | [AF](apresentacao-dos-modulos/RF-ONB-MODULOS-004/app-android.md) | [AF](apresentacao-dos-modulos/RF-ONB-MODULOS-004/app-ios.md) | [AF](apresentacao-dos-modulos/RF-ONB-MODULOS-004/web-app.md) |
| [RF-ONB-MODULOS-005](apresentacao-dos-modulos/RF-ONB-MODULOS-005/README.md) | Usar em qualquer tela e com leitor de tela | [AF](apresentacao-dos-modulos/RF-ONB-MODULOS-005/app-android.md) | [AF](apresentacao-dos-modulos/RF-ONB-MODULOS-005/app-ios.md) | [AF](apresentacao-dos-modulos/RF-ONB-MODULOS-005/web-app.md) |
| [RF-ONB-MODULOS-006](apresentacao-dos-modulos/RF-ONB-MODULOS-006/README.md) | Ver a apresentação de novo | [AF](apresentacao-dos-modulos/RF-ONB-MODULOS-006/app-android.md) | [AF](apresentacao-dos-modulos/RF-ONB-MODULOS-006/app-ios.md) | [AF](apresentacao-dos-modulos/RF-ONB-MODULOS-006/web-app.md) |
| [RF-ONB-MODULOS-007](apresentacao-dos-modulos/RF-ONB-MODULOS-007/README.md) | Não interromper o que a pessoa foi fazer | [AF](apresentacao-dos-modulos/RF-ONB-MODULOS-007/app-android.md) | [AF](apresentacao-dos-modulos/RF-ONB-MODULOS-007/app-ios.md) | [AF](apresentacao-dos-modulos/RF-ONB-MODULOS-007/web-app.md) |
| [RF-ONB-NOVIDADE-001](novidades/RF-ONB-NOVIDADE-001/README.md) | Ver só o módulo que mudou | [AF](novidades/RF-ONB-NOVIDADE-001/app-android.md) | [AF](novidades/RF-ONB-NOVIDADE-001/app-ios.md) | [AF](novidades/RF-ONB-NOVIDADE-001/web-app.md) |
| [RF-ONB-NOVIDADE-002](novidades/RF-ONB-NOVIDADE-002/README.md) | Conhecer um módulo novo | [AF](novidades/RF-ONB-NOVIDADE-002/app-android.md) | [AF](novidades/RF-ONB-NOVIDADE-002/app-ios.md) | [AF](novidades/RF-ONB-NOVIDADE-002/web-app.md) |
| [RF-ONB-NOVIDADE-003](novidades/RF-ONB-NOVIDADE-003/README.md) | Juntar as novidades de quem ficou versões sem atualizar | [AF](novidades/RF-ONB-NOVIDADE-003/app-android.md) | [AF](novidades/RF-ONB-NOVIDADE-003/app-ios.md) | [AF](novidades/RF-ONB-NOVIDADE-003/web-app.md) |
| [RF-ONB-REGISTRO-001](registro-no-aparelho/RF-ONB-REGISTRO-001/README.md) | Gravar no aparelho o que foi visto | [AF](registro-no-aparelho/RF-ONB-REGISTRO-001/app-android.md) | [AF](registro-no-aparelho/RF-ONB-REGISTRO-001/app-ios.md) | [AF](registro-no-aparelho/RF-ONB-REGISTRO-001/web-app.md) |
| [RF-ONB-REGISTRO-002](registro-no-aparelho/RF-ONB-REGISTRO-002/README.md) | Ver de novo ao reinstalar ou entrar por outro canal | [AF](registro-no-aparelho/RF-ONB-REGISTRO-002/app-android.md) | [AF](registro-no-aparelho/RF-ONB-REGISTRO-002/app-ios.md) | [AF](registro-no-aparelho/RF-ONB-REGISTRO-002/web-app.md) |
| [RF-ONB-REGISTRO-003](registro-no-aparelho/RF-ONB-REGISTRO-003/README.md) | Continuar de onde parou | [AF](registro-no-aparelho/RF-ONB-REGISTRO-003/app-android.md) | [AF](registro-no-aparelho/RF-ONB-REGISTRO-003/app-ios.md) | [AF](registro-no-aparelho/RF-ONB-REGISTRO-003/web-app.md) |
