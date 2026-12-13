---
id: ADR-0061
status: aprovado
deriva_de: [01-requisitos-funcionais/05-backoffice (RF-BKO-API-001 a -009, RF-BKO-CATBASE-002 a -004, -007, RF-BKO-ACAO-*, RF-BKO-AUDIT-001; BKO-P-15, BKO-P-21), 98-prompt/2026-12-13-007-backoffice-v1.md, ADR-0003, ADR-0015, ADR-0018, ADR-0019, ADR-0020, ADR-0033, ADR-0046, ADR-0060, 03-arquitetura/01-sistema/03-cqrs-e-eventos (seção 2.2)]
afeta: [servico-identidade-familia, servico-alimentacao, servico-saude, web-admin-app, mcp-backoffice, codigo/contratos, codigo/infra]
atualizado: 2026-12-13
aprovado_em: 2026-12-13   # revisão holística (05-backoffice)
---

# ADR-0061 — API de gestão: contrato administrativo único, espelho dos comandos do app e lotes assíncronos

## Contexto

- O pedido de 2026-12-13 cria a "integração via API, para gerir dados dos membros, como cardápio, receitas, etc." e as "alterações em bulk das informações do sistema como catálogo de alimentos", e exige que o MCP faça tudo o que o backoffice faz.
- A convenção das rotas administrativas já existe (catálogo CQRS §2.2: `admin.<domínio>/api/<serviço>/v<major>/{queries,commands}/Admin<Nome>`, HTTP API separada com o autorizador do pool do backoffice), mas nenhum contrato administrativo foi publicado.
- Os dados das famílias têm regras ricas nos serviços (recálculo de receitas, cardápio aprovado, restrições, metas). Reescrevê-las para o backoffice duplicaria regras e divergiria com o tempo.
- O catálogo base é uma tabela versionada do `servico-alimentacao` (ADR-0046) com dezenas de milhares de itens; uma alteração de milhares de linhas não cabe numa chamada síncrona de Lambda nem em 29 s do API Gateway.

## Decisão

1. **Contrato administrativo único.** Toda operação do backoffice é um command ou query `Admin<Nome>` publicado no catálogo CQRS (seção nova "catálogo administrativo" por serviço) e com JSON Schema em `codigo/contratos/<serviço>/admin/`. É a única fonte das operações: o `web-admin-app` e o `mcp-backoffice` só chamam essas rotas; o documento OpenAPI (`/api/docs`, só para operadores autenticados) e as ferramentas MCP (ADR-0062) são **gerados** desses schemas.
2. **Espelho administrativo dos comandos do app.** Para cada command ou query pública que o backoffice usa (cardápio, receitas, alimentos da família, metas, restrições, treinos, objetivos, convites, membros, exclusão de conta), o serviço expõe `Admin<Nome>` com o mesmo corpo mais `target` (`familyId`, `memberId`) e `reason`. O handler administrativo chama o **mesmo caso de uso** da aplicação, trocando só a política de autorização: em vez de "membro da família com o papel X", "operador com o papel Y e motivo válido" (`RN-BKO-API-002`). Validações, recálculos, eventos e projeções são os mesmos.
3. **Autor e envelope.** O envelope de comando e de evento (ADR-0018) ganha `actor.type = operator` (substitui o `actor.type = admin` da proposta anterior, que confundia com o papel `admin` da família), `actor.operatorId`, `actor.channel` (`web`, `api`, `mcp`) e `actor.clientId`. As projeções lidas pelo app mostram "Equipe My Family Pal" quando `actor.type = operator`.
4. **Dado sensível.** Uma projeção administrativa por serviço marca os campos sensíveis (`RN-BKO-VISAO-005`); a query administrativa devolve `{"hidden": true}` nesses campos, a não ser que exista uma revelação ativa (operador, membro, até 30 minutos) registrada por `CMD-AdminRevealSensitiveData` no `servico-identidade-familia` e consultada pelos outros serviços num cache curto. Comandos que alteram dado sensível exigem a revelação ativa.
5. **Motivo, idempotência e limites.** `reason` obrigatório em toda operação sobre uma família; `Idempotency-Key` em todo command (24 h, ADR-0033); limite de 20 chamadas/s e 10.000/dia por operador no estágio da HTTP API administrativa (por `sub`); erros RFC 9457 com código estável.
6. **Lotes assíncronos (catálogo base e sugestões).**
   - `CMD-AdminSubmitCatalogBatch` grava o arquivo (CSV ou JSON Lines, até 10.000 linhas) num bucket S3 privado de lotes (URL pré-assinada de envio para arquivos grandes) e dispara a validação.
   - A validação roda em Lambda acionada por fila (SQS), em fatias, e grava a **prévia** (resultado por linha, antes e depois, versão de cada item lida) numa tabela de lotes; a prévia vence em 24 h.
   - `CMD-AdminApplyCatalogBatch` aplica só pelo id da prévia, em fatias pela fila, com escrita condicional na versão do item lida na prévia (item alterado depois é rejeitado); cada item alterado gera a nova versão e o evento normal do catálogo; o relatório final vai para o S3.
   - `CMD-AdminUndoCatalogBatch` gera um lote inverso a partir das versões anteriores guardadas (até 30 dias).
   - `QRY-AdminGetCatalogBatch` devolve estado, andamento e o link do relatório.
7. **Auditoria.** Todo handler administrativo emite o evento de auditoria (`RN-BKO-AUDIT-002`) para o armazenamento imutável da conta de segurança (RNF-OBS-007), inclusive as recusas; logs operacionais seguem o ADR-0014 (sem termo de busca, sem valor sensível).
8. **Parâmetros de uso do assistente** (acréscimo de 2026-12-13, pedido da r01 do módulo 04, IA-P-17). O teto mensal por família, as exceções por família e os limites por pedido são **dados do `api-agente`** (ele os lê e aplica; ADR-0063 do módulo 04, §7). A API de gestão expõe `QRY-AdminGetAssistantUsageSettings`, `CMD-AdminSetAssistantMonthlyCap`, `CMD-AdminSetFamilyAssistantCapException`, `CMD-AdminRemoveFamilyAssistantCapException`, `CMD-AdminSetAssistantRequestLimits`, `QRY-AdminGetAssistantUsage` e `QRY-AdminListAssistantSettingChanges` como rotas administrativas do `api-agente` na API administrativa, com o mesmo envelope, motivo e auditoria dos outros serviços. O agente lê os valores com cache de até 1 minuto e cai no padrão do repositório se o valor gravado estiver fora da faixa. O consumo por família é uma projeção dos eventos `turn.completed` e `turn.limited`. Onde os valores ficam guardados (tabela do agente ou serviço de configuração) é escolha do `api-agente`.
9. **Versão.** Mudança incompatível cria `v2` no caminho; a `v1` continua por 90 dias com o cabeçalho `Deprecation`.

## Alternativas consideradas

- **Backoffice com banco ou serviço próprio que escreve nas tabelas dos serviços:** viola a fronteira CQRS (cada serviço é dono das suas tabelas) e pularia regras. Rejeitado.
- **Aceitar o token do backoffice na API pública:** um só conjunto de rotas, mas mistura emissores no autorizador público e abre caminho para um bug de autorização expor dados de todas as famílias. Rejeitado (mantém o ADR-0015).
- **Lote síncrono:** simples, mas estoura o tempo do API Gateway com poucos milhares de linhas e não tem prévia. Rejeitado.
- **Step Functions para os lotes:** visibilidade melhor, custo e mais uma peça; a fila com fatias resolve na escala de 10.000 linhas. Pode ser revisto.

## Consequências

- (+) Uma operação nova no backoffice aparece nos três canais sem escrever código de canal (OpenAPI e MCP gerados).
- (+) As regras do domínio continuam num lugar só.
- (−) Cada serviço ganha uma segunda política de autorização e um conjunto de rotas `admin-*`; os testes de autorização dobram.
- (−) O envelope muda (`actor.type = operator`, canal): os contratos já publicados ganham campos opcionais.
- (−) Revelação de dado sensível consultada entre serviços (cache curto) é mais uma dependência do `servico-identidade-familia`.

## Perguntas em aberto

1. O espelho administrativo é escrito por serviço ou gerado a partir dos schemas públicos com uma marca `x-admin-mirror: true`?
2. Retenção do bucket de lotes: 30 dias (o mesmo prazo do desfazer)?
