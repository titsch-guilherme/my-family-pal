---
status: ativo
data: 2026-12-31
resumo: "Cartões, foto, ditado, código de barras e treino pela conversa no Android, com a aba só em dev; faltam as jornadas em aparelho"
pedido: 98-prompt/2026-12-31-antes-de-ligar-o-assistente-android.md
---

# 2026-12-31: o que falta antes de ligar o assistente no Android

- A conversa ganha os cartões de confirmação, proposta, escolha e consulta, o convite, o leitor de código, a foto, o ditado e o treino. A aba aparece só em dev (`DEC-2671`); prod não muda.
- PR 1123, em rascunho. As jornadas 04/01, 04/02 e 04/04 estão escritas e nunca rodaram. A foto escolhe no seletor do próprio Android, pelo nome que ele dá à foto; se um aparelho usar outro nome, mudar só `subflows/escolher-foto-da-galeria.yaml`.
- O manifesto passa a pedir `RECORD_AUDIO`: antes de ir à Play, atualizar o formulário de segurança de dados. O áudio não sai do aparelho (ADR-0064), e o ditado só existe do Android 13 em diante.
- Fica de fora: histórico de conversas, "Ações do assistente", avaliação e "Desfazer" fora do treino. "Abrir medidas" não aparece para outra pessoa, porque a tela de medidas não recebe o membro (módulo 03). A permissão de notificação só é pedida pela tela do treino.
- A entrada "Peça algo ao assistente…" do Início abre a conversa com o foco no campo (`RF-INI-RESUMO-005`), pedido passado por `AssistantField`, em `core/navigation`.
- Com a aba em dev, o resumo do treino salvo já abre pelo assistente: na matriz do 03, as linhas do Android com motivo `modulo-escondido` (`RF-SAU-EXECUCAO-006`, `-017` e `RF-SAU-EXERCICIO-004`) voltam a poder ser cobertas. Dona: a frente da Saúde no Android.
- Conferir em aparelho: câmera, galeria, ditado, TalkBack e letra em 200%.
