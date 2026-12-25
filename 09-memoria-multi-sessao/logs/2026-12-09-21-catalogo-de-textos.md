---
id: MEM-LOG-2026-12-09-21
iteracao: 21
status: ativo
data: 2026-12-09
executado_por: Claude (Opus 5.5)
pedido: "padronizar todas as strings usadas nas apps frontend derivando desse catálogo único, também centralizando a tradução" (SAU-P-17, revisão 2026-12-09-r01 do módulo 03)
atualizado: 2026-12-09
resumo: "Catálogo único de textos e traduções dos apps"
---

# Iteração 21: catálogo único de textos e traduções dos apps

## O que foi feito

| Onde | Mudança |
|---|---|
| `01-requisitos-funcionais/_artefatos/` | Pasta nova de artefatos anexos aos requisitos (README com a convenção de front matter lida pela auditoria e pela revisão) |
| `_artefatos/catalogo-de-textos/` | ART-TEXTOS: 327 textos en-US e pt-BR, com schema; nasceu dos textos dos apps da branch de en-US e pt-BR |
| `_artefatos/_ferramentas/catalogo_de_textos.py` | `gerar`, `verificar` e `status`; gera `strings.xml` (Android), `Strings.swift` (iOS) e `texts.generated.ts` (web-app) |
| Apps | Android: só os XML gerados (mesmo conteúdo; "Exercícios" virou "Treinos" em pt-BR). iOS: `Strings.swift` gerados; app shell e telas placeholder passaram a usar o catálogo (antes, em parte só pt-BR). web-app: `texts.ts` de família e conta leem o gerado; shell e telas esqueleto deixaram o `tr()` inline |
| AGENTS.md, RNF-I18N-001, READMEs dos apps | Regra: texto de UI muda no catálogo |

Resultado: Android e iOS gerados conferidos item a item contra os anteriores; web-app com typecheck e testes verdes (10 pacotes, 100 testes); `catalogo_de_textos.py verificar` OK. Android e iOS não foram compilados nesta sessão (sem SDK).
