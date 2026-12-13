---
id: FL-IA-LIMITES
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites]
afeta: [api-agente, app-android, app-ios, web-app]
atualizado: 2026-12-07
---

# fluxos — confirmacoes-e-limites

### FL-IA-LIMITES-01 — Ação com confirmação

- Ator principal: usuário do chat.
- Requisitos: RF-IA-LIMITES-004, -005, -008.
- Pré-condições: o assistente escolheu uma ferramenta com confirmação simples ou reforçada, visível para o usuário.

**Caminho feliz**
1. O assistente monta o resumo da ação com os parâmetros finais (e o impacto, se reforçada).
2. O app mostra o resumo e os botões.
3. O usuário toca em "Confirmar" (ou no botão destrutivo).
4. O assistente chama a ferramenta em nome do usuário, com os mesmos parâmetros resumidos.
5. O serviço autoriza e executa.
6. O registro de auditoria guarda a ação e a confirmação.
7. O assistente responde com o resultado.

**Caminhos alternativos**
- A1 — no passo 3, o usuário toca em "Cancelar": nada é executado; o assistente confirma que não fez a ação.
- A2 — no passo 3, o usuário escreve em vez de tocar: o assistente lembra que é preciso tocar no botão (decidido em 2026-12-07, PQ-040).
- A3 — no passo 3, o usuário pede para mudar algo ("na verdade, só o Pedro"): o resumo é refeito e volta ao passo 2.
- A4 — antes do passo 3, passam 5 minutos ou chega outro pedido: a confirmação expira (decidido em 2026-12-07, PQ-040).

**Erros**
- E1 — no passo 5, o serviço recusa (permissão mudou, regra de negócio): nada é alterado; o assistente explica; auditoria registra a recusa.
- E2 — no passo 5, erro técnico: `RF-IA-CONVERSA-008`; auditoria registra o erro.

### FL-IA-LIMITES-02 — Pedido sem permissão

- Ator principal: usuário do chat.
- Requisitos: RF-IA-LIMITES-001 a -003, -006, -007.

**Caminho feliz**
1. O usuário pede uma ação que a matriz de permissões não concede a ele.
2. Como a ferramenta não está entre as visíveis, o assistente não a chama.
3. O assistente explica que o usuário não pode fazer isso e, quando útil, quem pode (ex.: "os administradores da família").

**Caminhos alternativos**
- A1 — no passo 2, a ferramenta está visível, mas o membro-alvo não é permitido (ex.: outro dependente, para quem fala pela conta vinculada de um dependente; todo adulto ativo é responsável pelos dependentes, `RN-IDF-MEMBRO-004`): o assistente não chama a ferramenta e explica.
- A2 — a ferramenta foi chamada e o serviço recusou: segue `FL-IA-LIMITES-01`, E1.
