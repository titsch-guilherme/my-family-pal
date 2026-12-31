---
status: ativo
resumo: "Seis jornadas da alimentação que só o Android tinha passam a rodar no iPhone (02/08, 20, 21, 23, 26 e 29), e o deslize do Diário e da semana não abre mais a refeição (DIV-2520)"
---
# 2026-12-28: Jornadas da alimentação no iPhone

- Passivo de E2E do módulo 02: 42 cenários do iPhone saem de "a cobrir" na matriz `cobertura-e2e.json`.
- **App:** `mfpSwipePages` (design system) deixa de abrir a refeição debaixo do dedo. O arrasto é um `UIPanGestureRecognizer` que só começa na horizontal (DIV-2520).
- **Roteiros:** o que muda entre as plataformas ficou em subfluxos: `escolher-opcao`, `escolher-nascimento-ios`, `escolher-unidades` e `marcar-item-da-lista`. No iPhone, nome e quantidade de um item da lista são um botão só, e o campo de lista tem o valor à parte do rótulo.
- **Armadilha:** no Android, o rótulo acima do campo tem o mesmo texto do começo do nome do campo ("Data de nascimento" e "Data de nascimento, ..."). Uma regex que serve às duas plataformas toca no rótulo; o toque fica num bloco por plataforma.
- **Falta no iPhone:** 18, 19, 24, 25, 28, 30 e 31, de outra thread.
- **Na vez de entrar:** `jornadas_do_pr.py` e `gate` com `--rfs RF-ALI-DIARIO-002,RF-ALI-CARDAPIO-008`, porque o diff não cita os RFs do gesto. São `core`, `core-simulador`, dez jornadas no iPhone (01/01 e 02/03, 06, 08, 13, 20, 21, 23, 26 e 29) e três no Android (02/08, 20 e 29). Falta também conferir o deslize sobre um cartão de refeição do Cardápio.

## 2026-12-30: provas no SHA de entrada

- **Dez jornadas no iPhone, nos dois Macs:** 01/01 e 02/06 na MMB; 02/03, 08, 13, 20, 21, 23, 26 e 29 no MacBook Air. O app é o de `df04fa781`; `codigo/apps/app-ios` não mudou depois.
- **02/26:** falhou duas vezes no iPhone 18 Pro porque "Feijão caseiro" parava atrás da barra do app e o toque caía em "Início". O roteiro centraliza o item antes do toque (`312fc57eb`). Por isso a 02/26 roda também no Android.
- **`registrar-peso`:** salva com um toque, e só toca de novo se a folha continuar aberta.
- **Armadilha da máquina:** jornadas junto com suítes, comparação de imagens ou início de simulador levaram a carga acima de 100. O app abriu em branco (01/01 e 02/20) e o simulador deixou de responder (02/06 e 02/03). Repetidas com a carga abaixo de 30, passaram.
- **DEC-2135:** exceção renovada para uma captura do Diário, até o PR da lista de compras.
- **PR 1058 no lugar do 1013:** mesmos commits, mais a `main` e as provas de entrada, na branch da thread "Levar os RFs novos da alimentação ao iPhone". Escolha do coordenador na ausência do Guilherme, a revisar por ele. O 1013 fica aberto até ele ou a thread que o abriu decidir.
