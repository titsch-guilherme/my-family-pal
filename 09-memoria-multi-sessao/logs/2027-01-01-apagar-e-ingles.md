---
status: ativo
data: 2027-01-01
resumo: "Pedir para apagar sempre leva ao cartão (DIV-2837), e o raciocínio em inglês não chega à pessoa (DIV-2838)"
pedido: 98-prompt/2027-01-01-apagar-e-ingles.md
---

# 2027-01-01: apagar sem cartão e o raciocínio em inglês

- **Medida (`da59c24960`, modelo real):** "apaga a receita" com cartão em 7 de 10; 6 respostas com raciocínio em inglês, mesmo com a instrução da `DIV-2832`. As instruções não bastaram nos dois casos, então o serviço passou a garantir.
- **`DIV-2837` (`turn.ts`, `made-before.ts`, `prompt.ts`):** quando a resposta só pede a confirmação no texto, o modelo é avisado, e o cartão entra na mesma resposta. Custa uma chamada a mais, só nesse caso. Um pedido de apagar também começa sempre por uma ferramenta: 1 das 10 respostas tinha falhado porque o filtro de conteúdo barrou o que o modelo escreveu antes dela (`PQ-2810`).
- **`DIV-2838` (`english-lead.ts`):** as frases em inglês do começo de cada trecho saem antes de a pessoa ver.
- **Falta:** repetir os itens 03 e 16 a 24 depois do deploy.
