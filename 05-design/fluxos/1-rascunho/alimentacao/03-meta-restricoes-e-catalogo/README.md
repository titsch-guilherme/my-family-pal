---
id: FLUXO-ALI-03
status: rascunho
modulo: alimentacao
telas: [alimentacao/MetaNutricional, alimentacao/Restricoes, alimentacao/Alimentos, alimentacao/Diario]
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/fluxos, 01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes/fluxos, 01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/fluxos, 05-design/telas/alimentacao.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-12
---

# Fluxo 03. Definir metas e restrições e cuidar dos alimentos da família

| | |
|---|---|
| Módulo | Alimentação (metas, restrições e catálogo de alimentos) |
| Telas | [MetaNutricional](../../../../telas/1-rascunho/alimentacao/MetaNutricional/README.md) (`ver`, `sem`, `gramas`, `percentual`, `sugerida`, `antiga`, `dependente`, `outroAdulto`, `historico`, `remover`), [Restricoes](../../../../telas/1-rascunho/alimentacao/Restricoes/README.md) (`ver`, `dieta`, `alergias`, `salvo`, `dependente`), [Alimentos](../../../../telas/1-rascunho/alimentacao/Alimentos/README.md) (`lista`, `vazioFamilia`, `detalheBase`, `adicionado`, `detalheFamilia`, `acoes`, `criar`, `criarPorcao`, `medidas`, `alergenos`, `excluir`) |
| Requisitos | FL-ALI-MACRO-01 a FL-ALI-MACRO-05, FL-ALI-RESTRICAO-01, FL-ALI-ALIMENTO-03, FL-ALI-ALIMENTO-04; RF-ALI-MACRO-001 a -012; RF-ALI-RESTRICAO-001 a -003, -006; RF-ALI-ALIMENTO-004 a -007, -009, -010, -012, -016 |

```
Diário  "Ajustar meta" ou "…" > Meta nutricional  (Chips: Você | Marina | Lia)
   ├─ sem meta ──▶ [`sem`] "Definir em gramas" [`gramas`] | "Calcular uma sugestão" [`sugerida`]
   └─ com meta ──▶ [`ver`] kcal, distribuição, quem vê
            ├─ Alterar ──▶ [`percentual`] calorias e %, "Restaurar a distribuição do objetivo" (ou [`gramas`])
            ├─ peso mudou ──▶ [`antiga`] "Recalcular?" ──▶ [`sugerida`]
            ├─ Histórico ──▶ [`historico`]
            └─ Remover ──▶ [`remover`] ──▶ [`sem`]
   Chip Marina ──▶ [`outroAdulto`]   Chip Lia ──▶ [`dependente`] (sem sugestão automática)
Diário "…" > Dieta e alergias ──▶ [`ver`] ──▶ [`dieta`] | [`alergias`] ──▶ [`salvo`]; Chip Lia ──▶ [`dependente`]
Alimentação > Alimentos
   [Alimentos `lista`] família + catálogo base, categorias
     ├─ base ──▶ [`detalheBase`] só leitura ──▶ "Adicionar ao catálogo da família" ──▶ [`adicionado`]
     ├─ da família ──▶ [`detalheFamilia`] ──▶ "…" [`acoes`] ──▶ Editar [`criar`] | Medidas [`medidas`] | Alérgenos [`alergenos`] | Excluir [`excluir`]
     └─ Fab ──▶ [`criar`] por 100 g ou mL ──▶ ou [`criarPorcao`] pela porção do rótulo
```

## Desvios e erros

- A meta sugerida depende de `ALI-P-24` e `ALI-P-25` (onde ficam altura, sexo e nascimento); sem os dados, a tela pede só o que falta.
- Excluir um alimento não muda diário nem receitas que já o usam (valores congelados, ADR-0047).

## Telas grandes

A partir de `expanded`, a meta fica à esquerda e as ações à direita; os formulários mantêm a largura de leitura.

## Critério para aprovar

Todas as telas em `3-aprovado` e as sugestões `ALI-P-12`, `ALI-P-15`, `ALI-P-16`, `ALI-P-19`, `ALI-P-23`, `ALI-P-24`, `ALI-P-25`, `ALI-P-26` e `ALI-P-28` decididas.
