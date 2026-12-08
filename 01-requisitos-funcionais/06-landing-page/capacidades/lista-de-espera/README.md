---
id: CAP-LND-ESPERA
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page, 00-visao/roadmap, 08-governanca/backlog]
afeta: [landing-page]
atualizado: 2026-12-08
---

# lista-de-espera

> **Hipótese.** Esta capacidade só existe se o responsável decidir publicar a landing **antes** de o app estar nas lojas (PQ-009, `VIS-PQ-22`, EP-08 "landing entra no lançamento ou antes (lista de espera)"). Todos os requisitos levam **[sugestão LND-P-01]**. Se a decisão for lançar a landing junto com as lojas, a capacidade fica `obsoleto` e nada dela é implementado.

## Resumo

No **modo lista de espera**, a landing mostra uma inscrição por e-mail no lugar dos selos das lojas. Quem se inscreve confirma o e-mail, recebe um único aviso quando o app for lançado e pode sair da lista a qualquer momento. A troca entre o modo lista de espera e o modo lançamento é feita pela equipe do produto, sem mudar o restante do conteúdo.

A capacidade cria a primeira coleta de dado pessoal da landing e a segunda chamada à API (hoje a única é a prévia do convite, `RNF-LANDING-ESCAL-001`). Onde o e-mail fica, por quanto tempo e por qual contrato é pergunta em aberto (PQ-232) e exige decisão de arquitetura antes da implementação; a proposta está no ADR-0037 (ver Relações).

## Atores

Visitante, pessoa na lista de espera, equipe do produto.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-LND-ESPERA-001 | Modo lista de espera no lugar dos selos das lojas [sugestão LND-P-01] | [sugestão LND-P-01] | aprovado |
| RF-LND-ESPERA-002 | Inscrever o e-mail [sugestão LND-P-01] | [sugestão LND-P-01] | aprovado |
| RF-LND-ESPERA-003 | Informar o uso do e-mail e registrar o consentimento [sugestão LND-P-01] | [sugestão LND-P-01]; `RNF-PRIV-004` | aprovado |
| RF-LND-ESPERA-004 | Confirmar o e-mail [sugestão LND-P-01] | [sugestão LND-P-01] | aprovado |
| RF-LND-ESPERA-005 | Sair da lista [sugestão LND-P-01] | [sugestão LND-P-01]; `RNF-PRIV-006` | aprovado |
| RF-LND-ESPERA-006 | Aviso de lançamento e fim do modo lista de espera [sugestão LND-P-01] | [sugestão LND-P-01]; `RNF-PRIV-007` | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: estado "lista de espera" do hero e da chamada final em `05-design/telas/3-aprovado/landing-page/LandingInicio/` (e da chamada final de `LandingRecursos`); caminho alternativo do fluxo `05-design/fluxos/3-aprovado/landing-page/01-visitante-ate-o-app/`.
- RNF: `RNF-PRIV-001` (inventário), `RNF-PRIV-004` (minimização), `RNF-PRIV-006` (exclusão), `RNF-PRIV-007` (retenção), `RNF-PRIV-016` (COPPA), `RNF-LANDING-PRIV-001`, `RNF-LANDING-ESCAL-001` (a landing deixa de ter uma única chamada à API).
- Arquitetura: **proposta, sem decisão** (PQ-232). [ADR-0037](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md) (`proposto`, condicional à PQ-009) recomenda um serviço próprio e temporário, `servico-lista-de-espera`, com envio pelo Amazon SES. Contratos propostos em [`catalogo-lista-de-espera.md`](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-lista-de-espera.md) (`CMD-JoinWaitlist`, `CMD-ConfirmWaitlistEmail`, `CMD-LeaveWaitlist`, `CMD-StartWaitlistLaunchNotice` e eventos `EVT-Waitlist*`), schemas em `codigo/contratos/waitlist/`. Nada é implementado antes da aprovação do ADR e da decisão da PQ-009.
- Validação: `06-qualidade/validacoes/06-landing-page/lista-de-espera/`.
