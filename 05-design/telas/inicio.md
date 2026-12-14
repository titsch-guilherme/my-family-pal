---
id: TELAS-INI
status: rascunho
deriva_de: [01-requisitos-funcionais/07-inicio, 05-design/design-system/componentes, 05-design/_arquivo/0-prototipo-inicial/Main.dc.html]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-14
---

# Telas do Início

Telas do módulo [`07-inicio`](../../01-requisitos-funcionais/07-inicio/README.md), desenhadas com o design system em 2026-12-14 por decisão do responsável (`DEC-310`), a partir do protótipo inicial arquivado e do padrão de cartões da InicioDependente. O protótipo não cria requisitos: cada estado cita o RF que mostra.

## Telas

| # | Tela | O que mostra | Estados | Requisitos |
|---|---|---|---|---|
| 1 | [Inicio](2-em-revisao/inicio/Inicio/README.md) | Saudação e data, primeiros passos, pilha de avisos, próxima refeição, próximo treino, atalhos e atalho do assistente; erro por cartão, sem conexão e carregando | 11 | RF-INI-RESUMO-001 a -008; RF-INI-PASSOS-001 a -003; RF-INI-ATALHO-001, -003 |

A escolha dos atalhos fica em "Personalizar navegação", na [NavegacaoPrincipal](3-aprovado/compartilhado/NavegacaoPrincipal/README.md) (`RF-INI-ATALHO-002`). O Início do dependente com conta vinculada é a [InicioDependente](3-aprovado/identidade-e-familia/InicioDependente/README.md) do módulo 01.
