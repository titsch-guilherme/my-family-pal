---
status: ativo
atualizado: 2026-12-20
---

# Thread "Ajustar a tela de treinos" (módulo 03, etapa C): estado no congelamento de 2026-12-20

A própria thread não escreveu este arquivo antes do congelamento. Escrevi este registro na thread do relatório da rodada de feedbacks, a partir do GitHub, da `main` e da memória do projeto. Ao retomar, confira com `git log` antes de confiar nos detalhes.

O índice de todos os itens está em `00-indice-rodada-de-feedbacks.md`, nesta pasta.

## Escopo

Esta é a tela de treinos em si (lista, planos e edição) nas três plataformas. A execução do treino fica com a thread "Terminar a execução de treino" (`terminar-a-execucao-de-treino.md`).

Itens do feedback: TRE-01 a TRE-14, EXR-01 e EXR-02.

Faixa de decisões: DEC-810 a DEC-829, com 810 a 812 usadas. A próxima é a DEC-813.

## O que foi feito (tudo na main)

- **r31 do 03** (PR 381): requisitos e protótipos da tela de treinos, aprovados em 2026-12-19 às 21:37 UTC. Os títulos dos casos de teste foram ajustados na revisão (DEC-930, rodada r32).
  - RFs alterados: RF-SAU-TREINO-003, -007 e -010, RF-SAU-EXERCICIO-001 (C07) e -003 (C04).
  - RFs novos: RF-SAU-TREINO-017 (tirar do plano), -018 (planos da família), -019 (padrões de série), RF-SAU-EXERCICIO-007 (vídeo do exercício da família) e RF-SAU-EXECUCAO-015 (cartão Continuar, componente SessionBar).
  - Chip ganhou a variante removível.
  - A DEC-810 vale a r31 para o pacote de implementação do 03.
- **PR 383, iPhone, mergeado em 2026-12-20 às 13:11 UTC:**
  - série padrão 3 × 12 (DIV-217);
  - exercícios recém-adicionados que sumiam com a leitura atrasada (DIV-219);
  - arrastar para reordenar (TRE-01).
- **PR 386, serviço dos planos de treino, mergeado em 2026-12-20 às 04:57 UTC:**
  - `CMD-RemoveWorkoutFromPlan`, `CMD-ArchiveWorkoutPlan`, `CMD-ChooseWorkoutPlan` e `CMD-DeleteWorkoutPlan`;
  - `QRY-ListWorkoutPlans`;
  - eventos `WorkoutPlanArchived` e `WorkoutPlanDeleted`.
- **DEC-811 (delegação):** aceita três diferenças do protótipo r31 na tela de planos:
  - a troca de modelo fica no menu;
  - os treinos livres incluem os de planos guardados;
  - o aviso de "sem plano" fica no lugar padrão.

  A REV-011 em `decisoes-adiadas.md` devolve a troca de modelo ao protótipo na próxima rodada do 03.
- **DEC-812:** o C07 do RF-SAU-EXERCICIO-001 (filtros recolhidos) fica adiado no web e no iPhone até o PR da biblioteca da r31. O Guilherme deu o ok em 2026-12-20 às 12:11 UTC.

Branches `claude/modulo-03-tela-de-treinos-r31`, `claude/r31-servico-planos` e `claude/project-thread-qu6xmg`: nenhuma tem commit fora da main.

## Em andamento

Nada. Não há PR aberto nem branch com trabalho fora da main.

## Próximos passos, por capacidade, em PRs de até ~1.500 linhas (DEC-732), sempre web, Android e iPhone, com E2E (DEC-673)

1. **Telas de planos de treino** (TRE-05, TRE-10, TRE-11; RF-SAU-TREINO-017 e -018): o serviço já está na main.
   - Antes, resolver a REV-011.
   - Depois, a jornada E2E web do RF-017 e do RF-018.
2. **Novo treino** (TRE-06, TRE-07; RF-SAU-TREINO-003): com nome antes dos exercícios, entra no plano.
3. **Registrar treino feito** (TRE-02; RF-SAU-TREINO-007).
4. **Criar plano de treino** (TRE-08, TRE-09; RF-SAU-TREINO-010): "Por estrutura" como padrão, com o texto que explica a opção.
5. **Texto "Plano de treino"** (TRE-12): troca no catálogo de textos, junto com o primeiro PR de telas.
6. **Padrões de série do membro** (TRE-13; RF-SAU-TREINO-019).
7. **Biblioteca de exercícios** (EXR-01, EXR-02, TRE-14): filtros recolhidos com chips, atalho para criar exercício da família e vídeo. Ao entrar, tirar o adiamento da DEC-812.
8. **Cartão Continuar** (TRE-04; SessionBar, RF-SAU-EXECUCAO-015): só nas telas principais, nunca na execução nem em Treinos.
9. **Indicador de superset no detalhe** (TRE-03): ficou fora da r31.
   - Validar nas três plataformas.
   - Se não aparecer, abrir DIV.

## Itens

| Item | Situação | Próximo passo |
|---|---|---|
| TRE-01 | main (PRs 264, 287, 282, 383) | Nenhum |
| TRE-02 | requisitos na main (r31) | passo 3 |
| TRE-03 | não começou | passo 9 |
| TRE-04 | requisitos na main (r31) | passo 8 |
| TRE-05 | serviço na main (PR 386) | passo 1 |
| TRE-06 | requisitos na main (r31) | passo 2 |
| TRE-07 | requisitos na main (r31) | passo 2 |
| TRE-08 | requisitos na main (r31) | passo 4 |
| TRE-09 | requisitos na main (r31) | passo 4 |
| TRE-10 | serviço na main (PR 386) | passo 1 |
| TRE-11 | serviço na main (PR 386) | passo 1 |
| TRE-12 | requisitos na main (r31) | passo 5 |
| TRE-13 | requisitos na main (r31) | passo 6 |
| TRE-14 | requisitos na main (r31) | passo 7 |
| EXR-01 | requisitos na main (r31), DEC-812 | passo 7 |
| EXR-02 | requisitos na main (r31) | passo 7 |
