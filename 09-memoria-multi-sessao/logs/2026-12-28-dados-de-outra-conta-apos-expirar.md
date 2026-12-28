---
status: ativo
resumo: "Web: a conta que entra depois de a sessão de outra expirar não acha mais nada da anterior (DIV-2500)"
---
# 2026-12-28: Dados de outra conta depois de a sessão expirar

- Pedido do coordenador, a partir da revisão do PR 1001. Reproduzido: a segunda pessoa via os dados da primeira até a resposta chegar, e os rascunhos ficavam no navegador.
- **Feito:** o shell percebe a troca de conta, apaga o cache e os armazenamentos e recarrega a página (`watchAccount`, `claimFamilyStorage`). A mesma conta mantém tudo. DIV-2500.
- **Revisão do PR 1009:** corrigido o caso de duas abas (a limpeza não apaga o que é da conta nova, o pedido da anterior não sai com o acesso da nova, a aba antiga recomeça na hora), o aviso de saída que segurava a recarga e a preferência não enviada da mesma conta (DIV-2501). Conferido no Chromium.
- **Android e iPhone:** sem o caso, por leitura.
- **Falta:** a vez do PR na fila, depois do PR 1001, com a main e a recaptura das telas vencidas.
