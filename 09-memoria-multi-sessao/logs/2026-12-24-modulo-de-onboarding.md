---
status: ativo
resumo: "Módulo de onboarding: requisitos, ADR-0091 e protótipo animado (módulo 09)"
---
# 2026-12-24: Módulo de onboarding (09)

- Pedido: apresentação animada dos módulos na primeira instalação e, depois de uma atualização, só do módulo que mudou, com registro no aparelho ([prompt](../../98-prompt/2026-12-24-002-modulo-de-onboarding.md)).
- **Decidido pelo responsável, no pedido:** DEC-1370 (o módulo), DEC-1371 (registro no aparelho; reinstalar ou outro canal mostra de novo) e DEC-1372 (na atualização, só o módulo que mudou e não foi visto).
- **Escrito:** `01-requisitos-funcionais/09-onboarding` (sigla ONB, 3 capacidades, 13 RFs, artefato `apresentacoes`), RNF-USAB-015, ADR-0091, protótipo ApresentacaoModulos, componente ModuleScene e fluxo 01.
- **Aprovado pelo responsável em 2026-12-24 (DEC-1373):** a rodada r01 inteira, com as sugestões ONB-P-01 a ONB-P-09 (PQ-1370 a PQ-1378). O pedido inclui seguir para o código se a auditoria de requisitos passar.
- As cenas saem de `scenes.json` por `05-design/_ferramentas/gerar_cenas.py`; não editar o trecho gerado do CSS.
- **Pacote de desenvolvimento:** textos no catálogo (grupo `onboarding`), roteiro de captura, specs e `pacote.json`.
- **Web:** pacote `@mfp/web-onboarding` (regras e registro), remote `onboarding` e o `OnboardingHost` do shell, que abre a apresentação uma vez por carga da página, depois da escolha de cookies e sem treino em andamento. As jornadas do Playwright tocam em "Pular" pelo `signInWithPassword`. O `capturar-web.cjs` espera as animações terminarem e marca a apresentação como vista nas capturas dos outros módulos.
- **Falta:** a jornada E2E do módulo no web, depois do merge; Android e iPhone, no Mac, com a mesma tabela de casos (`codigo/pacotes/web-onboarding/tests/casos-da-decisao.json`); o item "Conhecer o app" na tela Sobre o app (rodada do módulo 01), que adia o RF-ONB-MODULOS-006.
- Faixa desta thread: 1370 a 1389 para DEC, DIV e PQ.
