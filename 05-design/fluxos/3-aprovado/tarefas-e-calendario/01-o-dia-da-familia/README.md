---
id: FLUXO-TAR-01
status: aprovado
modulo: tarefas-e-calendario
telas: [tarefas-e-calendario/QuadroTarefas, tarefas-e-calendario/Cronometro, tarefas-e-calendario/Habito]
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario, 05-design/telas/tarefas-e-calendario.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-24
---

# Fluxo 01. O dia da família

Ver e marcar as tarefas de hoje, da pendência à comemoração.

| | |
|---|---|
| Módulo | Tarefas e calendário |
| Telas | [QuadroTarefas](../../../../telas/3-aprovado/tarefas-e-calendario/QuadroTarefas/README.md) (`hoje`, `membro`, `marcada`, `livreFeita`, `quemFez`, `pega`, `jaPega`, `acoes`, `acoesRotina`, `acoesUnica`, `pulada`, `comemoracao`, `ontem`, `amanha`, `novoCiclo`, `semana`), [Cronometro](../../../../telas/3-aprovado/tarefas-e-calendario/Cronometro/README.md) (`pronto`, `contando`, `fim`), [Habito](../../../../telas/3-aprovado/tarefas-e-calendario/Habito/README.md) (`mes`) |
| Requisitos | FL-TAR-QUADRO-01, FL-TAR-QUADRO-02, FL-TAR-CHORE-02, FL-TAR-CHORE-03, FL-TAR-ROTINA-02, FL-TAR-HABITO-01, FL-TAR-HABITO-02 |

```
Tarefas (destino da navegação)
 > [QuadroTarefas `hoje`]  livres | um grupo por membro (Chips no celular: Todos | Você | Marina | Theo | Lia)
   ├─ toca no círculo ──▶ [`marcada`] ── última do dia ──▶ [`comemoracao`] (uma vez; toca de novo no círculo: desmarca)
   ├─ toca no círculo de uma livre ──▶ [`livreFeita`] "Feita por Guilherme" · "Trocar" ──▶ [`quemFez`]
   ├─ toca no texto ──▶ [`acoes`] | rotina [`acoesRotina`] | sem repetição [`acoesUnica`]
   │      ├─ "Pular desta vez" ──▶ [`pulada`] "Desfazer"
   │      ├─ "Iniciar cronômetro" ──▶ [Cronometro `pronto`] ─▶ [`contando`] ─▶ [`fim`] "Marcar como feita" ──▶ `marcada`
   │      ├─ "Histórico" ──▶ [Habito `mes`]
   │      └─ livre: "Pegar para mim" ──▶ [`pega`] (alguém pegou antes ──▶ [`jaPega`])
   ├─ "‹" ──▶ [`ontem`] corrige os últimos 7 dias      "›" ──▶ [`amanha`] só o previsto
   └─ "Semana" ──▶ [`semana`]

Dia seguinte
   ├─ rotina não feita ──▶ passa em branco, volta na próxima vez
   ├─ tarefa doméstica não feita ──▶ "Pendentes", "Desde seg., 7 de dez."
   └─ começa o novo ciclo ──▶ [`novoCiclo`] uma só, a de hoje
```

## Desvios e erros

- Sem conexão: o último quadro carregado aparece (`semConexao`); marcar explica e nada muda (`marcarSemConexao`).
- A tarefa foi excluída por outra pessoa: `naoExiste`.
- Theo, com conta própria: `dependente`, sem criar, editar, pular nem excluir (`dependenteAcoes`).

## Telas grandes

A partir de `expanded`, os quatro membros aparecem lado a lado, sem os chips, e a semana vira uma tabela de membros por dias.

## Critério para aprovar

Todas as telas acima em `3-aprovado`.
