---
id: FLUXO-SAU-01
status: aprovado
modulo: saude-e-exercicios
telas: [saude-e-exercicios/TreinosPlano, saude-e-exercicios/BibliotecaExercicios, saude-e-exercicios/Objetivos, saude-e-exercicios/Progresso]
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos/fluxos, 01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios/fluxos, 05-design/telas/saude-e-exercicios.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-12
aprovado_em: 2026-12-10
---

# Fluxo 01. Montar o plano de treino

| | |
|---|---|
| Módulo | Saúde e exercícios (treinos) |
| Telas | [TreinosPlano](../../../../telas/3-aprovado/saude-e-exercicios/TreinosPlano/README.md) (`vazio`, `visaoGeral`, `dia`, `acoes`, `series`, `trocar`, `removido`, `copiar`, `copiado`, `dependente`), [BibliotecaExercicios](../../../../telas/3-aprovado/saude-e-exercicios/BibliotecaExercicios/README.md) (`lista`, `filtro`, `trocar`, `vazio`, `criar`, `detalhe`) |
| Requisitos | FL-SAU-TREINO-05, FL-SAU-EXERCICIO-01; RF-SAU-TREINO-001, -003, -010 a -016; RF-SAU-EXERCICIO-001 a -004 |

```
Saúde (seletor de seção: Treinos | Objetivos | Medidas; abre em Treinos)
 > Treinos  (Chips: Você | Marina | Theo)
   ├─ "Objetivos" ou "Medidas" ──▶ [Objetivos `lista`] ou [Progresso `medidas`] (com o Theo: `dependente`)
   ├─ sem treinos ──▶ [TreinosPlano `vazio`] "Nenhum treino ainda": "Novo treino" | "Criar plano" | "Copiar de alguém da família" | "Treino livre" (──▶ Fluxo 02)
   └─ com plano ──▶ [TreinosPlano `visaoGeral`] ciclo de treinos e folgas (ou semana), próximo treino em destaque
          │ toca num dia (ou, a partir do tablet, o detalhe já está ao lado)
          ▼
       [TreinosPlano `dia`] exercícios com alvo por série e supersets
          ├─ "Adicionar exercício" ──▶ [BibliotecaExercicios `lista`] busca, filtros, marca vários
          │        ├─ nada encontrado ──▶ `vazio` "Criar exercício da família" ──▶ `criar` ──▶ volta marcado
          │        ├─ exercício base ──▶ `detalhe` "Duplicar como exercício da família" ──▶ `criar`
          │        └─ "Adicionar 2 ao Dia 3" ──▶ volta ao dia
          ├─ "…" no exercício ──▶ [`acoes`]
          │        ├─ Editar séries e descanso ──▶ [`series`] alvo por série, "aplicar às seguintes", descanso
          │        ├─ Trocar ──▶ [`trocar`] mesmos músculos primeiro ──▶ escolhe ──▶ dia
          │        ├─ Superset com… / Mover ──▶ dia
          │        └─ Remover ──▶ [`removido`] Snackbar com "Desfazer"
          └─ "Iniciar este treino" ──▶ Fluxo 02
   "…" do plano ──▶ [`copiar`] Marina (adulta) ou Theo (dependente, cargas em branco) ──▶ [`copiado`]
   Chip Theo (responsável) ──▶ [`dependente`] faixa "Treinos do Theo"
```

## Desvios e erros

- Sem rede: a mudança fica pendente e o dia mostra "Não sincronizado" (FL-SAU-TREINO-05, E1).
- Em Treinos com o Theo selecionado, "Objetivos" e "Medidas" abrem já no Theo. Das telas de objetivos e medidas, "Treinos" volta para o plano de quem usa o app.
- Dependente com conta: vê só o próprio perfil nos Chips; "Copiar para…" oferece só ele mesmo.

## Telas grandes

A partir de `expanded`, a lista de dias e o detalhe do dia ficam lado a lado; a biblioteca abre como tela própria (no web, pode abrir em [Sheet](../../../../design-system/componentes/3-aprovado/Sheet/README.md) lateral, a decidir).

## Critério para aprovar

Todas as telas em `3-aprovado` e as sugestões `SAU-P-15`, `SAU-P-17` e `SAU-P-22` decididas.
