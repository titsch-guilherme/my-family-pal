---
status: ativo
data: 2026-12-31
resumo: "Resumo do treino no web: corrigir uma série mostra kg ou lb, conforme a pessoa (DIV-520)"
pedido: 98-prompt/2026-12-31-unidade-ao-corrigir-serie-web.md
---

# 2026-12-31: unidade ao corrigir uma série no resumo, no web

- O campo dizia "Série 1 · kg" também para quem usa libras; a conta já saía certa. Agora junta "Série 1" e a unidade da pessoa, dois textos que já existem, como no Android. O catálogo não muda.
- `summary.setWeight` ficou sem uso nos três apps. Tirar do catálogo pede nova aprovação dele: fica para a próxima mudança do catálogo.
