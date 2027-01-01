---
id: FLUXO-ALI-03
status: aprovado
modulo: alimentacao
telas: [alimentacao/MetaNutricional, alimentacao/Restricoes, alimentacao/Alimentos, alimentacao/Diario]
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/fluxos, 01-requisitos-funcionais/02-alimentacao/capacidades/preferencias-e-restricoes/fluxos, 01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/fluxos, 05-design/telas/alimentacao.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2027-01-01
aprovado_em: 2026-12-12
---

# Fluxo 03. Definir metas e restrições e cuidar dos alimentos da família

| | |
|---|---|
| Módulo | Alimentação (metas, restrições e catálogo de alimentos) |
| Telas | [MetaNutricional](../../../../telas/3-aprovado/alimentacao/MetaNutricional/README.md) (`ver`, `sem`, `gramas`, `percentual`, `sugerida`, `antiga`, `dependente`, `outroAdulto`, `historico`, `diaADia`, `remover`), [Restricoes](../../../../telas/3-aprovado/alimentacao/Restricoes/README.md) (`ver`, `dieta`, `alergias`, `salvo`, `dependente`), [Alimentos](../../../../telas/3-aprovado/alimentacao/Alimentos/README.md) (`lista`, `vazioFamilia`, `detalheBase`, `detalheMarca`, `adicionado`, `detalheFamilia`, `detalheSemAlergenos`, `detalheDependente`, `acoes`, `criar`, `criarErro`, `criarPorcao`, `criarComposto`, `criarCompostoPorcoes`, `criarCompostoErro`, `escolherIngrediente`, `leitorIngrediente`, `digitarCodigoIngrediente`, `naoEncontradoIngrediente`, `ingrediente`, `medidas`, `alergenos`, `refeicoes`, `excluir`) |
| Requisitos | FL-ALI-MACRO-01 a FL-ALI-MACRO-05, FL-ALI-RESTRICAO-01, FL-ALI-ALIMENTO-03, FL-ALI-ALIMENTO-04; RF-ALI-MACRO-001 a -013; RF-ALI-RESTRICAO-001 a -003, -006; RF-ALI-ALIMENTO-004 a -007, -009, -010, -012, -016, -018 a -022 |

```
Diário  "Ajustar meta" ou "…" > Meta nutricional  (Chips: Você | Marina | Lia)
   ├─ sem meta ──▶ [`sem`] "Definir em gramas" [`gramas`] | "Calcular uma sugestão" [`sugerida`]
   └─ com meta ──▶ [`ver`] kcal, distribuição, quem vê
            ├─ Alterar ──▶ [`percentual`] calorias e %, "Restaurar a distribuição do objetivo" (ou [`gramas`])
            ├─ peso mudou ──▶ [`antiga`] "Recalcular?" ──▶ [`sugerida`]
            ├─ Alimentos do dia a dia ──▶ [`diaADia`] o cardápio desconta da meta
            ├─ Histórico ──▶ [`historico`]
            └─ Remover ──▶ [`remover`] ──▶ [`sem`]
   Chip Marina ──▶ [`outroAdulto`]   Chip Lia ──▶ [`dependente`] (sem sugestão automática)
Diário "…" > Dieta e alergias ──▶ [`ver`] ──▶ [`dieta`] | [`alergias`] ──▶ [`salvo`]; Chip Lia ──▶ [`dependente`]
Alimentação > Alimentos
   [Alimentos `lista`] família + catálogo base, categorias
     ├─ base ──▶ [`detalheBase`] só leitura ──▶ "Adicionar ao catálogo da família" ──▶ [`adicionado`]
     ├─ produto de marca ──▶ [`detalheMarca`]
     ├─ da família ──▶ [`detalheFamilia`] ──▶ "…" [`acoes`] ──▶ Editar [`criar`] | Medidas [`medidas`] | Alérgenos [`alergenos`] | Refeições [`refeicoes`] | Excluir [`excluir`]
     └─ Fab ──▶ [`criar`] por 100 g ou mL ──▶ ou [`criarPorcao`] pela porção do rótulo
              │        └─ dado obrigatório em branco ──▶ [`criarErro`]
              └─ ou [`criarComposto`] pelos ingredientes, dividido em porções [`criarCompostoPorcoes`] (número inválido: [`criarCompostoErro`])
                       └─ [`escolherIngrediente`] pelo nome, pela câmera [`leitorIngrediente`] ou pelo código [`digitarCodigoIngrediente`]
                                ├─ achou ──▶ [`ingrediente`] quantidade
                                └─ não achou ──▶ [`naoEncontradoIngrediente`]
```

## Desvios e erros

- A meta sugerida depende de `ALI-P-24` e `ALI-P-25` (onde ficam altura, sexo e nascimento); sem os dados, a tela pede só o que falta.
- Meta que muda com o cardápio em rascunho: o rascunho avisa e oferece gerar de novo; o cardápio aprovado não muda (RF-ALI-MACRO-004 C02).
- O dependente com conta vê o alimento sem as ações ([`detalheDependente`]); alimento sem alérgenos informados diz isso ([`detalheSemAlergenos`]).
- Excluir um alimento não muda diário nem receitas que já o usam (valores congelados, ADR-0047).

## Telas grandes

A partir de `expanded`, a meta fica à esquerda e as ações à direita; os formulários mantêm a largura de leitura.

## Critério para aprovar

Todas as telas em `3-aprovado` (as perguntas que o fluxo usa foram decididas na revisão r01 de 2026-12-12).
