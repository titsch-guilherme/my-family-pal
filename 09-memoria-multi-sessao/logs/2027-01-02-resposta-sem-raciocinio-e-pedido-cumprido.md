---
status: ativo
data: 2027-01-02
resumo: "O que o modelo escreve antes de uma ferramenta não aparece, e pedir para apagar ou mudar termina no cartão ou na mudança (DIV-2837, 2838, 2870 a 2873)"
pedido: 98-prompt/2027-01-02-resposta-sem-raciocinio-e-pedido-cumprido.md
---

# 2027-01-02: resposta sem raciocínio e pedido cumprido

- **Medida (`40e85809ae`, modelo real):** nada gravado em dobro. Sobraram o cartão de apagar (8 de 10), o raciocínio na resposta (4 em inglês, 2 em português) e o alimento composto que virava receita (4 de 12).
- **Caminho escolhido:** as listas de palavras deixavam passar uma frase nova a cada medida. O serviço passou a olhar a estrutura: se veio uma ferramenta depois do texto, se o pedido terminou no cartão ou na mudança, e o que a última resposta gravou.
- **Efeito no tempo:** a resposta aparece cerca de meio segundo depois, e um pedido que consulta dados mostra só o indicador até a resposta, sem o "vou procurar". O primeiro texto desses pedidos chega mais tarde: medir contra a `RNF-AGENTE-DESEMP-001`.
- **Não testado:** o modelo de verdade. A nuvem e os Macs não têm acesso a ele fora de `dev`; a medida roda depois do deploy, com o roteiro em `/mnt/project-files/assistente-android/medida-2870/`.
