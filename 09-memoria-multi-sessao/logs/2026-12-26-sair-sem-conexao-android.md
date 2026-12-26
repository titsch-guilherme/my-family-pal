---
status: ativo
resumo: Sem conexão, o perfil do Android abre com o que está guardado e sempre oferece "Sair da conta" (DIV-2165, DIV-2166)
---
# 2026-12-26: Sair da conta sem conexão no Android

- Pedido do coordenador, a partir de um achado da E2E: conferir o que o requisito pede quando o perfil não abre sem conexão e, se for divergência, registrar e corrigir.
- **DIV-2165:** é divergência. Sair da conta não depende de conexão, e o web já mantém a ação. No Android ela entrou no estado de falha do perfil. O iPhone tem o mesmo defeito e segue aberto.
- **DIV-2166:** sem conexão, o avatar do Início abre o perfil guardado. A leitura sem família e a saída da família apagam o que estava guardado. O comportamento foi combinado com a thread do iPhone.
- **DIV-2210 (aberta):** abrir o app sem conexão para na tela de erro, e não no Início.
- **O que falta:** capturas, suítes e o registro de validação do RF-IDF-AUTH-008.
