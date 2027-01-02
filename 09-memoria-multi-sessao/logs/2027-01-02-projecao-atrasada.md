---
status: ativo
data: 2027-01-02
resumo: "O projetor da família relê o estado depois de gravar, e uma entrega atrasada não traz de volta o que foi excluído (DIV-2961)"
pedido: 98-prompt/2027-01-02-projecao-atrasada.md
---

# 2027-01-02: a projeção atrasada não desfaz a mais nova

- Gravar "só se a versão for maior" não protege contra exclusão: o documento apagado não tem versão, e a entrega atrasada o cria de novo.
- Reler a tabela de escrita depois de gravar fecha a corrida sem marca de exclusão: se a mudança veio antes da releitura, esta entrega a vê; se veio depois, o evento dela ainda vai passar.
- Sobra um caso: a entrega atrasada grava a prévia de uma família já excluída e a função cai antes da releitura. A nova tentativa não conhece mais o convite.
- Saúde, alimentação e tarefas não têm essa corrida: a exclusão de um item deixa uma marca, a da família também, e o apagamento dos dados de quem saiu ou da família excluída roda 15 minutos depois (`dataErasure`), quando nenhuma entrega antiga está mais no ar. Encurtar esse atraso traria o defeito para eles.
