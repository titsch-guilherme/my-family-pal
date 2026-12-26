---
status: ativo
resumo: O perfil do Android que não abre sem conexão passa a oferecer "Sair da conta" (DIV-2165)
---
# 2026-12-26: Sair da conta sem conexão no Android

- Pedido do coordenador, a partir de um achado da E2E: conferir o que o requisito pede quando o perfil não abre sem conexão e, se for divergência, registrar e corrigir.
- **DIV-2165:** é divergência. Sair da conta não depende de conexão, e o web já mantém a ação. No Android ela entrou no estado de falha do perfil. O iPhone tem o mesmo defeito e segue aberto.
- **DIV-2166 (aberta):** o avatar do Início não abre o perfil guardado sem conexão.
- **O que falta:** capturas, suítes e o registro de validação do RF-IDF-AUTH-008.
