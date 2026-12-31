---
status: ativo
data: 2026-12-31
resumo: "Ajustar refeição abre no web também quando a lista de membros não carrega (DIV-2583)"
pedido: 98-prompt/2026-12-31-ajustar-refeicao-sem-membros-web.md
---

# 2026-12-31: "Ajustar refeição" abre sem a lista de membros (DIV-2583)

- `MealEditor` usava o primeiro da lista de membros sem conferir se ela veio. Agora vale a última lista lida na página; sem nenhuma, a pessoa ajusta as próprias quantidades.
- Os avisos de restrição seguem tratando a lista vazia como não lida (DIV-2582).
- Testes em `sem-a-lista-de-membros.test.tsx`: os três de "Ajustar refeição" falham com o código de antes. A semana, Hoje, o passo a passo e a lista de compras já abriam sem a lista.
- Provas: cardápio 214 testes e teclado 25, sem falha; 14 capturas refeitas nos quatro tamanhos, todas aprovadas na comparação com o protótipo. Depois do ajuste da revisão, as sete de "Ajustar refeição" foram refeitas.
- Outros módulos do web, pela leitura do código: alimentos tem a lista opcional no tipo; receitas só perde o nome; treinos, objetivos e tarefas dizem que não carregou.
