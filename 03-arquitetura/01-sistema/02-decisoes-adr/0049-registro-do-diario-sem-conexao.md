---
id: ADR-0049
status: rejeitado
deriva_de: [ADR-0042, ADR-0038, 01-requisitos-funcionais/02-alimentacao (RF-ALI-DIARIO-003, -006, -008, -017; RN-ALI-DIARIO-019; ALI-P-36)]
afeta: [app-android, app-ios, servico-alimentacao, codigo/contratos/nutrition]
atualizado: 2026-12-12
---

# ADR-0049 — Registro no próprio diário sem conexão (exceção ao ADR-0042)

> **Rejeitado em 2026-12-12** pelo responsável na revisão r01 do módulo 02 (ALI-P-36): "ações são online first, offline first é apenas leitura". O diário segue o ADR-0042 sem exceção: sem conexão, só leitura (`RN-ALI-DIARIO-019`). O texto abaixo fica como registro da proposta.

## Contexto

- O ADR-0042 (aprovado) diz que ações exigem conexão, com exceções que precisam de requisito no módulo dono e de um ADR.
- Registrar o que se comeu acontece em restaurante, viagem e metrô; pedir para "tentar quando estiver online" faz a pessoa esquecer o registro.
- O diário é do membro: um registro offline não muda dado de outra pessoa nem da família.

## Decisão

1. **Exceção nova ao ADR-0042, só nos apps mobile:** registrar, editar e remover itens do **próprio** diário (e do diário de um dependente pelo responsável no mesmo aparelho) funciona sem conexão, desde que o alimento ou a receita já esteja no cache do aparelho (recentes, favoritos, buscados no dia) ou seja calorias rápidas (`RN-ALI-DIARIO-019`).
2. **Fila de envio do ADR-0038:** cada registro tem `entryId` (ULID) gerado no aparelho; o envio é idempotente pelo `entryId` e pelo `Idempotency-Key`. O app mostra o item com a marca "Aguardando conexão".
3. **Valores:** calculados no aparelho com o módulo `nutrition-math` (ADR-0047) e confirmados pelo serviço; se o serviço calcular diferente (alimento mudou), vale o do serviço e o item é atualizado sem aviso.
4. **Fora da exceção:** diário de outro adulto, "Comi o planejado" (precisa do cardápio atual), copiar refeição de outro dia, cadastro de alimento e tudo o que é da família seguem online first.
5. **Web-app:** sem fila (o `web-app` não persiste dado sensível no navegador, ADR-0038).
6. **Conflito:** editar um registro que outro aparelho removeu é descartado com o aviso "Este registro foi removido em outro aparelho."

## Alternativas consideradas

- **Manter online first:** mais simples, mas o caso principal do diário falha.
- **Offline também na web:** exigiria guardar dado de saúde no navegador.

## Consequências

- **Positivas:** o registro nunca se perde por falta de rede.
- **Negativas:** o cálculo no aparelho precisa estar igual ao do serviço (testes compartilhados); a fila precisa de tela de pendentes.

## Perguntas em aberto

1. Depende da decisão ALI-P-36 (registro sem conexão). Se a resposta for não, este ADR é rejeitado e o diário segue o ADR-0042.
