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
- **Resultado em 2026-12-31 (código do app de `5986e71be3`, testes de `068f07916b`):**
  - Mock, Dev e Prod compilam para simulador; os testes dos pacotes tocados passam.
  - `KeyboardAndSheetUITests` inteira no iPhone 18 Pro: 22 de 22. No 18 Pro Max, os oito casos novos do C07 passaram, em rodadas separadas.
  - As 140 capturas de teste do módulo 02 passam. Sem teclado, o rodapé fica como antes, conferido em duas imagens. O portão não pede capturas novas.
  - Três defeitos eram dos testes, não do app: o diálogo do objetivo atingido, a conferência do nome do campo rente ao topo e o arrasto que começava na barra "Próximo".
- **Sem causa achada:** no 18 Pro Max, o app Mock abriu uma vez na tela de entrada; não se repetiu na única rodada seguinte que terminou. Na suíte do 18 Pro, quatro casos levaram de 90 a 212 segundos, com a espera de 60 segundos do XCUITest; o Mac compilava Dev e Prod ao mesmo tempo.
- **Falta, depois de trazer o PR 1013 e a branch do gesto:** repetir os testes de pacote e as capturas do 00, as jornadas 00/01 e 01/01 no iPhone, `DIV-2593`, o registro do RF-APP-TELA-001 e o portão.
