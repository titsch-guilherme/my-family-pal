---
id: RN-BKO-AUDIT
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/trilha-de-auditoria]
afeta: [web-admin-app, mcp-backoffice, servicos-cqrs]
atualizado: 2026-12-24
---

# regras-de-negocio — trilha-de-auditoria

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-BKO-AUDIT-001 | **O que é registrado:** login e gestão de operadores (`RN-BKO-ACESSO-009`), busca, abertura de ficha, leitura de dados de membro, revelação de dado sensível, toda ação e todo comando de alteração, envio, aplicação e desfazer de lote, exportação de dados e consulta à própria trilha. Inclusive as tentativas recusadas. | versão de 2026-12-07; RNF-PRIV-013 | RF-BKO-AUDIT-001 |
| RN-BKO-AUDIT-002 | **Campos:** operador, papel, canal (`web`, `api`, `mcp`), cliente (frontend, script, cliente MCP), operação, alvo (usuário, família, membro, item, lote), motivo, resultado (feito, recusado ou não concluído, com o código), data e hora, id de correlação. **Nunca** os valores de dados de saúde ou de dependentes nem o termo de busca completo fora da trilha. | ADR-0014; ADR-0061 | RF-BKO-AUDIT-001 |
| RN-BKO-AUDIT-003 | **Quem consulta:** Administrador da plataforma e Leitura veem tudo; Suporte e Curador veem só as próprias ações. Consultar a trilha também é registrado. A trilha dos operadores de teste só aparece para eles (`RN-BKO-ACESSO-011`). | | RF-BKO-AUDIT-002 |
| RN-BKO-AUDIT-004 | **Imutável:** a trilha fica em armazenamento sem alteração nem exclusão na conta de segurança (RNF-OBS-007); retenção de **2 anos** e depois exclusão automática. | RNF-OBS-007; versão de 2026-12-07 (BKO-P-10 sugeria 12 meses) | RF-BKO-AUDIT-003 |
