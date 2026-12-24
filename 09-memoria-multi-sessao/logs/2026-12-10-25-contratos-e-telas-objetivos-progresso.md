---
id: MEM-LOG-2026-12-10-25
iteracao: 25
status: ativo
data: 2026-12-10
executado_por: Claude (Opus 5.5)
pedido: 98-prompt/2026-12-10-002-contratos-e-telas-de-objetivos-e-progresso.md
atualizado: 2026-12-10
resumo: "Contratos do `servico-saude` (catálogo e 57 JSON Schemas) e telas Objetivos, Progresso e AvaliacaoCorporal com o componente ProgressChart; auditoria 32/47 e rodada r05 do módulo 03 (aprovada); TreinosPlano com o seletor de seção e componente DatePicker; r06 aprovada, módulo 03 com 47/47 RFs prontos"
---

# Iteração 25: contratos do servico-saude e telas de objetivos e progresso

## Pedido

Com o módulo 03 aprovado, a auditoria mostrava os RFs bloqueados por três faltas: contratos CQRS do `servico-saude`, telas de objetivos e telas de progresso. O responsável pediu para gerar o que faltava, rodar a auditoria e gerar uma nova rodada de revisão.

## O que foi feito

| Pasta | Mudança |
|---|---|
| `03-arquitetura/01-sistema/03-cqrs-e-eventos` | Catálogo `catalogo-saude-exercicios.md` (proposto): regras comuns, 24 comandos, 12 consultas, 21 eventos (sem valores de medida, cargas nem notas) e os RFs sem contrato próprio (`RF-SAU-TREINO-009`, `RF-SAU-EXECUCAO-004`) |
| `codigo/contratos/health` | 57 JSON Schemas 2020-12 (`x-contract`, `x-assistant`, `x-result`), validados com Ajv |
| `06-qualidade/rastreabilidade` | Coluna Contratos dos 47 RFs do módulo 03; coluna Tela de objetivos e progresso apontando para as telas novas |
| `01-requisitos-funcionais/04-assistente-ia` | Catálogo de ferramentas com a coluna Contrato na seção SAU e os papéis `DEPENDENTE*` alinhados às regras |
| `05-design/design-system/componentes` | Componente novo `ProgressChart` (uma série, alvo tracejado com rótulo direto, foco com dica, tabela como alternativa), em `2-em-revisao` |
| `05-design/telas/2-em-revisao/saude-e-exercicios` | Telas Objetivos (15 estados), Progresso (13) e AvaliacaoCorporal (9), nos quatro tamanhos de tela, com seletor de seção "Treinos · Objetivos · Medidas"; índice `telas/saude-e-exercicios.md` com rastreabilidade |
| `10-revisoes-de-requisitos/03-saude-e-exercicios` | Auditoria de 2026-12-10: 32 de 47 RFs prontos, bloqueios restantes só nas aprovações do ProgressChart e das três telas. Rodada r05 gerada com esses 4 itens |

## Pendências

- Rodada r05 aguarda o responsável. Aprovar o ProgressChart e as três telas libera os 15 RFs restantes (47 de 47).
- TreinosPlano (aprovada) ainda não tem o seletor de seção das telas novas; a mudança volta para revisão.

## Rodada r05 e retrabalho (2026-12-10)

O responsável aprovou no thread os 4 itens da r05 e pediu dois ajustes: as telas de treino precisam da navegação para objetivos e medidas, e o design system precisa de um DatePicker.

| Pasta | Mudança |
|---|---|
| `10-revisoes-de-requisitos/03-saude-e-exercicios` | r05 registrada e propagada (`decisoes.json` montado a partir da mensagem do responsável): ProgressChart, Objetivos, Progresso e AvaliacaoCorporal em `3-aprovado`. TreinosPlano e o fluxo 01 alterados, com a aprovação invalidada (`reabrir --propagar`). Rodada r06 com os dois |
| `05-design/telas/2-em-revisao/saude-e-exercicios/TreinosPlano` | Seletor de seção "Treinos · Objetivos · Medidas" acima dos Chips de membro; com o Theo selecionado, Objetivos e Medidas abrem no Theo |
| `05-design/fluxos/2-em-revisao/saude-e-exercicios` | Fluxo 01 com a troca de seção. O fluxo 02 voltou para `2-em-revisao` só pela regra de dependência (conteúdo igual, aprovação mantida); volta a `3-aprovado` quando a TreinosPlano for aprovada |
| `05-design/design-system/componentes/2-em-revisao/DatePicker` | Componente novo: campo que abre um calendário (folha no celular, painel ancorado a partir do foldable), atalhos, limites `min`/`max`, mês e ano, digitação, teclado no padrão de grade da WAI-ARIA, mapeamento Compose/SwiftUI/React |

## Pendências (r05)

- r06 aguarda o responsável (TreinosPlano e fluxo 01).
- O DatePicker não entra na revisão do módulo enquanto nenhuma tela o usar; adotá-lo em Progresso, AvaliacaoCorporal e Objetivos e apontar a linha "Data" do Field para ele leva essas telas e o Field de volta à revisão.
- `internacionalizacao.md` diz que a semana começa na segunda em pt-BR; o CLDR diz domingo.
- Das telas Objetivos e Progresso, "Treinos" volta para o plano de quem usa o app, mesmo com o Theo selecionado.

## Rodada r06 (2026-12-10)

O responsável respondeu "aprovado" à r06 e à apresentação do DatePicker. A TreinosPlano e o fluxo 01 foram registrados e propagados para `3-aprovado`; o fluxo 02 voltou a `3-aprovado` (aprovação mantida, conteúdo igual), e o DatePicker foi para `3-aprovado`. Auditoria: **47 de 47 RFs do módulo 03 prontos para desenvolvimento**. Adotar o DatePicker nas telas com campo de data continua como próximo passo opcional.
