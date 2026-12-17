---
id: FLUXO-SAU-02
status: aprovado
modulo: saude-e-exercicios
telas: [saude-e-exercicios/TreinosPlano, saude-e-exercicios/ExecucaoTreino, saude-e-exercicios/ResumoTreino, saude-e-exercicios/BibliotecaExercicios]
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/fluxos, 05-design/telas/saude-e-exercicios.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-12
aprovado_em: 2026-12-10
---

# Fluxo 02. Fazer um treino guiado

| | |
|---|---|
| Módulo | Saúde e exercícios (execução de treino) |
| Telas | [TreinosPlano](../../../../telas/3-aprovado/saude-e-exercicios/TreinosPlano/README.md) (`visaoGeral`, `emAndamento`, `sessaoAberta`, `vazio`), [ExecucaoTreino](../../../../telas/3-aprovado/saude-e-exercicios/ExecucaoTreino/README.md) (todos os estados), [ResumoTreino](../../../../telas/3-aprovado/saude-e-exercicios/ResumoTreino/README.md) (todos os estados), [BibliotecaExercicios](../../../../telas/3-aprovado/saude-e-exercicios/BibliotecaExercicios/README.md) (`trocar`, `historico`) |
| Requisitos | FL-SAU-EXECUCAO-01 a -03; RF-SAU-EXECUCAO-001 a -012 |

```
[TreinosPlano `visaoGeral`] toca num exercício ──▶ [ExecucaoTreino `naoIniciado`] "Iniciar treino" (proposto, r23)
[TreinosPlano `visaoGeral`] "Iniciar treino · Dia 3"
   ├─ já há sessão aberta ──▶ [`sessaoAberta`] "Continuar a sessão" | "Descartar e começar outra"
   ├─ [TreinosPlano `vazio`] "Treino livre" ──▶ [ExecucaoTreino `livre`] sessão vazia, "Adicionar exercício"
   ▼
[ExecucaoTreino `serie`] exercício 1 de 7, valores sugeridos
   │ "Registrar série" (1º descanso da vida do app)
   ├──▶ [`permissao`] "Quer um aviso quando o descanso acabar?" ── Continuar | Agora não
   ▼
[`descanso`] RestTimer 01:00 ── −15 s | +15 s | "Pular descanso"
   │ fim ──▶ [`descansoFim`] vibra, avisa; próxima série pronta
   │ sai do app (Android e iOS) ──▶ [`segundoPlano`] Live Activity ou notificação fixa: "Pular descanso" | "+15 s"
   │ (repete por série; superset ──▶ [`superset`] sem descanso até o último do grupo)
   ├─ relógio ──▶ [`pausado`] os dois relógios param; "Retomar" ou registrar uma série continua (proposto, r23)
   ├─ "Pausar" no descanso ──▶ [`descansoPausado`]; "+15 s" ──▶ [`descansoAjustado`] "Usar 1:15 sempre" (proposto, r23)
   ├─ segmento da barra, deslizar, anterior ou próximo ──▶ outro exercício; depois do último, o resumo
   ├─ nome do exercício ──▶ [BibliotecaExercicios `detalhe`], com os relógios andando
   ├─ "…" ──▶ [`menu`] trocar só hoje (──▶ [BibliotecaExercicios `trocar`]) | adicionar | superset | histórico | som
   ├─ "Pular exercício" na tela ──▶ próximo exercício
   ├─ Chip "Histórico" ──▶ [`historico`] última vez e 1RM estimado, sem sair
   ├─ "Voltar" ──▶ [TreinosPlano `emAndamento`] faixa "Treino em andamento · Continuar"
   ▼ última série registrada, ou [`ultimo`] "Concluir treino": última página da execução (DEC-560)
   ├─ séries por fazer ──▶ [ResumoTreino `porFazer`] "Salvar treino" ──▶ [`incompleto`] "Concluir com 18 de 21 séries?"
   ▼
[ResumoTreino `resumo`] duração, volume, séries, recordes (rosé), mapa muscular, séries por exercício
   ├─ toca numa série ──▶ [`corrigir`] muda carga ou repetições ali mesmo
   ├─ "Salvar treino" ──▶ [`salvo`] Snackbar; plano avança para o próximo dia
   │       └─ sem rede ──▶ [`semRede`] salvo no aparelho, "Não sincronizado"
   ├─ lixeira ──▶ [`descartar`] confirmação ──▶ plano (não avança)
   └─ nenhuma série ──▶ [`semRecorde`] só descartar
App reaberto com treino esquecido (6 h) ──▶ [ExecucaoTreino `retomar`] concluir com o que foi registrado | descartar
Responsável no perfil do Theo ──▶ [ExecucaoTreino `dependente`] faixa "Treino do Theo · registrado por você"
```

## Desvios e erros

- App fechado no meio: reabre no mesmo exercício, com o descanso que restava (`RN-SAU-EXECUCAO-010`).
- Sem permissão de notificação: o fim do descanso só é avisado com o app aberto.
- Web: sem segundo plano; o aviso do fim do descanso aparece só dentro do app, com a aba aberta (ADR-0039, DEC-026).
- Valor fora do limite: o campo da série mostra o erro da regra e "Registrar série" não grava.

## Telas grandes

A partir de `expanded`, a execução mostra a lista de exercícios ao lado da tabela de séries; o resumo coloca o mapa muscular ao lado dos exercícios. No web, o RestTimer fica acima da ActionDock do painel principal.

## Critério para aprovar

Todas as telas e os componentes StepProgress, SetRow, RestTimer, MuscleMap e StatGroup em `3-aprovado`, e as sugestões `SAU-P-16`, `SAU-P-19`, `SAU-P-20`, `SAU-P-21` e `SAU-P-24` decididas.
