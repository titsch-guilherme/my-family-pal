---
id: FL-IA-MCP
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acesso-por-mcp]
afeta: [mcp-membros, servico-identidade-familia]
atualizado: 2026-12-22
---

# fluxos — acesso-por-mcp

### FL-IA-MCP-01 — Da liberação à primeira conexão

- Ator principal: membro adulto. Apoio: operador.
- Requisitos: RF-BKO-MCPMEM-001, RF-IA-MCP-001 a -003, RF-IA-MCP-010.

**Caminho feliz**
1. O operador libera o membro no backoffice, com motivo.
2. O app do membro passa a mostrar a entrada para a tela do MCP.
3. O membro lê o aviso e aceita.
4. Ele copia o endereço e o adiciona ao cliente de IA.
5. O cliente abre o login do My Family Pal no navegador, e o membro entra com a conta do app.
6. O cliente fica conectado e lista as ferramentas do papel do membro.
7. Na primeira vez desse cliente, o Início avisa do pedido. O membro confere o nome e o site e toca em "Permitir".

**Alternativos**
- A1. O membro conecta antes de aceitar o aviso: as chamadas recebem `consent_required` com o caminho da tela.
- A2. O membro não reconhece o pedido e toca em "Recusar" no passo 7: a conexão é encerrada.
- A3. O membro que entrou não foi liberado: as chamadas recebem `access_not_granted`.
- A4. O membro não responde em 15 minutos: as chamadas recebem `client_approval_required` com o caminho da tela, até ele permitir.

### FL-IA-MCP-02 — Pedido que muda dados

- Ator principal: membro liberado, num cliente conectado.
- Requisitos: RF-IA-MCP-004 a -006, -008.

**Caminho feliz**
1. O membro pede: "apaga a receita de sopa de legumes".
2. O cliente chama `search_recipes` e depois `delete_recipe`.
3. O servidor confere a liberação e o aceite e devolve a prévia com o id de confirmação.
4. O cliente mostra a prévia, e o membro confirma.
5. O cliente chama `delete_recipe` com o id. O serviço confere a permissão e executa.
6. O resultado volta ao cliente, e a ação aparece em "Ações do assistente".

**Alternativos**
- A1. Confirmação reforçada: no passo 3 o servidor responde `open_in_app`, e nada muda.
- A2. Prévia vencida: volta ao passo 2.
- A3. Acesso retirado entre os passos 3 e 5: a segunda chamada recebe `access_not_granted`.
