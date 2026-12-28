---
status: ativo
resumo: "Sete jornadas da alimentação que só o Android tinha passam a rodar no iPhone (02/08, 20, 21, 23, 26, 27 e 29), e o deslize do Diário e da semana não abre mais a refeição (DIV-2520)"
---
# 2026-12-28: Jornadas da alimentação no iPhone

- Passivo de E2E do módulo 02: 42 cenários do iPhone saem de "a cobrir" na matriz `cobertura-e2e.json`.
- **App:** `mfpSwipePages` (design system) deixa de abrir a refeição debaixo do dedo. O arrasto é um `UIPanGestureRecognizer` que só começa na horizontal (DIV-2520).
- **Roteiros:** o que muda entre as plataformas ficou em subfluxos: `escolher-opcao`, `escolher-nascimento-ios`, `escolher-unidades` e `marcar-item-da-lista`. No iPhone, nome e quantidade de um item da lista são um botão só, e o campo de lista tem o valor à parte do rótulo.
- **Armadilha:** no Android, o rótulo acima do campo tem o mesmo texto do começo do nome do campo ("Data de nascimento" e "Data de nascimento, ..."). Uma regex que serve às duas plataformas toca no rótulo; o toque fica num bloco por plataforma.
- **Falta no iPhone:** 18, 19, 24, 25, 28, 30 e 31, de outra thread.
