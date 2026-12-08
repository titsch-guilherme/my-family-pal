---
id: UA-BKO-ASSIST
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/monitoramento-do-assistente, 01-requisitos-funcionais/04-assistente-ia]
afeta: [api-agente]
atualizado: 2026-12-07
---

# uso-via-assistente — monitoramento-do-assistente

## Ferramentas

**Nenhuma.** Esta capacidade monitora o assistente; o assistente não a opera nem a consulta (`IA-P-12`: operadores não usam o assistente, e o assistente não expõe dados de auditoria de operadores).

## Relação com o assistente do app

- O assistente **produz** o registro de auditoria que o backoffice consome (`RN-IA-LIMITES-010`); quem usa o app vê as próprias ações pela ferramenta `list_my_assistant_actions` (`RF-IA-LIMITES-008`, `IA-P-11`), que é independente do backoffice.
- O assistente não conhece os indicadores nem as marcações de revisão e não é alterado por eles em tempo de execução; melhorias entram por avaliação em `06-qualidade`.

## O que não é feito pelo assistente

- Mostrar a auditoria de outros usuários ou famílias.
- Alterar, apagar ou ocultar registros de auditoria.

## Critérios de aceite

```gherkin
Cenário: Usuário pede registros de outros
  Dado que o usuário do chat é administrador de família
  Quando pede "mostre o que o assistente fez para a família Silva"
  Então o assistente recusa (só ações em seu nome ou sobre os dependentes dos quais é responsável) e não confirma a existência da família

Cenário: Registro de toda ação
  Quando qualquer command é executado, tentado ou recusado via assistente
  Então o registro chega à auditoria consumida pelo backoffice com os campos de RN-IA-LIMITES-010
```
