---
status: ativo
data: 2026-12-30
atualizado: 2026-12-30
pedido: 98-prompt/2026-12-30-aviso-de-varios-itens-web.md
resumo: "Web: aviso único de restrição em Registrar N itens e em Comi o planejado (DIV-2472, DEC-2544), com testes, roteiro de captura e jornadas 05 e 23"
---
# 2026-12-30: aviso de vários itens no web

- **Feito:** `restriction-check.tsx` lê os itens e as restrições antes de gravar e mostra um aviso só. Usado em "Registrar N itens" (RF-ALI-DIARIO-017 C03 e C04) e em "Registrar tudo" (RF-ALI-DIARIO-006 C07). Um item só mantém o aviso de um item. Leitura que falha não grava e mostra o erro.
- **Também mudou:** "Quanto?" passa a avisar da dieta, e não só do alérgeno, como a `RN-ALI-DIARIO-012` já pedia. Sem alérgeno, o aviso tem o motivo no título e nenhuma pergunta embaixo, porque o texto aprovado da pergunta fala do alérgeno.
- **Receita apagada depois do cardápio:** o registro usa a cópia do cardápio; o que ela contém vem dos ingredientes do plano.
- **Sem restrição, nada a ler:** quem não tem alérgeno nem dieta registra direto, mesmo que o prato do cardápio não exista mais (achado da revisão do PR 1034). Quem tem restrição e um prato que não dá mais para ler fica sem poder registrar por ali: pergunta para a próxima rodada do 02.
- **Limite do C07:** o cardápio tem um prato por refeição (`DEC-2362`). O caso com dois itens é provado nos testes de tela; a jornada 23 prova o mesmo com um item.
- **Jornadas 05 e 23:** passaram com as telas desta branch contra a API de dev. A 05 falha no web publicado, sem a correção. Repetir em dev depois do deploy.
- **PR 1034:** com capturas e registros, junto com a DIV-2475. As três chaves novas do catálogo só têm o destino web; Android e iPhone acrescentam o seu.
- **Jornadas do 02 (30/12):** com as telas do PR e a API de dev, 29 de 30. A 28 falhava também no web publicado: o arroz calculado já estava no fim da barra, e o roteiro só sabia aumentar. Roteiro corrigido; 28, 05, 07 e 23 passaram com o código final.
- **Fim:** Na main em 2026-12-30 (3ed54d8f28); as jornadas 05, 07, 23 e 28 passaram em dev depois do deploy (DEC-2592).
