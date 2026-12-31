---
status: ativo
data: 2026-12-31
resumo: "Landing em 320 px e com letra em 200% sem rolagem para o lado (DIV-2589); carga com vírgula no web conferida"
pedido: 98-prompt/2026-12-31-landing-letra-grande.md
---

# 2026-12-31: landing com letra grande e carga com vírgula no web

- Em letra normal, a posição e o tamanho de cada elemento de nove páginas foram comparados antes e depois, em sete larguras: só a página de 320 px mudou.
- As larguras das regras do cabeçalho estão em `em` do próprio cabeçalho, como nas linhas de lista (DIV-2586).
- Carga com o separador do idioma (o defeito que o Android corrigiu na DIV-2637): no navegador, com 50,5 digitado com ponto e com vírgula, a série atual, a feita ao tocar, o resumo e o plano mostram "50,5" em português e "50.5" em inglês. O web já usava o formato do idioma; nada mudou no código.
