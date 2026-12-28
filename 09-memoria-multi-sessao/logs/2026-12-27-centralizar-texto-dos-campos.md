---
status: ativo
data: 2026-12-27
resumo: "Texto dos campos do protótipo descido 1 px, para o centro, como no Android (DEC-2400); web corrigido junto e iPhone já certo (DEC-2401)"
pedido: 98-prompt/2026-12-27-centralizar-texto-dos-campos.md
atualizado: 2026-12-28
---
# 2026-12-27: Texto dos campos no centro, no protótipo

- **Causa:** o `Field` tem linha de 22,4 px (16 × 1,4). A sobra fracionada na caixa de 48 px faz o navegador arredondar a linha de base para cima. Não é a fonte nem a tela `CriarConta`.
- **Correção:** `mfp-components.css` (primeiro em `proto.css`; ver abaixo), linha de 23 px em `input`, `select` e campo de data (DEC-2400, DIV-2401). Uma linha ímpar foi a que centrou: 24 px ainda deixa o texto acima em parte das posições.
- **Medida em `CriarConta` (tablet, claro), contra o app:** "Ana Lima" e o e-mail passaram de 1,04 px acima para 0.
- **Alcance:** 1.198 capturas de 5 módulos se comparam com um desenho que mudou (01: 90; 02: 669; 03: 361; 05: 58; 06: 20). O desenho novo e o antigo diferem no máximo 0,22 ponto na nota de aderência, e a estimativa não leva nenhuma captura de 95% ou mais para baixo do mínimo.
- **Aprovações:** `revisao_requisitos.py reabrir` igual antes e depois nos dez módulos; `pacote` sem input mudado em 00, 01, 02, 03 e 07.
- **A DEC-2242 (PR 940) continua:** na nuvem, a nota daquela captura fica igual (93,84% antes, 93,81% depois). O que resta são bordas e textos fora do campo com meio pixel de diferença.
- **Web (2026-12-28, DEC-2401):** a regra saiu de `proto.css` e foi para `mfp-components.css`, que os protótipos, o `web-app`, o backoffice e a landing dividem. Em "Criar conta" no `web-app`, em quatro larguras, o texto ia até 1,19 px acima do centro; agora fica a no máximo 0,47 px para qualquer lado. Em 37 capturas refeitas (01, 02 e 03), a nota mudou no máximo 0,03 ponto e nenhuma ficou abaixo de 95%.
- **iPhone:** medido em 164 capturas do módulo 02: o texto fica no centro, com 0 a 0,5 pt para baixo. Não muda.
- **Em aberto:** ícone de olho da senha no protótipo (DIV-2402).
