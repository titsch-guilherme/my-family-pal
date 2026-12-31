---
status: ativo
data: 2026-12-31
resumo: "O diálogo do web rola quando o texto não cabe, com as ações à vista (DIV-2584)"
pedido: 98-prompt/2026-12-31-dialogo-com-letra-grande-web.md
---

# 2026-12-31: o diálogo do web com letra grande (DIV-2584)

- Mesmo defeito do Android (DIV-2476). O conserto é só de estilo, em `ui-web/src/styles.css`, e vale para todos os diálogos do web e do backoffice.
- `check-keyboard.mjs` abre o aviso de três itens em 360 x 640 e 640 x 360 com o texto em 200%, em 180 x 320 (o zoom de 200% do navegador) e em letra normal. Sem o conserto, os três primeiros falham.
- Provas: 1.934 testes da base comum do web e 283 do backoffice, sem falha; as capturas de três diálogos da alimentação, nos quatro tamanhos, seguem aprovadas na comparação com o protótipo (de 97,6% a 99,8%).
- A lista de itens do aviso continua com a rolagem própria do protótipo aprovado (40% da altura da tela).
