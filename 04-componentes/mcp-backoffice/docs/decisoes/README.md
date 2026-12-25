---
id: COMP-mcp-backoffice-decisoes
status: rascunho
deriva_de: [04-componentes/mcp-backoffice]
afeta: [mcp-backoffice]
atualizado: 2026-12-24
---

# Decisões locais — mcp-backoffice

| Decisão | Motivo |
|---|---|
| Servidor sem tabela própria de confirmações (DEC-1461) | A API de gestão já guarda e gasta o `confirmationId` em todos os canais; uma segunda cópia poderia discordar dela |
| SDK oficial do MCP, no nível do protocolo (`Server`), e não o registro de ferramentas de alto nível | As entradas e saídas já são JSON Schema nos contratos; o registro de alto nível pediria convertê-las para outra forma |
| Resposta com `kind`, `notice` e `data` | `data` é a resposta do contrato sem mudança; `notice` marca os textos como conteúdo de usuário (`RN-BKO-MCP-008`) |
| Chave de idempotência derivada do `confirmationId` | Repetir a confirmação depois de uma falha de rede encontra a primeira resposta e não executa duas vezes |
