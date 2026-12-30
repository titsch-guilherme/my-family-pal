---
id: FL-APP-TELA
status: aprovado
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/teclado-e-folhas]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-28
---

# fluxos

### FL-APP-TELA-01 — Preencher com o teclado aberto

- Ator principal: membro.
- Requisitos: RF-APP-TELA-001.
- Pré-condições: uma tela com campo e ação principal.
- Gatilho: o membro toca num campo.

**Caminho feliz**
1. O teclado abre, a barra de navegação some e o rodapé com a ação principal sobe com ele.
2. A tela rola até o campo em edição ficar inteiro acima do rodapé.
3. O membro digita e toca na ação principal, que acontece no primeiro toque.

**Caminhos alternativos**
- A1 — no passo 1, há um painel no rodapé (descanso do treino): ele vira uma linha e a contagem continua.
- A2 — no passo 3, o membro avança para o próximo campo: volta ao passo 2.
- A3 — no passo 1, o campo e a ação não cabem juntos acima do teclado: a ação vai para o fim do conteúdo e o membro rola até ela (`RN-APP-TELA-002`).

**Erros**
- E1 — no passo 3, o campo é inválido: a mensagem aparece junto do campo, também acima do teclado.

**Pós-condições**
- O que foi digitado fica na tela, com o teclado aberto ou fechado.

### FL-APP-TELA-02 — Fechar uma folha

- Ator principal: membro.
- Requisitos: RF-APP-TELA-002.
- Pré-condições: uma folha aberta, sem ação em andamento.
- Gatilho: o membro arrasta a folha para baixo.

**Caminho feliz**
1. A folha acompanha o dedo e o fundo clareia.
2. O membro solta depois do ponto de fechar.
3. A folha fecha e a tela de baixo fica como estava.

**Caminhos alternativos**
- A1 — no passo 2, solta antes do ponto de fechar: a folha volta ao lugar.
- A2 — no passo 1, o conteúdo está rolado: arrastar rola o conteúdo.
- A3 — no passo 3, há algo digitado e não salvo: o app pergunta antes de descartar.

**Erros**
- E1 — a ação da folha está sendo enviada: a folha não fecha até a resposta.

**Pós-condições**
- A folha está fechada, ou aberta com tudo o que tinha.
