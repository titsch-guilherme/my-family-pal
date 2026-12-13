---
id: ADR-0050
status: aprovado
deriva_de: [01-requisitos-funcionais/02-alimentacao (RF-ALI-CARDAPIO-002, -006, -007, -009, -012; RN-ALI-CARDAPIO-004 a -008; RF-ALI-RESTRICAO-004; RN-ALI-RESTRICAO-004), ADR-0017, ADR-0024, ADR-0006]
afeta: [servico-alimentacao, api-agente, codigo/contratos/nutrition]
atualizado: 2026-12-12
aprovado_em: 2026-12-12   # revisão holística (02-alimentacao)
---

# ADR-0050 — Geração do cardápio por otimização determinística no serviço; o assistente só pede e explica

## Contexto

- O cardápio é único para a família e equilibra as metas de cada membro escolhendo receitas da família e porções de 0,5 a 3 em passos de 0,25 (`RN-ALI-CARDAPIO-004`), com repetição limitada (`-006`), preferências pontuais (`-008`) e, agora, as restrições de quem come a refeição (`RN-ALI-RESTRICAO-004`).
- Um modelo de linguagem não garante somas nem restrições, e inventaria receitas (proibido em `RN-ALI-CARDAPIO-007`).
- A geração roda no `servico-alimentacao` (Lambda, ADR-0006) e precisa responder em segundos para uma família típica (até 8 membros, até 300 receitas, 35 refeições).

## Decisão

1. **Algoritmo no serviço:** heurística gulosa por refeição (receitas elegíveis para a refeição e compatíveis com as restrições de quem come) seguida de busca local que troca receitas e ajusta porções para minimizar o desvio ponderado das metas diárias de cada membro (kcal e macros), com penalidade para repetição. Determinística para a mesma entrada e semente (a semente vai no cardápio, para reproduzir).
2. **Porções:** resolvidas por membro e refeição no mesmo passo, em múltiplos de 0,25 entre 0,5 e 3; membro sem meta fica com 1 porção e fora da função de custo.
3. **Restrições:** receita com alérgeno de quem come a refeição ou incompatível com a dieta dessa pessoa não é elegível; se nenhuma sobra para uma refeição, a refeição fica vazia com aviso (nunca inventa).
4. **Cobertura e avisos:** calculados no fim com a faixa de 90% a 110% (`RN-ALI-CARDAPIO-005`); os avisos vão no resultado do command.
5. **Tempo:** orçamento de 5 s por geração; passou disso, devolve a melhor solução encontrada. Execução síncrona no command (`CMD-GenerateWeeklyMenu` devolve o `menuId` e a cobertura).
6. **Assistente:** chama a ferramenta `generate_weekly_menu` com as opções e explica o resultado; não escolhe receitas nem porções.

## Alternativas consideradas

- **Programação inteira (solver MILP):** ótimo garantido, mas pesa no Lambda e é mais difícil de explicar e manter.
- **Geração pelo LLM:** flexível na conversa, mas sem garantia de somas e restrições.

## Consequências

- **Positivas:** resultado reproduzível, testável com casos fixos, sem custo de LLM por geração.
- **Negativas:** pode não achar o ótimo; os pesos da função de custo precisam de ajuste com dados reais.

## Perguntas em aberto

Nenhuma.
