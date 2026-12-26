---
status: ativo
resumo: O topo das telas de entrada do web fica ao alcance da rolagem em janela baixa (DIV-2240, lado do web)
---
# 2026-12-26: tela de entrada em janela baixa (DIV-2240, web)

- **Defeito, visto em dev:** a partir de 600 px, o painel centraliza o conteúdo mesmo quando ele não cabe. Em 700 x 480, os primeiros 203 px ficavam acima da janela e a rolagem não chegava até eles; em 1000 x 480, 82 px.
- **Correção:** `justify-content: safe center`, igual ao protótipo (PR 893). O desenho de quem cabe na altura não muda.
- **Prova:** três janelas novas no `check-keyboard.mjs`, no navegador de verdade.
- **DIV-2240:** o registro nasce no PR 893. Quem entrar por último marca o lado do web como corrigido.
