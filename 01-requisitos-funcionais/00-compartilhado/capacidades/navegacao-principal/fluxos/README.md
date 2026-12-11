---
id: FL-APP-NAV
status: rascunho
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# fluxos

### FL-APP-NAV-01 — Trocar de destino

- Ator principal: membro.
- Requisitos: RF-APP-NAV-001, RF-APP-NAV-003, RF-APP-NAV-007.
- Pré-condições: membro com sessão e família; está numa tela com a navegação visível.
- Gatilho: o membro toca num destino da navegação.

**Caminho feliz**
1. O membro toca num destino diferente do atual.
2. O app guarda o estado do destino que estava aberto (pilha, seção, rolagem, rascunhos).
3. O app mostra o destino escolhido onde o membro o deixou da última vez; na primeira visita, a tela raiz (na primeira seção, se houver seções).
4. A navegação marca o novo destino como atual.

**Caminhos alternativos**
- A1 — no passo 1, o membro toca no destino atual: o app volta à raiz dele ou, se já estiver na raiz, rola ao topo (`RN-APP-NAV-005`, (decidido em 2026-12-10, APP-P-01)).
- A2 — no passo 1, o destino tem selo: o fluxo é o mesmo; o selo continua até o item ser resolvido (`RN-APP-NAV-007`).

**Erros**
- E1 — no passo 3, o conteúdo do destino não carrega (sem conexão, falha do serviço): a navegação continua usável e o destino mostra o próprio estado de erro, definido no módulo dono.

**Pós-condições**
- O destino escolhido é o atual; o estado do anterior continua guardado.

### FL-APP-NAV-02 — Mudar a largura da janela

- Ator principal: membro.
- Requisitos: RF-APP-NAV-002.
- Pré-condições: app aberto em qualquer tela com navegação.
- Gatilho: o membro gira o aparelho, abre ou fecha um foldable, divide a tela ou redimensiona a janela.

**Caminho feliz**
1. A largura da janela muda de classe (ex.: `compact` → `expanded`).
2. O app troca a forma da navegação (barra ↔ rail ↔ gaveta, `RN-APP-NAV-003`).
3. O membro continua na mesma tela e no mesmo destino, com o que tinha digitado e a rolagem preservados (`RN-APP-NAV-004`).

**Caminhos alternativos**
- A1 — no passo 2, o membro está numa tela interna e a janela passa a `compact`: a barra some e a tela mostra "Voltar" (`RN-APP-NAV-006`).
- A2 — no passo 2, a largura muda dentro da mesma classe: nada muda na navegação.

**Pós-condições**
- A forma corresponde à nova largura; nenhum dado foi perdido.

### FL-APP-NAV-03 — Abrir uma tela interna e voltar

- Ator principal: membro.
- Requisitos: RF-APP-NAV-005, RF-APP-NAV-009.
- Pré-condições: membro na tela raiz de um destino.
- Gatilho: o membro abre um item (perfil, receita, treino) ou uma ação (formulário).

**Caminho feliz**
1. O membro abre a tela interna; ela entra na pilha do destino atual.
2. Em `compact`, a barra some e o topo mostra "Voltar"; de `medium` em diante, o rail ou a gaveta continuam.
3. O membro usa "Voltar" (no topo, gesto ou botão do sistema, voltar do navegador).
4. O app volta à tela anterior do mesmo destino, e a barra reaparece se for a raiz.

**Caminhos alternativos**
- A1 — no passo 3, o membro está no Android, na raiz de um destino que não é o Início: o voltar leva ao Início; no Início, fecha o app (`RN-APP-NAV-011`, (decidido em 2026-12-10, APP-P-02)).
- A2 — no passo 3, o membro está numa tarefa com dados não salvos (formulário, treino em andamento): o módulo dono decide se pergunta antes de descartar.
- A3 — no passo 1, o membro está no `web-app`: o endereço muda para o da tela interna (`RN-APP-NAV-010`), e recarregar a página reabre a mesma tela.

**Pós-condições**
- O membro está na tela anterior do mesmo destino.

### FL-APP-NAV-04 — Personalizar a navegação

- Ator principal: membro.
- Requisitos: RF-APP-NAV-010; atalhos do Início: RF-INI-ATALHO-002.
- Pré-condições: membro com sessão.
- Gatilho: o membro toca em "Personalizar navegação" (em "Mais" ou nas preferências do próprio perfil) (decidido em 2026-12-10, APP-P-07).

**Caminho feliz**
1. O app mostra os destinos na ordem atual, com o Início fixo no topo, e indica quais cabem na barra e quais vão para "Mais".
2. O membro arrasta os destinos para a nova ordem.
3. Na mesma tela, o membro escolhe os atalhos do Início (`RN-INI-ATALHO-001`).
4. O membro salva.
5. A navegação e o Início passam a usar a nova configuração, neste e nos outros aparelhos dele.

**Caminhos alternativos**
- A1 — no passo 2, o membro toca em "Restaurar padrão" e confirma: volta à ordem padrão (`RN-APP-NAV-001`) e aos atalhos padrão.
- A2 — no passo 4, o membro sai sem salvar: nada muda.

**Erros**
- E1 — no passo 4, sem conexão: a configuração vale neste aparelho e é enviada quando a conexão voltar (ADR-0042); se outro aparelho tiver salvo depois, vale a mais recente.

**Pós-condições**
- A ordem e os atalhos são os do membro, em todos os aparelhos dele.
