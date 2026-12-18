---
id: REV-ALI-2026-12-17-r16
status: em-revisao
deriva_de: [08-governanca/backlog/divergencias.md]
afeta: [05-design/telas/3-aprovado/alimentacao, 01-requisitos-funcionais/_artefatos/dados-de-exemplo/02-alimentacao.json]
atualizado: 2026-12-18
---

# Rodada 2026-12-17-r16 — 02-alimentacao: protótipos de Alimentos, Adicionar alimento e Nutrientes de hoje

Pedido do Guilherme em 2026-12-18 ("Vamos ajustar os protótipos e os screenshots"), no lugar da exceção do portão para os PRs do web. O web ficou abaixo de 95% nessas telas, em parte por erro do protótipo e dos dados de exemplo, e em parte por coisa que o app ainda precisa mudar. Esta rodada só traz o lado do protótipo. Os protótipos continuam em `3-aprovado` porque as threads de plataforma comparam com esse caminho.

## O que pede a sua escolha (recomendação em cada item)

| # | Tela e estado | Mudança | Origem | Recomendação |
|---|---|---|---|---|
| 1 | Alimentos `detalheFamilia` (e `acoes`, `excluir`); Adicionar alimento `detalhe` (e `aviso`) | Aviso "Contém leite: atenção à intolerância à lactose de Guilherme" no detalhe do alimento, o mesmo texto da receita e do cardápio | DIV-302, `RN-ALI-RESTRICAO-006` | Aprovar. A regra já pede o aviso, e o mesmo texto nas três telas evita "alergia" para quem tem intolerância |
| 2 | Alimentos `lista` | Alimentos da família em ordem de nome (Granola, Iogurte, Pão de queijo), mantendo o selo Favorito | DIV-304 | Aprovar. Nenhuma regra dá outra ordem, e o favorito do membro já existe no diário |
| 3 | Adicionar alimento `detalhe` | "Informação nutricional (por 100 g)", com carboidrato antes de proteína, como no `liquido` e no detalhe de Alimentos | DIV-305 | Aprovar. O quadro de cima já mostra a porção escolhida |
| 4 | Diário `nutrientes` | Valores somados dos registros do dia (fibras 10,5 g, açúcares 43 g, saturada 17,1 g, sódio 938 mg) e uma nota por número de itens: "1 item sem fibras, gordura saturada e sódio" e "2 itens sem açúcares" | DIV-307, DIV-199, `RN-ALI-DIARIO-013` | Aprovar. A regra conta os itens de cada nutriente; quando todos têm o mesmo número, continua uma nota só |

## Correções mecânicas (sem escolha; listadas para conferência)

- **DIV-308:** a divisão das calorias por macro dos dados de exemplo estava escrita à mão. Recalculada pela `RN-ALI-ALIMENTO-016`: iogurte 32/24/44, suco 90/6/4, arroz 91/8/1 (gordura 0,2 g) e pão de queijo 46/10/44. Os nutrientes do dia passam a ser a soma dos registros. O suco de 250 mL tem 113 kcal (45 × 2,5).
- **DIV-309:** as folhas ganham o botão Fechar do design system (ações do alimento, "Cadastrar o quê?"). Ações e Excluir mostram a barra do detalhe (voltar e mais), e Cadastrar e Aviso mostram o voltar. O alimento adicionado aparece em "Da família (4)", e não mais no catálogo base (`RF-ALI-ALIMENTO-004`). O líquido ganha o favorito, "Escolher" e a fonte do dado, como o detalhe sólido. O iogurte aparece como favorito, porque está nos favoritos do Guilherme nos dados.

## O que fica com o app (não muda o protótipo)

O web passa a seguir o protótipo nestes pontos, nos PRs do web: ler código de barras digitando o código (ADR-0048, PR próprio), data "3 nov", "Saturada" sob gordura, recentes e fibras dos dados de exemplo, selo Favorito na lista de Alimentos, ícone de alerta no aviso e título do detalhe.

## O que a máquina achou

`consistencia 02-alimentacao`: 0 bloqueios e 1 item para conferir. "Registrar" ficou mais estreito no `liquido` porque agora divide a barra com "Escolher", como no `detalhe`. Calorias rápidas e receita continuam só com "Registrar", de propósito.

`auditar-prototipo 02-alimentacao`: 0 bloqueios e 0 textos fora do catálogo.

Comparando com as capturas atuais do web, `detalhe`, `liquido`, `acoes`, `excluir` e `detalheFamilia` passam de 95% em medium, expanded e large. O que falta é do app: lista, adicionado e o compact.
