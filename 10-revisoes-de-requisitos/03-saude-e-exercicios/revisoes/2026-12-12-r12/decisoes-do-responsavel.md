---
id: REV-SAU-2026-12-12-r12-decisoes
status: proposto
deriva_de: [08-governanca/backlog/divergencias.md, 10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r12/revisao.html]
afeta: [05-design/telas/3-aprovado/saude-e-exercicios]
atualizado: 2026-12-12
---

# Rodada r12 — itens para a decisão do responsável

A rodada r12 traz para reaprovação seis telas do módulo 03, com os defeitos que o iOS achou ao comparar as capturas com os protótipos nos tamanhos `compact`, `medium`, `expanded` e `large` (DIV-066 a DIV-076 em `08-governanca/backlog/divergencias.md`). São defeitos do protótipo: controles nativos do navegador onde o design system tem componente, ícones sem tamanho, dados que contradizem estados irmãos e uma grade que não cabe no `large`. Nenhum RF, componente ou texto do catálogo mudou nesta rodada. A BibliotecaExercicios não mudou.

O ART-TEXTOS também aparece para decidir, mas não por esta rodada: o catálogo ganhou 43 linhas nos merges das plataformas depois da aprovação da r11 (commits das branches `-and` e `-ios`). Confira essas chaves antes de aprovar.

| # | Decisão | O que foi feito na r12 | Recomendação | Item da revisão |
|---|---|---|---|---|
| 1 | Formato das datas nos campos (registro, prazo, avaliação) | Os 7 campos de data trocaram o `input type=date` do navegador pelo campo do DatePicker aprovado, que mostra a data curta do idioma com "Hoje"/"Ontem" em 700: "Hoje · 8 dez 2026", "11 dez 2026", "1 dez 2026", "6 out 2026", "28 fev 2027", "31 mar 2027" | Manter o formato do DatePicker aprovado ("Hoje · 8 dez 2026"), em vez de "08/12/2026": é o que o componente define e o que se lê melhor. Os apps usam o formatador da plataforma com estilo de data curta e mês abreviado | Telas Progresso, Objetivos, AvaliacaoCorporal |
| 2 | Grade dos objetivos no `large` | Duas colunas também no `large`. A coluna de conteúdo fica em 720 px (`proto-center`), e com três colunas os cartões tinham 232 px, menos que no celular: títulos em duas linhas e "Desempenho · sem prazo" quebrando ao lado do selo | Duas colunas (como ficou). Alternativa: alargar a coluna de conteúdo da lista de objetivos no `large` para caber três cartões de pelo menos 320 px | Tela Objetivos |
| 3 | Espaço da dica em AvaliacaoCorporal `protocolo` | Sem mudança no protótipo: a dica está a 10 px do último cartão, com a entrelinha do token `body-sm` (14 px / 1,45 = caixa de 20,3 px). Medidas a 390 px: cartões de 99,2 · 99,2 · 99,2 · 64 px | O ajuste é no iOS: usar a entrelinha do token (1,45, não 1,5) e conferir a altura dos cartões, que soma a diferença. O 10 px é o espaço entre opções usado em todas as telas do módulo | Tela AvaliacaoCorporal |
| 4 | Reabrir as aprovações alteradas (`reabrir --propagar`) | Não rodado: as seis telas aparecem como "alterado depois de aprovado" | Aprovar a r12 com as decisões 1 a 3 e rodar `revisao_requisitos.py reabrir 03-saude-e-exercicios --propagar` com o seu OK | — |

## O que mudou em cada tela

Dados de exemplo da r09 e da r11: hoje é terça, 8 de dezembro; plano de "Você" "Empurrar, puxar e pernas", Dia 2 Puxar 1 (Barra fixa, Remada curvada com barra, Remada unilateral com halter, Pullover com halter, Puxada na polia, Rosca direta, Tríceps corda).

- **TreinosPlano.**
  - `copiar`: os destinos são cartões de escolha do Checkbox (`mfp-checkbox--card` com `type="radio"`), como em Objetivos `criarTipo`: "Marina", marcada, com "Adulto · substitui o plano ativo, que fica guardado", e "Theo", com "Dependente · as cargas vão em branco". Antes era uma linha com o rádio do navegador no fim.
  - `acoesTreino` (Editar treino, Copiar para…, Excluir treino) e `acoes` (6 ações do exercício): o ícone fica na caixa de 44 px do ListItem, com o desenho de 22 px. Antes, em `acoesTreino`, o SVG não tinha tamanho (0 × 0), e em `acoes` o desenho ocupava os 44 px. Nas ações de excluir, a caixa usa `danger-bg` e o ícone `danger-fg`.
  - `series` (Leg press 45°): nenhuma série aparece como atual. Antes, a série 1 tinha o fundo e a barra de "atual" do SetRow, que é estado da execução.
- **ExecucaoTreino.**
  - Lista lateral (`expanded` e maiores), por estado:
    - `serie`: Barra fixa, Remada curvada e Remada unilateral "3 de 3"; Pullover com halter atual, "0 de 3"; os outros "0 de 3".
    - `descanso`, `descansoFim`, `permissao`, `menu`, `historico`, `trocarNaHora`, `trocarBusca` e `adicionarNaHora`: o mesmo, com o Pullover em "1 de 3".
    - `pesoCorporal`: Barra fixa atual, "2 de 3"; os outros "0 de 3".
    - `superset`: os quatro primeiros "3 de 3"; Puxada na polia "pulado"; Rosca direta atual, "1 de 3"; Tríceps corda "1 de 3".
  - A lista ganha 24 px de margem à direita e 16 px acima. Antes encostava na borda da janela.
  - `menu`: ícones na caixa de 44 px do ListItem.
- **ResumoTreino.**
  - A lista segue a ordem do treino: Barra fixa, Remada baixa no cabo (troca só de hoje), Remada unilateral com halter (novo: "3 séries", 22 kg × 10 nas três, 1RM 29 kg), Pullover com halter, e "Ver os outros 3 exercícios".
  - `incompleto`: "6 exercícios" e "Ver os outros 2 exercícios".
  - Tabelas de séries com colunas fixas: Série com 44 px, como no SetRow, e 1RM com 112 px; carga × repetições fica com o resto.
- **Progresso.**
  - Campos de data com o DatePicker: `registrar` "Hoje · 8 dez 2026", `erro` "11 dez 2026" (borda de erro, "A data não pode ser no futuro."), `registro` "1 dez 2026", `partida` "6 out 2026".
  - `acoesDependente`: ícones na caixa de 44 px.
- **Objetivos.**
  - Prazos com o DatePicker: "28 fev 2027" (criar) e "31 mar 2027" (editar).
  - Grade de duas colunas também no `large` (cartões de 354 px).
  - `acoes`: ícones na caixa de 44 px.
- **AvaliacaoCorporal.** Data da avaliação com o DatePicker: "Hoje · 8 dez 2026".

Conferidos sem mudança, a pedido do iOS: TreinosPlano `copiarDe` e `removido` no `large` (nada nativo, sem elemento sem tamanho, dados iguais aos dos irmãos: em `removido`, a Mesa flexora some do Dia 3, que fica com 6 exercícios).

Nota para as capturas (não é decisão): a folha entra com uma animação de 280 ms de opacidade (`mfp-sheet-in`). Uma captura do protótipo antes do fim mostra o fundo através da folha. O `comparar-design.cjs` espera 400 a 1200 ms, então isso só aparece em capturas feitas à mão ou em aba em segundo plano.
