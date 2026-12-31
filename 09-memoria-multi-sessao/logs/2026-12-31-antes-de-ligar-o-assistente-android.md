---
status: ativo
data: 2026-12-31
resumo: "Cartões, foto, ditado, código de barras e treino pela conversa no Android, com a aba escondida; faltam as jornadas em aparelho"
pedido: 98-prompt/2026-12-31-antes-de-ligar-o-assistente-android.md
---

# 2026-12-31: o que falta antes de ligar o assistente no Android

- A conversa ganha os cartões de confirmação, proposta, escolha e consulta, o convite, o leitor de código, a foto, o ditado e o treino. A aba segue escondida em dev e prod (`VariantDestinations.kt`).
- As jornadas 04/01, 04/02 e 04/04 estão escritas e nunca rodaram: precisam da aba ligada em dev. A foto escolhe no seletor do próprio Android, pelo nome que ele dá à foto; se um aparelho usar outro nome, mudar só `subflows/escolher-foto-da-galeria.yaml`.
- O manifesto passa a pedir `RECORD_AUDIO`: antes de ir à Play, atualizar o formulário de segurança de dados. O áudio não sai do aparelho (ADR-0064), e o ditado só existe do Android 13 em diante.
- Fica de fora: histórico de conversas, "Ações do assistente", avaliação e "Desfazer" fora do treino. "Abrir medidas" não aparece para outra pessoa, porque a tela de medidas não recebe o membro (módulo 03). A permissão de notificação só é pedida pela tela do treino.
- Conferir em aparelho: câmera, galeria, ditado, TalkBack e letra em 200%.
