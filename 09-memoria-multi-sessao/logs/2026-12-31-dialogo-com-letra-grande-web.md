---
status: ativo
data: 2026-12-31
resumo: "O diálogo do web rola quando o texto não cabe, com as ações à vista (DIV-2584)"
pedido: 98-prompt/2026-12-31-dialogo-com-letra-grande-web.md
---

# 2026-12-31: o diálogo do web com letra grande (DIV-2584)

- Mesmo defeito do Android (DIV-2476). O conserto está em `ui-web` (estilo e, depois da revisão, `Dialog`), e vale para todos os diálogos do web e do backoffice.
- `check-keyboard.mjs` abre o aviso de três itens em 360 x 640 e 640 x 360 com o texto em 200%, em 180 x 320 (o zoom de 200% do navegador) e em letra normal. Sem o conserto, os três primeiros falham.
- Provas: 1.934 testes da base comum do web e 283 do backoffice, sem falha; as capturas de três diálogos da alimentação, nos quatro tamanhos, seguem aprovadas na comparação com o protótipo (de 97,6% a 99,8%).
- A lista de itens do aviso continua com a rolagem própria do protótipo aprovado (40% da altura da tela).

## Depois da revisão do PR 1068

- O campo em foco ficava atrás dos botões fixos: o `Dialog` mede a altura deles, que muda com a letra e com a quebra de linha, e a rolagem até o campo desconta essa altura.
- Com o teclado do celular aberto, o diálogo cabe na parte visível da tela.
- A lista de itens do aviso recebe o foco pelo Tab e rola com as setas; o foco ainda começa em "Cancelar".
- Botões que ocupam mais da metade do diálogo (quatro, um embaixo do outro, em tela baixa) rolam junto com o texto.
- `check-keyboard.mjs`: casos do aviso só com o teclado, do diálogo com a senha (com e sem o teclado do celular, em letra normal e em 200%) e da pergunta com quatro botões (640 x 360 em 200%, 320 x 320 e 320 x 256). Em 180 px de largura, a tela de Tarefas não cabe e a pergunta não foi medida; o `RNF-USAB-005` pede até 320 px.
- Provas: `ui-web` 138, `foods` 356 e backoffice 283, sem falha; as quatro telas do Adicionar alimento recapturadas, de 97,7% a 99,8% do protótipo.
- Não testado: leitor de tela, Safari e teclado de um telefone de verdade.
