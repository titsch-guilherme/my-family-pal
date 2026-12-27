---
status: ativo
resumo: Sem conexão, o perfil do Android abre com o que está guardado e sempre oferece "Sair da conta" (DIV-2165, DIV-2166), e o app abre no Início (DIV-2210)
---
# 2026-12-26: Sair da conta sem conexão no Android

- Pedido do coordenador, a partir de um achado da E2E: conferir o que o requisito pede quando o perfil não abre sem conexão e, se for divergência, registrar e corrigir.
- **DIV-2165:** é divergência. Sair da conta não depende de conexão, e o web já mantém a ação. No Android ela entrou no estado de falha do perfil. O iPhone tem o mesmo defeito e segue aberto.
- **DIV-2166:** sem conexão, o avatar do Início abre o perfil guardado. A leitura sem família e a saída da família apagam o que estava guardado. O comportamento foi combinado com a thread do iPhone.
- **DIV-2210:** com a família guardada, o app abre no Início mesmo sem conexão, com a mesma regra do iPhone.
- **DIV-2212:** a saída da conta também apaga o rascunho de "Nova receita" e o que as telas da alimentação guardam em memória (achado 3 da revisão do PR 803). O iPhone tem o mesmo defeito e segue aberto.
- **Prova no aparelho (2026-12-27):** as jornadas 01/01, 01/07, 00/01 e a nova `01/08-sair-sem-conexao` passaram no emulador contra dev, no commit `74e5f51939`. A 01/08 substitui a "98" da DIV-2090, que nunca entrou no repositório.
- **DEC-2211 cumprida (2026-12-27):** o som (PR 836) e os padrões de treino (PR 540) entraram, as 12 capturas de Preferências ficaram entre 97,0% e 98,5%, e a exceção saiu do `config.json` do módulo 01.
