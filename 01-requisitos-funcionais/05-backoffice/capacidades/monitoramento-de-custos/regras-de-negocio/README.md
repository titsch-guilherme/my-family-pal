---
id: RN-BKO-CUSTO
status: proposto
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/monitoramento-de-custos]
afeta: [web-admin-app, api-agente, infra]
atualizado: 2026-12-07
---

# regras-de-negocio — monitoramento-de-custos

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-BKO-CUSTO-001 | O custo de nuvem é agrupado por ambiente e por componente, usando as tags de custo (`RNF-CUSTOS-005`); a atualização é diária (`RNF-CUSTOS-011`). | (decidido em 2026-12-07, PQ-038) | RF-BKO-CUSTO-001 |
| RN-BKO-CUSTO-002 | O custo de LLM por família ativa soma tokens de entrada e de saída convertidos em dólar. A meta é US$ 1,00 por família por mês e o teto é US$ 3,00 (`RNF-CUSTOS-006`). | (decidido em 2026-12-07, PQ-038) | RF-BKO-CUSTO-002 |
| RN-BKO-CUSTO-003 | O dashboard mostra famílias só por identificador e valores agregados; não mostra conteúdo de conversas nem dados de saúde ou de dependentes (`RN-BKO-USUARIO-002`). | derivado | RF-BKO-CUSTO-002 |
| RN-BKO-CUSTO-004 | Orçamentos mensais de referência: dev US$ 20 e prod US$ 50 (`RNF-CUSTOS-009`). Os alertas de orçamento pertencem aos RNF (`RNF-CUSTOS-003`); o dashboard apenas exibe a proporção. | (decidido em 2026-12-07, PQ-068) | RF-BKO-CUSTO-003 |
| RN-BKO-CUSTO-005 | Acesso restrito ao Administrador da plataforma [sugestão, depende de `BKO-P-01` (decisão adiada, PQ-063) e `BKO-P-13`]. | sugestão | todos |
