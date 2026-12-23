---
name: preparar-revisao
description: Prepara para o responsável uma rodada de revisão ou um relatório do My Family Pal para ele abrir - gera a rodada (revisar-requisito) ou o relatório (auditar-requisito, auditar-desenvolvimento), empacota a versão standalone de arquivo único e publica como artefato (ou, numa thread que roda no Mac, sobe o servidor local e responde com o caminho absoluto e a URL), e quando ele manda o decisoes.json registra sem propagar e só propaga com a confirmação dele (--confirmado-por). Use quando pedirem a rodada, o relatório, "o path no Mac", para revisar ou aprovar protótipos, ou para registrar decisões exportadas.
---

# Preparar revisão (artefato, ou caminho absoluto no Mac)

Origem: atritos A7, A8, A9 e A11 da [análise de 2026-12-11](../../../08-governanca/atas-e-decisoes/2026-12-11-analise-vai-e-volta-modulos-01-e-06.md). O responsável chegou a pedir quatro vezes o caminho completo de uma rodada gerada na nuvem.

## Gerar

1. **Lugar:** `/iniciar-trabalho` (na nuvem, o clone da sessão; no Mac, worktree no clone principal), na branch que tem o que vai ser revisado. Rodada e relatório de requisitos, serviços e web saem da nuvem, como artefato; caminho de arquivo da nuvem não serve para ele abrir (`DEC-792`).
2. **Gerar** com a skill dona:
   - rodada de revisão → `/revisar-requisito <modulo>` (fase A);
   - prontidão → `/auditar-requisito <modulo>`;
   - desenvolvimento → `/auditar-desenvolvimento <modulo>` (publique em `<modulo>/_local/relatorio-publicado/`, dentro da worktree, não em `/tmp`).
3. **Servidor (só no Mac):** a partir da raiz da worktree, numa porta livre (8000, senão 8001…), em segundo plano:
   ```sh
   nohup python3 -I -m http.server <porta> >/dev/null 2>&1 &
   ```
   Confira que a URL responde 200 e anote o PID.
4. **Standalone** (na nuvem, é ele que se publica como artefato; no Mac, serve para abrir sem servidor, mandar para outra máquina ou guardar): `empacotar_standalone.py` de `10-revisoes-de-requisitos/_ferramentas`, quando existir na branch (veio no PR 32). Gere ao lado do HTML original, em `_local/` quando houver mídia.
5. **Responder** em uma mensagem curta:
   - link do artefato; ou, no Mac, caminho absoluto do arquivo (`<clone>/.claude/worktrees/<nome>/...`, com o `<clone>` da máquina);
   - no Mac, URL `http://localhost:<porta>/...` (protótipos só carregam pelo servidor);
   - no Mac, caminho do standalone, se gerou;
   - quantos itens pedem decisão e quais (ex.: "6: 5 telas e o catálogo de textos");
   - o que fazer no fim: "Exportar decisões" e salvar o `decisoes.json` na pasta da rodada, ou colar o conteúdo na thread.

## Registrar

1. Salve o `decisoes.json` exatamente como veio (decodifique entidades HTML se ele colou na thread) em `10-revisoes-de-requisitos/<modulo>/revisoes/<rodada>/decisoes.json`.
2. Registre **sem** propagar:
   ```sh
   python3 -I 10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py registrar <modulo> <arquivo>
   ```
   Mostre aprovados, rejeitados com feedback, itens que mudaram entre gerar e registrar e as ações `[auto]`/`[manual]`.
3. **Propagar só com o sim do responsável**, numa mensagem dele (não de outro agente). A ferramenta exige registrar quem e onde:
   ```sh
   python3 -I 10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py registrar <modulo> <arquivo> --propagar --confirmado-por "Guilherme, thread <título>, AAAA-MM-DD HH:MM"
   ```
4. Commit e push na branch da thread (regra 15, sem pedir ok). Se a branch está atrás da base, `/merge-seguro` antes.
5. Decisões do responsável sobre **como implementar** que aparecerem no feedback viram `DEC-NNN` no [registro](../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md) no mesmo turno.
