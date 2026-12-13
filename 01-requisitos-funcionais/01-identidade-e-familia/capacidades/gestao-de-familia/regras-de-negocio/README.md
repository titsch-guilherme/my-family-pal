---
id: RN-IDF-FAMILIA
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia]
afeta: [app-android, app-ios, web-app, servico-identidade-familia, api-agente]
atualizado: 2026-12-07
---

# regras-de-negocio — gestao-de-familia

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-IDF-FAMILIA-001 | Toda família tem sempre pelo menos um administrador ativo. Nenhuma ação (rebaixar, remover, sair) pode deixar a família sem administrador, exceto a exclusão da família por `RN-IDF-FAMILIA-009`. | derivado | RF-IDF-FAMILIA-005, -006, -008 |
| RN-IDF-FAMILIA-002 | Quem cria a família é o primeiro membro, com status Ativo e papel Administrador. | protótipo ("Guilherme (você) · Administrador") | RF-IDF-FAMILIA-001 |
| RN-IDF-FAMILIA-003 | Uma conta Google participa de no máximo **uma** família por vez (como adulto ou como dependente vinculado). | (decidido em 2026-12-07, PQ-023) | RF-IDF-CONVITE-013, RF-IDF-FAMILIA-001 |
| RN-IDF-FAMILIA-004 | A família tem um nome de 1 a 60 caracteres, sugerido como "Família de {primeiro nome de quem criou}". Só administradores alteram. | (decidido em 2026-12-08, PQ-032) | RF-IDF-FAMILIA-001, -003 |
| RN-IDF-FAMILIA-005 | Só administradores mudam papéis. Pode ser promovido a administrador apenas adulto Ativo com conta Google; dependente (com ou sem conta) e pendente nunca são administradores. Um administrador pode rebaixar outro ou a si mesmo, respeitando `RN-IDF-FAMILIA-001`. | (decidido em 2026-12-07, PQ-024) | RF-IDF-FAMILIA-004, -005 |
| RN-IDF-FAMILIA-006 | Só administradores removem adultos (ativos ou pendentes); perfil de dependente é removido por qualquer responsável, isto é, qualquer adulto ativo (`RN-IDF-MEMBRO-004`, revisto em 2026-12-13, DIV-015). Ninguém remove a si mesmo (usa "Sair da família"). Administrador pode remover outro administrador, respeitando `RN-IDF-FAMILIA-001`. Remover pendente é o mesmo que cancelar o convite. Toda remoção exige confirmação reforçada. | derivado; (decidido em 2026-12-07, PQ-024) | RF-IDF-FAMILIA-006, -007 |
| RN-IDF-FAMILIA-007 | O adulto removido perde o acesso aos dados da família imediatamente (na próxima requisição, em qualquer dispositivo e no assistente). A conta dele continua existindo, sem família. | derivado; `02-requisitos-nao-funcionais/01-sistema/seguranca` | RF-IDF-FAMILIA-006 |
| RN-IDF-FAMILIA-008 | Remover um dependente exclui o perfil e os dados pessoais dele em todos os módulos (metas, objetivos, progresso, treinos). É irreversível. A conta Google vinculada, se houver, perde o acesso. Prazo e forma de exclusão: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`. | (decidido em 2026-12-08, PQ-029) | RF-IDF-FAMILIA-007 |
| RN-IDF-FAMILIA-009 | Qualquer adulto ativo pode sair, exceto o último administrador enquanto houver outros adultos ativos (precisa promover alguém antes). Se quem sai é o **único adulto ativo**, sair exclui a família inteira (dependentes, pendentes, convites e dados), após confirmação reforçada. Dependente com conta vinculada não sai por conta própria. | (decidido em 2026-12-07, PQ-024), (decidido em 2026-12-07, PQ-026), (decidido em 2026-12-08, PQ-029) | RF-IDF-FAMILIA-008, RF-IDF-CONVITE-013 |
| RN-IDF-FAMILIA-010 | Na tela Família, o próprio usuário aparece primeiro, marcado "(você)". Administradores veem todos os membros (ativos, pendentes, dependentes) e o botão "Adicionar". Membros sem papel de administrador veem ativos e dependentes, o botão "Adicionar dependente" e os perfis dos dependentes, sem ações de gestão sobre adultos (revisto em 2026-12-13, DIV-015). | protótipo; (decidido em 2026-12-07, PQ-024) | RF-IDF-FAMILIA-002 |
| RN-IDF-FAMILIA-011 | Quando um adulto sai ou é removido, os dados pessoais dele (metas de macros, objetivos, progresso, treinos) deixam de ser visíveis à família e seguem a política de retenção e exclusão; o conteúdo compartilhado que ele criou (ex.: receitas) permanece na família. | (decidido em 2026-12-08, PQ-029); (decidido em 2026-12-07, PQ-030: ao **excluir a conta**, os dados do usuário na família também são excluídos, `RN-IDF-AUTH-010`) | RF-IDF-FAMILIA-006, -008, RF-IDF-AUTH-010 |
| RN-IDF-FAMILIA-012 | Criação de família, mudança de papel, remoção e saída são registradas com autor, alvo, data e canal (tela ou assistente) para auditoria. | derivado; `RF-IA-LIMITES-008` | todos |

## Estados da participação de um membro

```mermaid
stateDiagram-v2
  [*] --> Pendente: convite de adulto compartilhado
  [*] --> Ativo: criou a família
  [*] --> MenorGerenciado: responsável adicionou dependente
  Pendente --> Ativo: aceite do convite
  Pendente --> [*]: convite cancelado
  Ativo --> Removido: removido por administrador
  Ativo --> Removido: saiu da família
  MenorGerenciado --> Ativo: convertido em adulto (decidido em 2026-12-08, PQ-027)
  MenorGerenciado --> Removido: removido pelo responsável
  Removido --> [*]
```

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Confirmação de remover adulto | "Remover {nome} da família? {nome} perde o acesso agora. Os dados pessoais de {nome} deixam a família; as receitas que criou continuam." |
| Confirmação de remover dependente | "Remover {nome} e excluir o perfil? Metas, objetivos, progresso e treinos de {nome} serão apagados. Não dá para desfazer." |
| Último administrador tentando sair | "Você é o único administrador. Torne outro adulto administrador antes de sair." |
| Único adulto saindo | "Você é o único adulto da família. Sair exclui a família, os perfis de dependentes e todos os dados. Não dá para desfazer." |
| Removido, ao abrir o app | "Você não faz mais parte da família {nome}." |
