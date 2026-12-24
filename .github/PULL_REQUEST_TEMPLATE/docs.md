<!-- id: GH-PR-TEMPLATE-DOCS · status: proposto · deriva_de: ADR-0036, AGENTS.md · atualizado: 2026-12-07 -->

# Documentação

## Resumo

<!-- O que muda e por quê. Pastas tocadas (`00-visao` ... `09-memoria-multi-sessao`). -->

## Origem

- Decisão / revisão / ata / pergunta (PQ):
- ADR (se for decisão estrutural):

## Definition of Done

- [ ] Conteúdo no nível certo da hierarquia e na pasta certa (AGENTS.md, seções 2 e 3); nenhum nível inferior contradiz um superior
- [ ] Front matter em todo documento novo ou alterado (`id`, `status`, `deriva_de`, `afeta`, `atualizado`); status de documento novo = `proposto` (ou `rascunho`)
- [ ] Links relativos válidos; informação com **uma casa** (linkar em vez de copiar)
- [ ] READMEs das pastas afetadas e índice de ADRs atualizados
- [ ] Rastreabilidade (`06-qualidade/rastreabilidade`) atualizada se RF, RNF ou contrato mudou; se a história de um RF já validado mudou, registro em `06-qualidade/validacoes/` marcado para revalidação (`validacao.py verificar` aponta)
- [ ] Mudou história, cenário, regra, contrato, tela, componente ou fluxo de RF já validado? Saída de `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py impacto` colada na descrição (os RFs ficam ⚠ revalidar até o PR de código) — ou N/A
- [ ] Perguntas novas registradas em `08-governanca/backlog/perguntas/` (um arquivo por `PQ`)
- [ ] Capacidade nova ou alterada tem "uso via assistente" — ou N/A
- [ ] Dados sensíveis apontam para `privacidade-e-conformidade` — ou N/A
- [ ] Nenhuma invariante do AGENTS.md violada; nenhum segredo nem dado real
- [ ] `ci-docs` verde (links e front matter)

## Evidências

N/A para PR só de documentação, salvo capturas de diagramas alterados (draw.io), se ajudarem a revisão.

## Como revisar

<!-- Ordem sugerida de leitura dos arquivos e o que conferir. -->
