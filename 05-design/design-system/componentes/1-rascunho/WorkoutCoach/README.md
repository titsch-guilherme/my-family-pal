---
id: DS-COMP-WORKOUTCOACH
status: rascunho
deriva_de: [05-design/design-system/README, 05-design/conversa-com-assistente/README, 01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino, 03-arquitetura/01-sistema/02-decisoes-adr/0065-modo-treino-do-assistente-sobre-a-sessao-do-aparelho, 02-requisitos-nao-funcionais/02-por-componente/api-agente (RNF-AGENTE-USAB-001)]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-13
---

# WorkoutCoach

Painel do **treino em andamento** dentro do assistente. Fica fixo acima do campo de mensagem enquanto o modo treino está aberto e responde a uma pergunta só: **o que eu faço agora?** Foi pedido pelo responsável na rodada r01 do módulo 04, para uso na academia, quando a pessoa olha o celular por dois segundos entre uma série e outra.

O painel é do app, não do assistente ([ADR-0065](../../../../../03-arquitetura/01-sistema/02-decisoes-adr/0065-modo-treino-do-assistente-sobre-a-sessao-do-aparelho.md)): mostra a mesma sessão da tela `ExecucaoTreino`, e tocar nele não chama o modelo. Funciona sem conexão nos apps.

Prévia: [`preview.html`](preview.html) (gerada por `05-design/_ferramentas/gerar_prototipos_assistente.py`). Classes em [`../../mfp-components.css`](../../mfp-components.css), seção "Assistente: WorkoutCoach".

## Princípios

1. **Uma ação principal por vez.** Série a registrar: "Registrar série". Descanso: o relógio. Tudo feito: "Concluir treino".
2. **Alvos grandes.** Todo botão tem 44 px ou mais de altura; os de "−" e "+" têm 48 px e ocupam metade do campo cada um; o principal ocupa a largura e tem 56 px.
3. **Leitura à distância de um braço, em pouco espaço.** Exercício em 22 px, carga e repetições em 24 px, descanso em 48 px. O painel de série ocupa cerca de 370 px de altura no celular.
4. **Nada some ao rolar.** O painel é fixo; a conversa rola por trás.
5. **Sem digitar.** Carga e repetições mudam por "+" e "−"; o resto se faz falando (microfone em destaque no Composer).

## Anatomia

```
┌──────────────────────────────────────────────┐
│ (L) Treino de Lia                            │ ← só quando não é o usuário do chat
│ Puxar 1                                   ⌄  │ ← treino; ⌄ sai do modo treino
│ Exercício 5 de 7 · 31:20 de treino           │
│ ━━ ━━ ┄┄ ━━ ━━ ── ──                         │ ← StepProgress (feito, pulado, atual, por fazer)
│ Puxada na polia                              │ ← exercício
│ Série 2 de 4                                 │
│ ┌     30 kg     ┐ ┌    10 reps    ┐          │ ← ajustes: valor em cima
│ │ [  −  ][  +  ] │ │ [  −  ][  +  ] │          │   e os dois botões embaixo
│ [        ✓ Registrar série               ]   │ ← ação principal
│ [ Como fazer ]        [ Pular ]              │
└──────────────────────────────────────────────┘
```

## Variantes e estados

| Estado | Classe | O que muda |
|---|---|---|
| Série a registrar | `mfp-workout-coach--set` | Ajustes de carga e repetições em duas linhas (valor com a unidade em cima, "−" e "+" embaixo), para o número nunca ficar por baixo dos botões; "Registrar série"; "Como fazer" e "Pular" |
| Sem carga | `__bodyweight` no lugar do ajuste de carga | Exercício de peso do corpo: só repetições |
| Descanso | `mfp-workout-coach--rest` | [RestTimer](../../3-aprovado/RestTimer/README.md) com "−15 s" e "+15 s", a próxima série e "Pular descanso" |
| Tudo feito | `mfp-workout-coach--finish` | "Todas as séries feitas" e "Concluir treino" |
| Parado | `mfp-workout-coach--idle` | Mais de 6 horas sem atividade: "Concluir com o que foi registrado" e "Descartar treino" |
| Recolhido | `mfp-workout-coach--collapsed` | Teclado aberto: uma linha, com o exercício, a série e "Registrar" |
| Faixa | `mfp-workout-coach--strip` | Fora do modo treino, com sessão em andamento: "Continuar com o assistente" ou "Voltar ao treino" |
| Dependente | `__target` | Faixa "Treino de {nome}" sempre visível |

Usa [StepProgress](../../3-aprovado/StepProgress/README.md), [RestTimer](../../3-aprovado/RestTimer/README.md), [Button](../../3-aprovado/Button/README.md), [Chip](../../3-aprovado/Chip/README.md), [IconButton](../../3-aprovado/IconButton/README.md) e [Avatar](../../3-aprovado/Avatar/README.md).

## Comportamento

- **Registrar série** grava na sessão e começa o descanso. Sem espera: não depende de rede nem do assistente (`RNF-AGENTE-DESEMP-002`).
- **"+" e "−"**: carga em passos de 2,5 kg (barra e máquina) ou 1 kg (halteres); repetições de uma em uma. Segurar o botão repete.
- **Barra de andamento**: tocar num exercício leva o painel para ele.
- **"Como fazer"** envia a pergunta ao assistente, que responde com o cartão "Guia do exercício" ([ViewCard](../ViewCard/README.md)).
- **"⌄"** sai do modo treino: o painel vira a faixa "Treino em andamento". A sessão continua.
- **Fim do descanso**: som e vibração do módulo de treinos; o painel volta à série.
- **Tela acesa** enquanto o painel está aberto.
- **TabBar escondida** no modo treino em telas compactas, para o painel e a conversa caberem.

## Tamanhos de tela

| Tamanho | Como fica |
|---|---|
| Compacta | Largura total, cantos de cima arredondados, colado ao Composer |
| Média em diante | Largura de leitura, com borda e os quatro cantos arredondados |

## Acessibilidade

- `section` com rótulo "Treino em andamento". Ajustes em `role="group"` com o nome do campo; botões com rótulo ("Aumentar carga").
- O descanso é `role="timer"`; o fim é anunciado.
- Contraste AA nos dois temas; estado nunca só por cor (pulado é tracejado, atual é mais alto).
- Tudo alcançável por teclado e leitor de tela, na ordem: exercício, valores, ação principal, ações secundárias.

## Por plataforma

| Plataforma | Notas |
|---|---|
| Android | Composable próprio em `:core:designsystem`; `keepScreenOn`; vibração pelo mesmo serviço do RestTimer |
| iOS | View em `MFPDesignSystem`; `isIdleTimerDisabled` enquanto visível; háptico do sistema |
| Web | Componente em `packages/design-system`; Wake Lock quando o navegador oferecer |

## Requisitos

`RF-IA-TREINO-001` a `RF-IA-TREINO-008`; `RN-IA-TREINO-003`, `-004`, `-005`, `-008`; `RNF-AGENTE-USAB-001`, `RNF-AGENTE-DESEMP-002`.
