---
id: CAP-BKO-USOIA
status: proposto
deriva_de: [01-requisitos-funcionais/05-backoffice, 10-revisoes-de-requisitos/04-assistente-ia (r01, IA-P-17 e IA-P-25)]
afeta: [web-admin-app, mcp-backoffice, api-agente]
atualizado: 2026-12-13
---

# uso-do-assistente

## Resumo

Onde a equipe controla quanto o assistente da família pode consumir: o **teto mensal de uso por família** (valor padrão e exceção para uma família), os **limites por pedido** do agente (ADR-0063) e o **consumo de cada família** no mês. Nasceu do pedido do responsável na revisão r01 do módulo 04 (IA-P-17): "esse consumo seja configurável no backoffice". O que a pessoa vê ao atingir o teto continua definido no `RF-IA-CONVERSA-012` e não muda aqui.

## Atores

Administrador da plataforma (altera); Suporte e Leitura (consultam) [sugestão BKO-P-25].

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-BKO-USOIA-001 | Ver os parâmetros de uso do assistente em vigor | IA-P-17; ADR-0063 §7 | proposto |
| RF-BKO-USOIA-002 | Alterar o teto mensal padrão por família | IA-P-17 (pedido do responsável na r01 do 04); RNF-CUSTOS-006 | proposto |
| RF-BKO-USOIA-003 | Definir uma exceção de teto para uma família | IA-P-17 | proposto |
| RF-BKO-USOIA-004 | Alterar os limites por pedido do agente | IA-P-25; ADR-0063 | proposto |
| RF-BKO-USOIA-005 | Ver o consumo do assistente por família | IA-P-17; sinais `SIN-IA-14` e `SIN-IA-15` | proposto |
| RF-BKO-USOIA-006 | Histórico das mudanças de parâmetro e volta ao valor anterior | IA-P-17 ("com registro de quem mudou") | proposto |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Módulo 04: `RF-IA-CONVERSA-012` (assistente indisponível ao atingir o teto), `RF-IA-LIMITES-015` (corte por limite de passos), IA-P-17, IA-P-25.
- RNF: RNF-CUSTOS-006 (meta USD 1,00 e teto USD 3,00 por família ativa por mês, configurável), RNF-AGENTE-CUSTOS-001.
- Arquitetura: ADR-0063 (limites por pedido como parâmetros do `api-agente`, §7), ADR-0061 (a alteração passa pela API de gestão), ADR-0053 e `06-qualidade/avaliacao-do-assistente/sinais.json` (sinais).
- Fora da v1: o painel completo de monitoramento do assistente com os 16 sinais (`BL-BKO-01`, BKO-P-24).
