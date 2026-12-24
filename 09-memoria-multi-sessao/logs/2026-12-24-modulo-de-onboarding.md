---
status: ativo
---
# 2026-12-24: Módulo de onboarding (09)

- Pedido: apresentação animada dos módulos na primeira instalação e, depois de uma atualização, só do módulo que mudou, com registro no aparelho ([prompt](../../98-prompt/2026-12-24-002-modulo-de-onboarding.md)).
- **Decidido pelo responsável, no pedido:** DEC-1370 (o módulo), DEC-1371 (registro no aparelho; reinstalar ou outro canal mostra de novo) e DEC-1372 (na atualização, só o módulo que mudou e não foi visto).
- **Escrito, tudo `proposto`:** `01-requisitos-funcionais/09-onboarding` (sigla ONB, 3 capacidades, 13 RFs, artefato `apresentacoes`), RNF-USAB-015, ADR-0091, protótipo ApresentacaoModulos, componente ModuleScene e fluxo 01.
- **Sugestões, não decisões:** ONB-P-01 a ONB-P-09 (PQ-1370 a PQ-1378). As que mais mudam o trabalho: o momento em que aparece (ONB-P-01) e o que conta como novidade (ONB-P-05).
- As cenas saem de `scenes.json` por `05-design/_ferramentas/gerar_cenas.py`; não editar o trecho gerado do CSS.
- **Falta:** aprovação; textos no catálogo; item "Conhecer o app" na tela Sobre o app (rodada do módulo 01); código.
- Faixa desta thread: 1370 a 1389 para DEC, DIV e PQ.
