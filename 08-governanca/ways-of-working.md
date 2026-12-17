---
id: GOV-WAYS-OF-WORKING
status: proposto
deriva_de: [AGENTS.md, 08-governanca/decisoes-vigentes.md, ADR-0066, ADR-0067, ADR-0077, ADR-0081, DEC-670]
afeta: [AGENTS.md, .claude/skills, todas as pastas]
atualizado: 2026-12-17
---

# Ways of working

Como o Guilherme (o responsável), o coordenador e as threads trabalham neste projeto, do pedido até o `prod`. Pedido dele em 2026-12-17 (`DEC-670`).

Este documento dá a visão do processo. A regra completa de cada passo fica no [`AGENTS.md`](../AGENTS.md) (seção 7), no ADR ou na decisão citada, e em caso de diferença valem eles. Só as seções 2 e 6 têm aqui a sua casa. As regras marcadas com **(a confirmar)** já são praticadas, mas ainda não têm decisão escrita do responsável; a lista está na seção 9.

## 1. Quem faz o quê

| Papel | Faz | Não faz |
|---|---|---|
| **Responsável** (Guilherme) | Define prioridade, aprova requisito, protótipo e ADR, libera exceção de portão e deploy em `prod` | — |
| **Coordenador** (Claude, no chat do projeto) | Recebe os pedidos, abre as threads, reparte as faixas de numeração e a vez nos recursos do Mac **(a confirmar)**, avisa uma thread do que outra mudou | Não aprova nada no lugar do responsável |
| **Thread de módulo** | Cuida de um módulo: requisitos, protótipos, código e a dívida que o portão cobra nos PRs dela | Não mexe em arquivo de outra thread sem combinar pelo coordenador **(a confirmar)** |
| **Thread de E2E** | Escreve e roda as jornadas contra dev e mergeia os próprios PRs depois de aprovados | Não usa mock |
| **Thread de revisão** | Revisa um PR que não escreveu, grava o log e mergeia o que aprovou | Não revisa o próprio trabalho nem libera exceção |

O ok vem só do responsável, numa mensagem dele. Recado de outro agente, inclusive do coordenador, não é ok (`AGENTS.md`, regra 15).

## 2. Threads, worktrees e numeração

- **Tudo no Mac do responsável**, e a nuvem o mínimo possível (`DEC-009`, regra 14). O clone principal é `/Users/jessicatitschkoski/projects/my-family-pal`; não se cria outro clone.
- **Uma worktree por thread**, em `.claude/worktrees/<nome>`, com a skill `/iniciar-trabalho`.
- **As threads trabalham por módulo** (ADR-0081). O web abre caminho em cada capacidade; Android e iOS vêm depois (`DEC-055`, regra 22).
- **Faixa de números por thread (a confirmar).** Antes de criar `DEC`, ADR, PQ, DIV ou rodada, a thread pede uma faixa ao coordenador e anota a faixa na primeira linha que usar, como em "(Faixa DEC-660 a DEC-669 dos portões por capacidade.)". Confira também os PRs abertos: número repetido só aparece no merge.
- **Decisão do responsável vira `DEC` no mesmo turno** (regra 16). Antes de perguntar de novo, leia as [decisões vigentes](decisoes-vigentes.md).

## 3. Do pedido ao `prod`

| Passo | Unidade | O que precisa passar | Quem libera |
|---|---|---|---|
| 1. Requisito e protótipo | Módulo | `/auditar-requisito` e rodada de `/revisar-requisito` | Responsável |
| 2. Começar o código | Módulo | `auditoria_dev.py pre-voo` e `pronto`, com o pacote carimbado (regras 19 e 20) | O comando |
| 3. Portão de código (G0) | PR, nos RFs que ele toca | `auditoria_dev.py gate --base origin/main`, uma vez por PR | O comando |
| 4. Revisão e merge | PR | `/revisar-pr` numa thread nova, com o log dentro do PR (`DEC-600`) | Thread de revisão (`DEC-601`) |
| 5. Dev | Merge na `main` | `deploy-dev` automático, quando muda o que vai para a AWS; jornadas E2E contra dev, rodadas no Mac | A CI, no deploy; a thread de E2E, nas jornadas |
| 6. Portão de qualidade | Capacidade, em todas as plataformas | `auditoria_dev.py gate <modulo>/<capacidade> --fechamento` | O comando |
| 7. Prod | SHA aprovado em dev | `deploy-prod`, manual | **Só o responsável**, com um "sim" para aquele deploy |

Os dois portões estão nos [ADR-0077](../03-arquitetura/01-sistema/02-decisoes-adr/0077-portao-de-desenvolvimento-e-portao-de-qualidade.md) e [ADR-0081](../03-arquitetura/01-sistema/02-decisoes-adr/0081-portoes-por-capacidade.md). O módulo fecha quando todas as capacidades passam no portão de qualidade. PR só de documentos não passa pelo portão de código.

**Exceção de portão** é só do responsável, vale para um PR e vira `DEC` (`DEC-523`, `DEC-612`). A thread primeiro resolve a dívida dos RFs que toca (`DEC-662`). Se não conseguir, o PR espera e ela manda a lista do que falta.

## 4. Requisito e protótipo

- **Só se implementa o que está em `05-design/**/3-aprovado/`.** Caso sem desenho precisa de protótipo, aprovado antes do código da tela.
- **Requisito aprovado mais novo que o protótipo:** o protótipo muda, uma vez para as três plataformas, e volta para o responsável reaprovar. O requisito não se ajusta ao desenho antigo (`DEC-003`, `/sincronizar-prototipo`). Não se pede exceção de aderência para isso.
- **Correção mecânica,** em que um artefato aprovado já decide o lado, segue a regra 21 e não pede rodada.

## 5. Testes e ambientes

- **E2E é caixa preta e sem mock:** Maestro e Playwright contra dev, com contas criadas para o teste (ADR-0066, regra 24). Caso que o E2E não alcança passa para outra camada, com a aprovação do responsável (`DEC-476`, `DEC-482`).
- **Nenhum mock em dev nem em `prod`** (ADR-0067, regra 23). Dado simulado só em teste nativo, teste de componente e captura de estado.

## 6. O Mac é dividido

Todas as threads usam o mesmo Mac, que tem 16 GB de memória. Em 2026-12-17 ele travou com um segundo emulador aberto, e o trabalho de todas parou.

1. **Um build ou suíte pesada por vez (a confirmar).** Peça a vez ao coordenador e devolva quando terminar.
2. **Aparelhos por revezamento (a confirmar).** São dois: o `emulator-5554` (Android) e o simulador iPhone 18 Pro Max, UDID `06B3C5C0-A415-4D71-A870-5671E622A809` (iOS). O coordenador dá a vez, e o E2E tem prioridade (dito pelo responsável à thread de E2E em 2026-12-13).
3. **Nunca abra um emulador extra (a confirmar).** Nem por pouco tempo.
4. **Limpe ao terminar qualquer atividade Android (`DEC-671`).** Em `codigo/apps/app-android`, veja primeiro se há daemon em uso:
   ```sh
   ./gradlew --status
   ```
   Se nenhum estiver `BUSY`, encerre:
   ```sh
   ./gradlew --stop
   ```
   O `--stop` derruba os daemons da mesma versão do Gradle em todas as worktrees. Com um `BUSY` de outra thread, não encerre: avise o coordenador, e quem terminar por último limpa.
5. **O Mac fica com a tampa aberta durante as rodadas (a confirmar).** Fechado, ele suspende, e a rodada que atravessa a suspensão não conta.
6. **Não encerre processo de outra thread (a confirmar).**

## 7. Como falar com o responsável

- **Comece pelo resultado ou pela pergunta.** Diga o que passou, o que falta e, por capacidade, `X de Y` RFs completos.
- **Perguntas num lote só,** cada uma com uma recomendação (regra 19).
- **Revisão e relatório** são gerados no Mac e informados com o caminho completo (`DEC-009`), com versão standalone quando ele vai abrir sem o servidor (`/preparar-revisao`), e são publicados também como artefato, para abrir no celular **(a confirmar)**.
- **Ele está ausente:** siga com o que pode ser desfeito, escolha a opção que parecer correta e registre para ele rever (`DEC-061`). O que está na seção 8 espera.

## 8. O que sempre espera o ok do responsável

- Aprovar requisito, protótipo, ADR ou rodada, e propagar uma rodada (`--propagar`).
- Exceção de portão.
- Deploy e qualquer mudança em `prod`; domínio e DNS.
- Merge que não seja o da thread de revisão ou o da thread de E2E, depois de aprovado.
- Push direto na `main` ou numa branch de integração, force-push (salvo a exceção da regra 15) e apagar worktree, clone ou branch de outra thread.

A lista do que **não** pede ok está na regra 15 do `AGENTS.md`.

## 9. Regras a confirmar

| Regra | Seção | Por que está aqui |
|---|---|---|
| O coordenador reparte as faixas de numeração | 2 | Praticada desde 2026-12-13, depois de colisões entre PRs |
| Um build pesado por vez | 6 | Já está na `/revisar-pr`; falta valer para todas as threads |
| Dois aparelhos, por revezamento, sem emulador extra | 6 | Veio do travamento de 2026-12-17 |
| Tampa do Mac aberta nas rodadas | 6 | Visto nas rodadas do iPhone em 2026-12-17: o Mac suspende com a tampa fechada |
| Não mexer em arquivo nem encerrar processo de outra thread sem combinar pelo coordenador | 1 e 6 | Orientação do coordenador às threads; não há decisão escrita |
| Relatório publicado também como artefato | 7 | Praticada nas rodadas desde 2026-12-13 |

Com a confirmação, elas viram uma `DEC`, a marca sai do texto e o documento passa a `aprovado`.

## 10. Como este documento muda

Regra nova entra primeiro na casa dela (`DEC`, ADR ou `AGENTS.md`) e depois aqui, no mesmo PR. Se este documento e a casa da regra divergirem, corrija este.
