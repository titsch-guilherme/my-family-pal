---
status: ativo
data: 2027-01-01
resumo: "Com a conexão do Google desligada, o Calendário diz que ela está indisponível e não culpa a conexão"
pedido: 98-prompt/2027-01-01-google-ainda-nao-disponivel.md
---

# 2027-01-01: conexão do Google desligada

- Os requisitos não dizem o que mostrar com a conexão desligada no ambiente (`DIV-1270`). Ficou "Google indisponível no momento", com um texto que já existe no catálogo (`DEC-1269`, a revisar).
- O serviço agora separa "desligado" (`google-not-offered`, 422) de "o Google não respondeu" (`google-unavailable`, 503): só o segundo melhora tentando de novo.
- Para a próxima rodada do módulo 08: dizer antes do toque que a conexão ainda não está disponível, ou esconder a opção enquanto ela estiver desligada.
