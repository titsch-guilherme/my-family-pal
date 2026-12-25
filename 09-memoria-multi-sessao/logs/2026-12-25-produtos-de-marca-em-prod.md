---
status: ativo
resumo: "Cópia aberta do Open Food Facts (RF-IDF-SOBRE-005, r35 do 01): arquivo público no servico-alimentacao e link nos três apps (DEC-1714), antes de ligar os produtos de marca em prod"
---
# 2026-12-25: Levar os produtos de marca a prod

- Pedido: [98-prompt/2026-12-25-013](../../98-prompt/2026-12-25-013-levar-os-produtos-de-marca-a-prod.md). Este PR substitui o 721, que trazia só os requisitos da r35.
- **Aprovações do Guilherme (cartões, 18:53 UTC):** os 6 itens da r35, com a `IDF-P-39` aceita como sugerida, e `prod` sem esperar o iPhone (mudança na `DEC-1712`).
- **DEC-1714 (a revisar):** o arquivo de itens da carga é a própria cópia aberta, entregue por uma rota pública do servico-alimentacao que redireciona para um endereço assinado. A organização na AWS proíbe bucket público.
- **Ordem até `prod`:** este PR; `publicar-carga` com uma versão nova (a atual não tem a cópia aberta); PR com o manifesto novo e `brandedFoods` em `envs/prod.ts`; deploy de `dev` e conferência do download; `deploy-prod` com o "sim" do Guilherme.
- **Não rodar `deploy-prod` entre este PR e o do manifesto:** o link do app apontaria para um arquivo que ainda não está no ar (`RN-IDF-SOBRE-009` e).
- Falta provar na AWS que a API aceita o limite de 0,1 chamada por segundo na rota: só o deploy de `dev` mostra.
