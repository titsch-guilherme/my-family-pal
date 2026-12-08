---
id: CAP-IDF-CONVITE
status: proposto   # aprovada na r01 (2026-12-08) e alterada depois (retrabalho da r01); volta na r02
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app, landing-page, api-agente, servico-identidade-familia]
atualizado: 2026-12-08
---

# convites

## Resumo

Um administrador traz um adulto para a família informando **apenas o nome** (com a caixa "É dependente" desmarcada). O app gera um **link de convite** e abre a **folha de compartilhamento nativa** do sistema: quem convida escolhe ali o canal (WhatsApp, SMS, e-mail ou qualquer outro app). O app não escolhe canal e não envia mensagens. O convidado abre o link, vê o convite e aceita entrando com a conta Google. O mesmo mecanismo vincula uma conta Google a um perfil de dependente (convite de vínculo).

Dependentes sem conta **não** recebem convite: são adicionados direto (ver `cadastro-de-membros`, `RF-IDF-MEMBRO-001`).

## Atores

Administrador (quem convida), convidado, responsável pelo dependente (convite de vínculo), assistente.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-IDF-CONVITE-001 | Adicionar membro: nome e "É dependente" (com aviso ao marcar, `RF-IDF-MEMBRO-001`) | pedido (iteração 3), protótipo `Convite`; (decidido em 2026-12-07, PQ-051) | rascunho |
| RF-IDF-CONVITE-002 | Compartilhar convite pela folha nativa | pedido (iteração 3), protótipo `Compartilhar` | proposto |
| RF-IDF-CONVITE-003 | Membro pendente após compartilhar | protótipo `Familia` | rascunho |
| RF-IDF-CONVITE-004 | Abertura do link (app instalado ou não) | protótipo; (decidido em 2026-12-07, PQ-021) | rascunho |
| RF-IDF-CONVITE-005 | Validade e uso único do convite | (decidido em 2026-12-07, PQ-020) | aprovado |
| RF-IDF-CONVITE-006 | Compartilhar de novo um convite pendente | derivado de RF-IDF-CONVITE-003 | aprovado |
| RF-IDF-CONVITE-007 | Cancelar convite pendente | derivado de RF-IDF-CONVITE-003 | aprovado |
| RF-IDF-CONVITE-008 | Gerar novo convite após expirar | derivado de RF-IDF-CONVITE-005 | aprovado |
| RF-IDF-CONVITE-009 | Tela de aceite: convite válido | protótipo `AceitarConvite` | proposto |
| RF-IDF-CONVITE-010 | Aceitar convite | protótipo `AceitarConvite` | aprovado |
| RF-IDF-CONVITE-011 | Convite indisponível (expirado, usado, cancelado ou inexistente) | protótipo `AceitarConvite` | proposto |
| RF-IDF-CONVITE-012 | Convidado já é membro desta família | derivado | aprovado |
| RF-IDF-CONVITE-013 | Convidado já é membro de outra família | (decidido em 2026-12-07, PQ-023) | aprovado |
| RF-IDF-CONVITE-014 | Convite de vínculo de conta Google a perfil de dependente | protótipo `Dependente` | proposto |
| RF-IDF-CONVITE-015 | Compartilhar convite no web-app | (decidido em 2026-12-08, PQ-035) | rascunho |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: `05-design/telas/identidade-e-familia.md` (`Convite`, `Compartilhar`, `AceitarConvite`, `Familia`, `Dependente`).
- RNF: `02-requisitos-nao-funcionais/01-sistema/seguranca` (token não adivinhável, limite de tentativas), `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade` (dados expostos na tela de aceite, dependentes).
- Arquitetura: `03-arquitetura/01-sistema/07-infraestrutura` (rota `my-family-pal.com/invite/{token}`, `/.well-known/` para App Links e Universal Links), `03-arquitetura/01-sistema/05-seguranca-e-autenticacao`.
