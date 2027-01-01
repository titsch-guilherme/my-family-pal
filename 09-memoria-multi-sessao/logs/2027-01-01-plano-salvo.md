---
status: ativo
data: 2027-01-01
resumo: "Perguntar sobre um plano já salvo não termina mais em \"Nada foi alterado\", e o assistente sabe que ele está salvo (DIV-2830)"
pedido: 98-prompt/2027-01-01-plano-salvo.md
---

# 2027-01-01: pergunta sobre um plano salvo

- **Defeito (`DIV-2830`):** depois de salvar pelo cartão, perguntar pelo plano às vezes terminava em erro, e a resposta dizia que nada foi salvo.
- **Causa do erro:** a resposta dizia "está salvo", a checagem da `DIV-2813` pedia ao modelo a ferramenta que faltava, e ele não respondia o código combinado. Por eliminação no log: na janela não houve outro `turn.failed` além do filtro da `DIV-2819`.
- **Causa do "não salvei":** as instruções proibiam dizer que uma proposta foi salva, sem exceção.
- **Conserto:** `turn.ts` aceita a resposta quando a pessoa só perguntou e nada do que foi feito antes está desfeito ou recusado pelo celular. `made-before.ts` reconhece perguntas com "o que", "qual", "quando" e iguais em inglês.
- **Falta:** depois do deploy, a sonda t28 (salvar um plano e fazer as duas perguntas).
- **Raciocínio na resposta (`DIV-2832`):** três respostas com o treino na tela começaram com o raciocínio do modelo em inglês. O pedido para não escrevê-lo vai agora na última linha das instruções (`WRITE_IN`), no idioma do app. Foi neste PR porque muda a mesma versão das instruções e se mede no mesmo deploy.
