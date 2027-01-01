---
id: FLUXO-TAR-02
status: aprovado
modulo: tarefas-e-calendario
telas: [tarefas-e-calendario/QuadroTarefas, tarefas-e-calendario/FormularioTarefa, tarefas-e-calendario/CaixaTarefas, tarefas-e-calendario/Lembretes]
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario, 05-design/telas/tarefas-e-calendario.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-31
aprovado_em: 2026-12-24
---

# Fluxo 02. Criar e mudar uma tarefa

Criar rotina ou tarefa doméstica, usar a caixa, editar e excluir com alcance.

| | |
|---|---|
| Módulo | Tarefas e calendário |
| Telas | [QuadroTarefas](../../../../telas/3-aprovado/tarefas-e-calendario/QuadroTarefas/README.md) (`adicionar`, `vazio`, `busca`, `buscaVazia`, `acoes`, `excluir`, `excluirTudo`, `excluida`), [FormularioTarefa](../../../../telas/3-aprovado/tarefas-e-calendario/FormularioTarefa/README.md) (`rotina`, `rotinaErros`, `domestica`, `semData`, `repetirData`, `repetirConclusao`, `livre`, `cadaUm`, `revezar`, `mais`, `doModelo`, `editar`, `alcance`, `alcanceMembros`, `modeloRepetido`), [CaixaTarefas](../../../../telas/3-aprovado/tarefas-e-calendario/CaixaTarefas/README.md) (`lista`, `acoes`, `editar`), [Lembretes](../../../../telas/3-aprovado/tarefas-e-calendario/Lembretes/README.md) (`oferta`) |
| Requisitos | FL-TAR-ROTINA-01, FL-TAR-CHORE-01, FL-TAR-MODELO-01, FL-TAR-QUADRO-03 |

```
[QuadroTarefas `hoje`] "Adicionar tarefa" ──▶ [`adicionar`]
   ├─ Rotina ──▶ [FormularioTarefa `rotina`] de quem é, dias, parte do dia
   ├─ Tarefa doméstica ──▶ [`domestica`] a quem cabe, data e hora (ou [`semData`])
   │      ├─ "Livre" ──▶ [`livre`]        dois ou mais membros ──▶ [`cadaUm`] | [`revezar`]
   │      └─ "Repetir" ──▶ [`repetirData`] | "Depois de feita" [`repetirConclusao`]
   └─ Da caixa de tarefas ──▶ [CaixaTarefas `lista`] ──▶ [FormularioTarefa `doModelo`]
        │ "Mais opções" ──▶ [`mais`] descrição, estrelas, duração · "Guardar na caixa de tarefas"
        ▼ "Salvar"
   primeira tarefa com hora ──▶ [Lembretes `oferta`] ──▶ quadro

[QuadroTarefas `acoes`]
   ├─ "Editar" ──▶ [FormularioTarefa `editar`] "Salvar" ──▶ [`alcance`] só esta | esta e as próximas
   │                                          de vários membros ──▶ [`alcanceMembros`]
   └─ "Excluir" ──▶ [`excluir`] só esta | esta e as próximas ──▶ [`excluida`]
                              └─ tudo ──▶ [`excluirTudo`] diz o que será perdido
```

## Desvios e erros

- Falta um campo: o erro fica junto do campo (`rotinaErros`, `domesticaErros`) e nada se perde.
- Outra pessoa mudou ou excluiu durante a edição: `mudadaPorOutro`, `excluidaPorOutro`.
- Caixa cheia (100 modelos): a tarefa é criada, o modelo não, e o app volta ao quadro com o aviso (QuadroTarefas, `caixaCheia`).
- Sair sem salvar: `descartar`. Sem conexão ao salvar: `salvarErro`.

## Telas grandes

O formulário mantém a largura de leitura; folhas e diálogos abrem por cima, centralizados.

## Critério para aprovar

Todas as telas acima em `3-aprovado`.
