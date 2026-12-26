---
status: ativo
data: 2026-12-26
resumo: "Android avisa quando excluir, salvar ou copiar um treino ou excluir um exercício falha"
pedido: 98-prompt/2026-12-26-002-fechar-a-saude-no-android.md
atualizado: 2026-12-26
---
# 2026-12-26: Avisar o que falha em Treinos, no Android

- Excluir um exercício que o serviço recusa (409 quando ele é o único de um treino) deixava a confirmação aberta, sem aviso (DIV-2180, parte do Android). Agora ela fecha e o erro geral aparece, como no iPhone.
- O mesmo valia para excluir, salvar e copiar um treino, e copiar o plano de alguém (DIV-2172).
- O texto próprio do 409 espera a r40 do 03. O erro geral manda verificar a conexão, o que não é a causa nesse caso.
- A DIV-2180 está na branch `claude/editar-exercicio-ios`: marcar a parte do Android nela quando o registro chegar à `main`.
