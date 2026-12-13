---
id: ADR-0047
status: aprovado
deriva_de: [01-requisitos-funcionais/02-alimentacao (RN-ALI-ALIMENTO-004, -013, -014, -016, -018; RN-ALI-RECEITA-003, -006, -009, -010; RN-ALI-DIARIO-001; RN-ALI-MACRO-001, -012), 01-requisitos-funcionais/_artefatos/catalogo-de-medidas-de-porcao, 01-requisitos-funcionais/_artefatos/catalogo-de-nutrientes, PQ-147, ADR-0018, ADR-0020]
afeta: [servico-alimentacao, codigo/contratos/nutrition, app-android, app-ios, web-app, api-agente]
atualizado: 2026-12-12
aprovado_em: 2026-12-12   # revisão holística (02-alimentacao)
---

# ADR-0047 — Valores nutricionais por 100 g ou 100 mL, medidas convertidas no serviço e valores congelados no registro

> **Revisão r03 do módulo 02 (2026-12-13):** a foto da receita saiu deste ADR, a pedido do responsável ("adr-47 remover foto da receita"); a foto está no backlog (`BL-ALI-RECEITA-01`).

## Contexto

- A PQ-147 decidiu guardar em unidades internacionais (g, mL) e converter só na apresentação.
- A revisão com referência no Lifesum trouxe medidas caseiras e porções nomeadas (`RF-ALI-ALIMENTO-010`), alimento líquido (`-011`), cadastro pela porção do rótulo (`-016`), nutrientes opcionais (`-013`), ingrediente em medida (`RF-ALI-RECEITA-008`), diário (`RF-ALI-DIARIO-*`) e meta por calorias e % (`RF-ALI-MACRO-009`).
- Arredondar cedo, ou recalcular registros antigos quando um alimento muda, faz o total de um dia já vivido mudar sozinho.

## Decisão

1. **Base do alimento:** calorias, macros e nutrientes guardados **por 100 g** (sólido) ou **por 100 mL** (líquido), com precisão de 0,01. Cadastro pela porção do rótulo converte uma vez: valor por 100 = valor da porção × 100 ÷ tamanho da porção (`RN-ALI-ALIMENTO-018`); a porção vira uma medida do alimento.
2. **Medidas:** universais do `ART-MEDIDAS-PORCAO` (massa e volume) e próprias do alimento, cada uma com a equivalência em g ou mL. Volume em sólido só com a densidade do alimento. A conversão de quantidade → g/mL → valores é **feita no serviço**, num módulo de domínio puro (`nutrition-math`) que o `web-app` e os apps também usam para a prévia enquanto a pessoa digita (mesmos casos de teste nas três linguagens).
3. **Congelar:** o registro do diário, o ingrediente da receita no cardápio gerado e a refeição do cardápio guardam os **valores calculados no momento** (`RN-ALI-DIARIO-001`, `RN-ALI-RECEITA-006`). Editar ou excluir o alimento depois não muda o passado; editar a quantidade do registro recalcula com os valores atuais do alimento.
4. **Arredondamento só na exibição:** kcal inteiro, gramas com uma casa abaixo de 10 g e inteiras acima, mg inteiro. Totais somam os valores sem arredondar e arredondam no fim.
5. **Energia:** a distribuição em % e a meta em gramas usam 4/4/9 kcal por g (`ART-NUTRIENTES.energyFactors`). As calorias do rótulo prevalecem sobre a soma dos macros quando divergem; a tela mostra a das calorias informadas.
6. **Meta:** guardada em gramas; o modo "calorias e %" é só forma de edição, convertida com % inteiros que somam 100 e gramas arredondados para inteiro (`RN-ALI-MACRO-012`).
7. **Unidade preferida** (métrico ou americano) é preferência do membro e só muda a exibição.

## Alternativas consideradas

- **Valores por porção:** espelha o rótulo, mas toda soma passa a depender de converter entre porções diferentes.
- **Recalcular o passado ao editar o alimento:** corrige erros de cadastro, mas muda dias já vividos sem aviso.
- **Conversão só no cliente:** prévia instantânea, mas cada cliente e o serviço calculariam de jeitos diferentes.

## Consequências

- **Positivas:** uma conta só, testável; passado estável; contratos simples (quantidade + medida).
- **Negativas:** a mesma regra existe em três linguagens (Kotlin, Swift, TypeScript) com testes compartilhados; registros guardam mais dados.

## Perguntas em aberto

Nenhuma.
