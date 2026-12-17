---
id: TELA-APP-TELA
status: aprovado
modulo: compartilhado
componentes: [TopBar, IconButton, Field, Checkbox, Banner, SetRow, RestTimer, ActionDock, Button, Sheet, ListItem, Avatar, NavigationRail]
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/teclado-e-folhas]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-17
aprovado_em: 2026-12-16
---

# Teclado e folhas

Protótipo: [`TecladoEFolhas.dc.html`](TecladoEFolhas.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)).

Mostra, em três exemplos, o que **toda tela com campo e toda folha** passam a fazer. "Adicionar membro", a série do treino, as ações de uma receita e "Renomear a família" são só exemplos; o desenho delas continua nos módulos donos. O teclado aparece como blocos sem letras, porque quem o desenha é o sistema.

| | |
|---|---|
| Estados (`?state=`) | `formulario`, `formularioTeclado`, `treinoTeclado`, `treinoTecladoIphone`, `folha`, `folhaArrastando`, `folhaTeclado` |
| Tamanhos de tela | `compact`, `medium` (folha inferior), `expanded` (folha lateral, sem arrastar) e `large` (folha lateral, sem teclado na tela) |
| Requisitos | RF-APP-TELA-001 e RF-APP-TELA-002 |

## Estado por requisito

| Estado | O que mostra | Requisitos |
|---|---|---|
| `formulario` | Sem teclado: ação principal no rodapé | RF-APP-TELA-001 |
| `formularioTeclado` | Teclado aberto: a ação encosta nele, a tela rolou e o campo está inteiro | RF-APP-TELA-001 |
| `treinoTeclado` | Teclado numérico: série em edição, descanso em uma linha e "Registrar série" (`APP-P-11`) | RF-APP-TELA-001 |
| `treinoTecladoIphone` | Só no iPhone: barra com "Próximo" encostada no teclado numérico, que leva da carga às repetições. Nas repetições, o último campo, a barra não aparece (`DEC-632`) | RF-APP-TELA-001 |
| `folha` | Folha de ações da receita aberta, como em Receitas (`acoes`) | RF-APP-TELA-002 |
| `folhaArrastando` | A folha acompanha o dedo e o fundo clareia | RF-APP-TELA-002 |
| `folhaTeclado` | Folha com campo: subiu inteira, campo e "Salvar" visíveis | RF-APP-TELA-002 |

## Atualização de 2026-12-17 (`DEC-577`, `DEC-632`)

- `formulario` e `formularioTeclado` usam o formulário de [Convite](../../identidade-e-familia/Convite/README.md) como ele é no app ("É dependente", "Convite por link", "Compartilhar convite", indisponível sem nome).
- `folha` e `folhaArrastando` usam a folha de ações de [Receitas](../../alimentacao/Receitas/README.md) (`acoes`). A folha com as opções do Pedro não existe no app: tocar num membro abre o perfil.
- Estado novo `treinoTecladoIphone`.

Vai para reaprovação na r15.
