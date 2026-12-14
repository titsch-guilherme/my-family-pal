---
id: ADR-0069
status: aprovado
aprovado_em: 2026-12-14   # responsável, no chat do projeto: "Pode aprovar os 3" (2026-12-14 01:23 UTC), sobre os pontos 1 a 3 do catálogo administrativo; DEC-182
deriva_de: [ADR-0061, 03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md (pontos decididos 1 a 3), DEC-181, DEC-182]
relaciona: [ADR-0060, ADR-0062]
afeta: [web-admin-app, mcp-backoffice, servicos-cqrs, codigo/contratos, codigo/infra]
atualizado: 2026-12-14
---

# ADR-0069 — Catálogo administrativo único, funções próprias do backoffice e espelho gerado

## Contexto

O [ADR-0061](0061-api-de-gestao-contrato-unico-espelho-administrativo-e-lotes.md) (aprovado) define a API de gestão do backoffice. Ao escrever o [catálogo administrativo](../03-cqrs-e-eventos/catalogo-administrativo.md) (PR 83), três detalhes ficaram em aberto:

- onde fica a "seção nova 'catálogo administrativo' por serviço" do item 1;
- quem é dono das operações que não pertencem a nenhum serviço de domínio (operadores, clientes conectados e trilha de auditoria);
- a pergunta em aberto 1: se o espelho administrativo é escrito por serviço ou gerado.

Um ADR aprovado não é editado, então este ADR complementa o 0061 sem substituí-lo.

## Decisão

1. **Um arquivo só para o catálogo administrativo.** Os contratos `Admin<Nome>` de todos os serviços ficam em `03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md`, com uma seção por serviço. Os catálogos de cada serviço não ganham seção administrativa.
2. **Funções próprias do backoffice.** Operadores, clientes conectados e trilha de auditoria ficam em funções próprias da HTTP API administrativa, sob `/api/backoffice/v1/...` (slug `backoffice`; schemas em `codigo/contratos/backoffice/admin/`). Essas funções leem e escrevem só o pool do backoffice (Cognito) e o armazenamento de auditoria da conta de segurança, nunca tabelas de serviços. A alternativa que o ADR-0061 rejeitou, um backoffice com banco que escreve nas tabelas dos serviços, continua rejeitada.
3. **Espelho gerado.** Responde à pergunta em aberto 1 do ADR-0061. O espelho administrativo é **gerado** a partir do schema público por `codigo/contratos/_ferramentas/admin_contracts.py`: o gerador copia o corpo (ou os parâmetros e o resultado) e acrescenta `reason` e a confirmação, com `x-contract.mirrorOf`. O `check` do gerador falha quando o contrato público muda e o espelho não foi regerado.

O enforcement do `confirmationId` em todos os canais (DEC-181) também está no catálogo, mas é regra do contrato, não deste ADR.

## Alternativas consideradas

- **Seção administrativa em cada catálogo de serviço:** segue a letra do ADR-0061, mas reabre catálogos já aprovados e espalha regras comuns por cinco arquivos. Rejeitada.
- **Operadores e trilha dentro do `servico-identidade-familia`:** mistura a identidade das famílias com a dos operadores, que o ADR-0060 separa. Rejeitada.
- **Espelho escrito à mão por serviço:** diverge do contrato público sem aviso. Rejeitada.

## Consequências

- (+) Um lugar só para as regras comuns, as tabelas e os códigos de erro da API de gestão.
- (+) Uma mudança num contrato público aparece no `check` antes de o espelho ficar diferente.
- (−) As tabelas do catálogo e a coluna "Contratos" das linhas `RF-BKO-*` da matriz só mudam pelo gerador: editar à mão é defeito.
- (−) O slug `backoffice` é uma peça a mais na HTTP API administrativa (funções, permissões no pool e na conta de segurança).
