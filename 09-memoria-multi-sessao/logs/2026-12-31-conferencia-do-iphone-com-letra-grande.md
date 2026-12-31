---
status: ativo
data: 2026-12-31
resumo: "iPhone com letra grande: o que falta conferir no simulador e num aparelho de verdade, e o item da DIV-2393 para a rodada do 07"
pedido: 98-prompt/2026-12-31-conferencia-do-iphone-com-letra-grande.md
atualizado: 2026-12-31
---
# 2026-12-31: conferência do iPhone com letra grande

Continua `2026-12-31-letra-grande-no-inicio-do-iphone.md` (PR 1080).

## No simulador

Conferido no iPhone 18 Pro Max simulado, com o app Mock:

- Início em pé e deitado, em 200%: abas do guia e "Semana de treinos" inteiras; o que falta está na `DIV-2393`.
- Letra máxima (AX5): Início em pé e deitado e Família em pé e deitada (só o topo da lista).
- Árvore de acessibilidade em 200%: cada texto aparece uma vez, na ordem título, "Dispensar", abas e passos; em Família, cada membro é lido de uma vez. As palavras escondidas que medem o item de lista não aparecem.
- Diário do módulo 02 cortado em 200%: `DIV-2394`.

- Seu perfil, Preferências e "Personalizar navegação" deitado, em 200%: textos inteiros e "Salvar" à vista.
- Abas do guia em 200%: um teste de interface temporário encontrou os três botões e a aba escolhida inteira na tela. A ferramenta de inspeção não lista botões dentro de uma área de rolagem.
- Iniciais dentro do círculo na letra máxima, no topo e em "Treino de hoje".

Falta conferir:

- iPad mini e iPad de 13 polegadas em 200%: conferidos depois, com o arranjo novo (abaixo).
- O número do selo cobria parte do ícone de Família na barra em 200%. Agora ele não cresce, como o rótulo, e o visualizador de conteúdo grande mostra também o aviso ("Família, 1 convite falhou"). Compilado e visto no app.

## Arranjo da DEC-2388

Em 2026-12-31 o responsável aceitou a `INI-P-27`. Suíte Core no simulador: 70 testes, nenhuma falha. No iPhone 18 Pro Max, dia em andamento: em 200% em pé e deitado, e na letra máxima em pé, os círculos viram cartão com o anel ao lado, as refeições mostram o nome inteiro e nenhum widget corta texto. Na letra comum, o topo do painel está como antes.

No iPad, com o mesmo dia: em 200%, o iPad mini em pé e o iPad Pro de 13 polegadas em pé e deitado; na letra máxima, parte do painel no iPad mini em pé. Cada widget ocupa a linha inteira, nada corta texto e o selo não cobre o ícone na navegação lateral.

Os outros estados, no iPhone 18 Pro Max em pé, com um build temporário do Mock que recebia o estado do painel (a linha não entrou no código):

- Em 200%: vazio, dia completo, erro da Saúde e carregando. Nenhum texto cortado. Com erro o circular não tem cabeçalho, e o anel fica ao lado da mensagem e de "Tentar de novo". Carregando, cada bloco ocupa a linha inteira.
- Na letra máxima: os mesmos estados, passando pelo painel sem parar em cada widget. Os botões quebram em duas linhas dentro da própria forma.
- Defeito achado na letra máxima, no dia completo: o selo de feito cobria a última letra de "Treino de hoje". Com letra de acessibilidade, o título do widget feito agora para antes do selo. Teste: `theTitleOfADoneWidgetStopsBeforeTheTick`.

Depois da correção, já com a ponta do PR 1097 na branch: suíte Core no simulador com 72 testes, nenhuma falha. No app, na letra máxima, "Treino de hoje" quebra em duas linhas e o selo fica livre, no iPhone 18 Pro Max e no iPhone 18 Pro. No iPhone 18 Pro, mais estreito, os quatro estados foram vistos na letra máxima, passando pelo painel, sem texto cortado; em 200% ele não foi visto.

Fechamento, sobre a ponta do PR 1097: no Mac, Core 207, Família 267, Objetivos 209, Início 153 e Conta 56 testes; capturas do 07, 23 testes; nenhuma falha. As 92 capturas do iPhone continuam iguais ou acima de 95% do desenho, com diferença de até 0,16 ponto para a rodada anterior; o portão não pede refazê-las, então os arquivos da rodada não foram gravados. Os apps Dev e Mock compilam. As capturas mostram o visto cortado nos widgets circulares, anterior a este trabalho: `DIV-2395`.

Ajuste da revisão do PR 1098: no cartão com anel, os textos são postos só pela largura, para um arredondamento não cortar a última linha. Depois dele, rodaram de novo a suíte Core no simulador (72), as capturas do 07 (23, com as 92 imagens aprovadas) e os builds do Dev e do Mock; nenhuma falha. As suítes do Mac também rodaram de novo: Core 207, Família 267, Objetivos 209, Início 153 e Conta 56.

Jornada 01/01 no iPhone 18 Pro Max simulado, contra dev, em `3e24f101a7`: 3 casos, nenhuma falha (2026-12-31, 15:29 UTC). É a única que o `jornadas_do_pr.py` pede.

## Só num iPhone de verdade

- VoiceOver ligado: ordem da leitura e foco depois de dispensar um aviso; mover uma seção em "Personalizar navegação"; percorrer as abas do guia.
- Gesto de escape do VoiceOver ao excluir um objetivo (`DIV-2615`, da thread do treino).
- Arrastar em "Personalizar navegação" com o dedo, em 200%: no simulador, um arrasto rápido não moveu a linha, e um lento moveu.
- Manter pressionado um item da barra inferior com letra grande: o sistema mostra o rótulo ampliado.

## DIV-2393

- O desenho aprovado já resolve as abas do guia (README do SegmentedControl) e o título do widget quadrado (README do Widget): conserto escrito em `MfpSegmentedControl` e `MfpWidgetHead`, com testes (suíte do simulador: 66 passaram, 0 falharam).
- Para o Guilherme decidir na rodada do 07: refeições de "Cardápio de hoje", a arte do canto e os círculos.
- A decisão é uma pergunta só, `INI-P-27` (`PQ-2380`), que junta os três casos do iPhone e os anéis do Android (`DIV-2635`). O componente Widget continua aprovado e só muda se a sugestão for aceita.
