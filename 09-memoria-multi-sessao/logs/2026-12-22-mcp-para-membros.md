---
status: ativo
---
# 2026-12-22: MCP para membros (módulos 04 e 05)

- Pedido: MCP também para membros, liberado membro a membro ([prompt](../../98-prompt/2026-12-22-001-mcp-para-membros.md)). Antes, MCP era só do backoffice.
- Decisões do responsável: DEC-940 (operador libera, um a um), DEC-941 (consultar e alterar), DEC-942 (prévia e confirmação; reforçada só no app) e DEC-943 (só adultos).
- Criados: [ADR-0084](../../03-arquitetura/01-sistema/02-decisoes-adr/0084-servidor-mcp-para-membros.md) (proposto), a capacidade `acesso-por-mcp` no 04 (`RF-IA-MCP-001` a `-008`), a `acesso-mcp-de-membros` no 05 (`RF-BKO-MCPMEM-001` a `-003`) e o componente `mcp-membros` (RNF, arquitetura e ficha). A abreviação do componente nos casos de teste é `mcp-mem`.
- Achado: o Cognito aceita CIMD desde 2026-11-19. O ADR-0062 dizia que não havia suporte; ele não foi alterado.
- Correção de passagem: as linhas DEC-651 e DEC-652 estavam sem as colunas "Situação" e "Vida", e o `decisoes.py indice` quebrava. O texto das decisões não mudou.
- Falta: aprovação nas rodadas do 04 e do 05, telas do membro e do operador, contratos e schemas, prova de conceito do login (PQ-424) e validação jurídica (PQ-421). O desenho draw.io do contexto não ganhou o componente.
