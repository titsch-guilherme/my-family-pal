---
status: ativo
data: 2026-12-30
resumo: "iPhone: com o celular deitado, a ação principal de todos os formulários rola junto com o conteúdo"
pedido: 98-prompt/2026-12-30-acao-rola-nos-formularios-do-iphone.md
atualizado: 2026-12-30
---
# 2026-12-30: ação que rola nos formulários do iPhone

- **Regra num lugar só (`DIV-2593`, `RN-APP-TELA-002`):** `MfpAction`, no Core, mostra a ação no rodapé ou no fim da rolagem, conforme a altura que sobra acima do teclado. `MfpScreen` passou a usá-la.
- **Telas:** as molduras de Objetivos, Alimentos, Receitas e Cardápio; em Treinos, biblioteca, exercício próprio, editar treino, resumo e resumo salvo.
- **Rolagem até o campo:** editar treino, resumo e resumo salvo não tinham `mfpScrollsWithKeyboard()`; ganharam.
- **Fora:** o painel do plano (`TrainingView`), que não tem campo de texto.
- **Testes:** oito casos novos do C07 em `KeyboardAndSheetUITests`. O resumo salvo não tem teste de interface: a camada simulada não oferece o campo.
- **Falta:** compilar, rodar os testes, conferir as capturas e atualizar `DIV-2593` e o registro do RF-APP-TELA-001.
