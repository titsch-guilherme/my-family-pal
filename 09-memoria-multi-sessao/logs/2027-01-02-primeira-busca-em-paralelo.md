---
status: ativo
data: 2027-01-02
resumo: "A primeira busca de alimento baixa o índice de marcas enquanto lê as mudanças do catálogo (DIV-2936)"
pedido: 98-prompt/2027-01-02-primeira-busca-em-paralelo.md
---

# 2027-01-02: a primeira busca de alimento, com o download em paralelo

- **Ler os tempos com cuidado:** quando o backoffice mudou algum alimento, o índice geral abre dentro de `changesMs`. Não somar o `openMs` dele outra vez.
- **Depois desta mudança**, `downloadMs` corre junto com `changesMs`. Abrir o índice geral prende o processador e pode alongar o download. Comparar antes e depois pela soma `changesMs + indexMs + itemsMs`.
- **O que sobra é processador**, cerca de 930 ms para abrir os dois índices. Cortar isso pede mais memória na função, que tem custo, ou um índice geral mais barato de abrir.
