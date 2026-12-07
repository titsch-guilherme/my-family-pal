---
id: ADR-0020
status: aprovado
deriva_de: [02-requisitos-nao-funcionais/01-sistema/custos, 02-requisitos-nao-funcionais/01-sistema/escalabilidade, 02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade, ADR-0019]
afeta: [servicos-cqrs, api-agente, codigo/infra]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0020 — Persistência: DynamoDB on-demand, tabelas por serviço, estado atual + outbox, chave por família

## Contexto

- Custo perto de zero sem uso e escala horizontal (decisão do responsável).
- Cada microsserviço é dono dos seus dados; CQRS separa escrita e leitura.
- Multi-tenant por família; dados de saúde e de menores são sensíveis.
- Padrões de acesso conhecidos e centrados na família (listar membros, receitas, cardápio da semana, progresso de um objetivo).

## Decisão

1. **Amazon DynamoDB em modo on-demand** como banco padrão.
2. **Tabelas por serviço e por lado**: `mfp-<env>-<servico>-write` (estado atual + outbox + idempotência) e `mfp-<env>-<servico>-read` (projeções); modelagem single-table em cada uma. Nenhum serviço lê a tabela de outro.
3. **Estado atual + eventos de saída (outbox)**, não event sourcing.
4. **Chave de partição iniciada pela família** (`FAMILY#<familyId>`) em todo item de domínio; repositório exige `familyId` autorizado.
5. PITR ligado nas tabelas de escrita; CMK do KMS nas tabelas com dados sensíveis; TTL para outbox, idempotência, convites e conversas.
6. Aurora Serverless v2 só por ADR específico quando houver necessidade relacional comprovada.

Detalhes: `03-arquitetura/01-sistema/04-dados/README.md`.

## Alternativas consideradas

| Opção | Prós | Contras |
|---|---|---|
| Aurora Serverless v2 (PostgreSQL) | SQL, joins, transações ricas | Capacidade mínima cobrada (custo fixo mesmo com escala reduzida), VPC obrigatória, conexões a partir de Lambda |
| Uma tabela única para todos os serviços | Menos recursos | Acopla serviços; IAM por serviço mais difícil |
| Event sourcing | Auditoria completa, replay nativo | Complexidade de snapshots, versionamento de eventos como fonte da verdade; desproporcional ao domínio atual |
| Projeções lidas da mesma tabela via GSI | Menos recursos e latência | Mistura lados do CQRS e dificulta otimizar leitura independentemente |

## Consequências

- (+) Custo por requisição; zero sem uso (além de armazenamento); escala automática.
- (+) Isolamento por família explícito na chave; exclusão por família simples (consulta por `PK`).
- (−) Modelagem orientada a padrões de acesso: novas consultas podem exigir GSI ou nova projeção.
- (−) Sem consultas ad hoc; relatórios do backoffice precisam de projeções próprias ou exportação (ex.: exportação para S3 + Athena) — avaliar quando houver requisito.
- Componentes: cada serviço define suas chaves e GSIs no próprio README de arquitetura; IaC padroniza tabelas, PITR, KMS, TTL e streams.
