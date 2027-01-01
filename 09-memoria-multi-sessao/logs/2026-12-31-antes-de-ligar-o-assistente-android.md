---
status: ativo
data: 2026-12-31
resumo: "Cartões, foto, ditado, código de barras e treino pela conversa no Android, com a aba só em dev; faltam as jornadas em aparelho"
pedido: 98-prompt/2026-12-31-antes-de-ligar-o-assistente-android.md
---

# 2026-12-31: o que falta antes de ligar o assistente no Android

- A conversa ganha os cartões de confirmação, proposta, escolha e consulta, o convite, o leitor de código, a foto, o ditado e o treino. A aba aparece só em dev (`DEC-2671`); prod não muda.
- PR 1123, em rascunho. As jornadas 04/01, 04/02 e 04/04 estão escritas e ainda não passaram em aparelho: a primeira rodada achou os defeitos abaixo. A foto escolhe no seletor do próprio Android, pelo nome que ele dá à foto; se um aparelho usar outro nome, mudar só `subflows/escolher-foto-da-galeria.yaml`.
- O manifesto passa a pedir `RECORD_AUDIO`: antes de ir à Play, atualizar o formulário de segurança de dados. O áudio não sai do aparelho (ADR-0064), e o ditado só existe do Android 13 em diante.
- Fica de fora: histórico de conversas, "Ações do assistente", avaliação e "Desfazer" fora do treino. "Abrir medidas" não aparece para outra pessoa, porque a tela de medidas não recebe o membro (módulo 03). A permissão de notificação só é pedida pela tela do treino.
- A entrada "Peça algo ao assistente…" do Início abre a conversa com o foco no campo (`RF-INI-RESUMO-005`), pedido passado por `AssistantField`, em `core/navigation`.
- Com a aba em dev, o resumo do treino salvo já abre pelo assistente: na matriz do 03, as linhas do Android com motivo `modulo-escondido` (`RF-SAU-EXECUCAO-006`, `-017` e `RF-SAU-EXERCICIO-004`) voltam a poder ser cobertas. Dona: a frente da Saúde no Android.
- Conferir em aparelho: câmera, galeria, ditado, TalkBack e letra em 200%.

## 2027-01-01: o que a primeira rodada em aparelho mostrou

Os testes trocavam o serviço por respostas escritas à mão, e quatro defeitos só apareceram contra o dev de verdade:

- **Endereço:** em dev o assistente responde numa origem própria (`agentBaseUrl` do `config.json` do web); o endereço do site devolve 301. O app passou a ter `AppConfig.agentBaseUrl`, e a credencial só vai para a origem da API e a do assistente. Em prod as duas são a mesma.
- **Cartão de confirmação:** o serviço manda o título e o botão por chaves de outras áreas (`family.rename`, `menu.approve`). O app só conhecia as `assistant.*`, e o cartão ficava sem "Confirmar". Um teste lê as chaves das ferramentas do `api-agente` e cobra todas.
- **Resposta dos comandos:** vem dentro de `result`. O app lia no nível de cima: nenhuma foto subia, e a decisão do cartão só aparecia pela releitura da conversa.
- **Jornada 00/01:** com a aba Assistente, mover Família para cima pede dois toques.

Dá para conferir o app contra dev na nuvem, sem aparelho: um teste Robolectric da tela com os adaptadores reais e uma conta de teste criada e apagada pela API. Ele fica fora do repositório, porque depende da rede. Não cobre o seletor de fotos do sistema, o teclado nem o recomeço do app.
