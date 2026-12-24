---
id: FLUXO-ONB-01
status: aprovado
modulo: onboarding
telas: [onboarding/ApresentacaoModulos]
deriva_de: [01-requisitos-funcionais/09-onboarding, 05-design/telas/onboarding.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-24
---

# Fluxo 01. Apresentação e novidades

| | |
|---|---|
| Módulo | Onboarding |
| Telas | [ApresentacaoModulos](../../../../telas/3-aprovado/onboarding/ApresentacaoModulos/README.md) (todos os estados) |
| Requisitos | FL-ONB-MODULOS-01 e -02; FL-ONB-NOVIDADE-01; FL-ONB-REGISTRO-01 |

```
[Início] aparece pela primeira vez nesta abertura do app
   ├─ treino em andamento ──▶ nada; espera a próxima abertura
   ├─ nenhum módulo pendente ──▶ nada
   │
   ├─ aparelho sem registro (instalou, reinstalou, outro canal)
   │     ▼
   │  [`boasVindas`] ─ Continuar ─▶ [`familia`] ─▶ [`alimentacao`] ─▶ [`saude`] ─▶ [`tarefas`] ─▶ [`assistente`]
   │     │                            cada "Continuar" grava o módulo que ficou para trás           │
   │     │ "Pular", em qualquer página: grava todos como vistos                                      │ "Começar"
   │     ▼                                                                                           ▼
   │  [Início] ◀─────────────────────────────────────────────────────────────────────────────────────┘
   │
   ├─ fechou no meio da primeira vez ──▶ [`continuar`] abre no primeiro módulo que faltou, com "Novo", e termina em "Entendi"
   │
   └─ atualizou o app
         ├─ um módulo mudou ──▶ [`novidade`] "Entendi" ──▶ [Início]
         ├─ dois módulos mudaram ──▶ [`novidades`] uma página de cada
         ├─ o mesmo módulo mudou mais de uma vez ──▶ [`acumuladas`] até três na mesma página
         └─ módulo novo ou recém-liberado ──▶ [`moduloNovo`] etiqueta "Novo"

[Sobre o app] "Conhecer o app" (ONB-P-09) ──▶ [`boasVindas`] … "Começar" ou "Pular" ──▶ [Sobre o app]
```

## Desvios e erros

- Aberto por um link: a pessoa vai para onde o link leva, e a apresentação espera o Início.
- Sem conexão: funciona igual, porque o conteúdo vem dentro do app.
- Não foi possível gravar: a apresentação fecha normalmente e aparece de novo na próxima abertura.
- Movimento reduzido: [`movimentoReduzido`], a cena aparece pronta.

## Telas grandes

A partir de `expanded`, a cena fica à esquerda, e o texto e as ações, à direita.

## Critério para aprovar

A tela ApresentacaoModulos e o componente ModuleScene em `3-aprovado`, e as perguntas ONB-P-01, ONB-P-02 e ONB-P-09 decididas.
