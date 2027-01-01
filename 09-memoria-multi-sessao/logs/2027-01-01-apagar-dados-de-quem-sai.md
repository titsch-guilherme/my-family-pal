---
status: ativo
data: 2027-01-01
resumo: "Quem sai da família, é removido ou exclui a conta: Alimentação e Saúde passam a apagar só os dados da pessoa (RNF-PRIV-006, DEC-2741)"
pedido: 98-prompt/2027-01-01-apagar-dados-da-familia.md
---

# 2027-01-01: apagar os dados de quem sai da família

- Segunda parte da limpeza, depois do PR 1143 (família excluída). A mesma reação `data-erasure` passa a ouvir `EVT-MemberLeft` e `EVT-MemberRemoved` em Alimentação e Saúde.
- A exclusão da conta emite `EVT-MemberLeft` antes de `EVT-UserAccountDeleted`, que só leva o `userId`. Por isso nenhum contrato mudou.
- Saúde: cada documento é de um membro ou da família; saem os da pessoa. Alimentação: além dos registros dela, os cardápios são regravados sem as porções, metas, alimentos diários e avisos dela, com a versão seguinte e condição na versão lida.
- Ficam os conteúdos da família (receitas, alimentos, exercícios, favoritos). `createdBy` guarda só um id que não leva mais a ninguém (PQ-215).
- Da revisão do PR 1143: runbook 3.7 para a DLQ da limpeza. O alarme `consumer-failures` de `dev` não precisou mudar: a janela de uma hora do CloudWatch é deslizante, e as 5 tentativas cabem em 48 minutos.
- Nada foi apagado em `dev` nem em `prod`.
- Falta: Tarefas (rotinas, rodízios e histórico de quem sai, TAR-P-18), depois do PR 1138, e a validação do `RNF-PRIV-006`.
