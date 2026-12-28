---
status: ativo
resumo: "Web: a conta que entra depois de a sessão de outra expirar não acha mais nada da anterior (DIV-2500)"
---
# 2026-12-28: Dados de outra conta depois de a sessão expirar

- Pedido do coordenador, a partir da revisão do PR 1001. Reproduzido: a segunda pessoa via os dados da primeira até a resposta chegar, e os rascunhos ficavam no navegador.
- **Feito:** o shell percebe a troca de conta, apaga o cache e os armazenamentos e recarrega a página (`watchAccount`, `claimFamilyStorage`). A mesma conta mantém tudo. DIV-2500.
- **Android e iPhone:** sem o caso, por leitura.
- **Falta:** a vez do PR na fila, depois do gate final da Saúde.
