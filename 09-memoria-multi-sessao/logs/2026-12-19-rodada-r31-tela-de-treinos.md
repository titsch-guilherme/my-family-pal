---
status: ativo
resumo: "Rodada r31 do 03 (tela de treinos)"
---
# 2026-12-19: Rodada r31 do 03 (tela de treinos, primeira rodada de feedbacks)

- Pedido: a thread de treino foi separada em duas; esta cuida da tela de treinos em si (lista, planos, edição) nas três plataformas. Faixa de decisões DEC-810 a 829.
- O que entrou na r31:
  - RF-SAU-TREINO-003 (novo treino com nome antes dos exercícios, entra no plano), -007 (registrar como feito), -010 ("Criar plano de treino" com "Por estrutura" e a explicação do modelo);
  - RFs novos RF-SAU-TREINO-017 (tirar do plano), -018 (planos de treino da família: arquivar, escolher, excluir), -019 (padrões de série do membro), RF-SAU-EXERCICIO-007 (vídeo da família) e RF-SAU-EXECUCAO-015 (treino em andamento à vista);
  - RF-SAU-EXERCICIO-001 C07 (filtros recolhidos) e -003 C04 (atalho na busca);
  - telas TreinosPlano, BibliotecaExercicios e Objetivos; Chip com a variante removível; componente novo SessionBar.
- A rodada saiu como r31 porque r27 a r30 já existem em outras branches (exr-04-catalogo, unidades e som); foi gerada com pastas reservadas temporárias.
- Aprovação: Guilherme aprovou em 2026-12-19 às 21:37 UTC ("R31 aprovado"). O decisoes.json foi montado pela thread a partir dessa mensagem, com os 28 itens aprovados, e propagado; o SessionBar foi para `3-aprovado`.
- Textos novos do catálogo entram nos PRs de código, a partir dos protótipos aprovados.
- Próximo: implementar por capacidade, em PRs de até ~1.500 linhas, no web, no Android e no iPhone; antes disso, o PR do iPhone com DIV-217, DIV-219 e TRE-01.
