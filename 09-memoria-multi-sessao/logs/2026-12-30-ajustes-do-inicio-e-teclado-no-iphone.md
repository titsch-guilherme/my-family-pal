---
status: ativo
data: 2026-12-30
resumo: "iPhone: campo visível com o celular deitado, leitura recusada repetida, conta que espera a gravação, perfil mantido na falha passageira e jornada 07/02"
pedido: 98-prompt/2026-12-30-ajustes-do-inicio-e-teclado-no-iphone.md
atualizado: 2026-12-30
---
# 2026-12-30: ajustes do Início e teclado no iPhone

- **Teclado (`DIV-1981`, `RN-APP-TELA-002`):** com pouca altura acima do teclado, a ação vai para o fim da rolagem (`MfpActionPlace`). A tela ao lado do trilho lateral fica alinhada ao topo: deitado, no iPhone 18 Pro, o trilho a empurrava para baixo.
- **Leitura recusada (`DIV-2492`, `DEC-2545`):** a consulta que o gateway recusa com 429 volta até duas vezes. O 429 de um serviço (com `code`) não se repete.
- **Conta (`DIV-2346`):** Treinos, Objetivos, a abertura e o perfil esperam a versão gravada, por `client.myContext()`.
- **Perfil do membro (`DIV-2490`):** a falha passageira mantém o perfil ou oferece nova tentativa; o perfil recusado sai da tela e do aparelho.
- **Jornada 07/02:** roda também no iPhone.
  - 1ª tentativa contra dev, em `f8ff18c8c2` (iPhone 18 Pro Max, 2026-12-30, 22:46 UTC): **falhou** na sobremesa do Rui. A tela "Adicionar alimento" não abriu, e o Diário ficou parado. Causa provável, deduzida dos horários e das posições, sem imagem do instante: o toque em "Adicionar" caiu no aviso do jantar, que fica 10 s na tela. O app segue o `Snackbar` aprovado; o roteiro agora espera o aviso sair.
  - 2ª tentativa contra dev, com o roteiro de `275df18beb` e o app de `f8ff18c8c2` (iPhone 18 Pro Max, 2026-12-31, 00:09 UTC): **passou**.
- **Sem causa provada:** em parte das rodadas do teste do teclado, o XCUITest espera 60 s pelo fim das animações. As contagens estão no PR.
- **Jornadas do iPhone contra dev:** 00/01, 01/01, 01/02 e 01/03 passaram em `f8ff18c8c2`. O código do app não mudou depois. O resultado final do portão está no PR.
- **Fica para outro PR:** a mesma regra do teclado nos formulários que montam o próprio rodapé (`DIV-2593`).
