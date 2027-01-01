---
status: ativo
data: 2027-01-01
resumo: "Tarefas: ao sair da família, as rotinas da pessoa terminam, as tarefas só dela viram livres e o histórico dela é apagado (TAR-P-18, DEC-2742)"
pedido: 98-prompt/2027-01-01-apagar-dados-da-familia.md
---

# 2027-01-01: Tarefas de quem sai da família

- A reação `data-erasure` de Tarefas passa a receber `MemberLeft` e `MemberRemoved`, como Alimentação e Saúde (`DEC-2741`).
- O kit ganhou o passo `beforeMember`. Tarefas precisa das marcas da pessoa para saber qual vez ela já fez, então o que é também dos outros muda antes de as marcas serem apagadas.
- Séries, eventos, recompensas e agendas mudam pelo mesmo commit dos comandos, com eventos: as cópias, a tabela de leitura e os lembretes seguem sozinhos. A função ganhou só as permissões de leitura e de conferência que esse commit usa.
- As escolhas que a TAR-P-18 não detalha estão na `DEC-2742`, a revisar.
- As agendas que a própria pessoa conectou já eram desconectadas pela sincronização (`RF-TAR-AGENDA-006`).
