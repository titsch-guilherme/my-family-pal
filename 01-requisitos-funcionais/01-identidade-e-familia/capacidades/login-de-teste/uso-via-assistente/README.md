---
id: UA-IDF-TESTE
status: proposto
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/login-de-teste, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-13
---

# uso-via-assistente — login-de-teste

## Ferramentas

Nenhuma. A capacidade é infraestrutura de teste e não é funcionalidade do produto: `CMD-CreateTestAccount`, `CMD-DeleteTestAccount` e `QRY-GetFeatureFlags` **não** entram no catálogo de ferramentas do assistente.

## Permissões e limites

- O assistente não cria, não apaga e não entra com contas de teste, e não responde perguntas sobre a chave de teste.
- Uma conta de teste que conversa com o assistente em dev é tratada como qualquer conta (`RN-IDF-TESTE-005`): mesmas ferramentas e permissões do papel dela.
