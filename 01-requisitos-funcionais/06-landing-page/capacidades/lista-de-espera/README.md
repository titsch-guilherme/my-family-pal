---
id: CAP-LND-ESPERA
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page, 00-visao/roadmap, 08-governanca/backlog]
afeta: [landing-page]
atualizado: 2026-12-08
---

# lista-de-espera

> **Decidido em 2026-12-08 (LND-P-01, PQ-009):** a landing é publicada **antes** de o app estar nas lojas, no modo lista de espera, e é o primeiro artefato do produto a ser lançado. A inscrição confirmada **não tem data de vencimento** (fica até a pessoa sair da lista); o armazenamento segue a arquitetura vigente ([ADR-0037](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md)); o **aviso de lançamento** será definido por um requisito futuro (PQ-238).

## Resumo

No **modo lista de espera**, a landing mostra uma inscrição por e-mail no lugar dos selos das lojas. Quem se inscreve confirma o e-mail e pode sair da lista a qualquer momento; a inscrição confirmada fica guardada sem prazo de vencimento. O aviso de lançamento e o que acontece com a lista depois dele ficam para um requisito futuro (PQ-238). A troca entre o modo lista de espera e o modo lançamento é feita pela equipe do produto, sem mudar o restante do conteúdo.

A capacidade cria a primeira coleta de dado pessoal da landing e a segunda chamada à API (hoje a única é a prévia do convite, `RNF-LANDING-ESCAL-001`). O e-mail fica no `servico-lista-de-espera` (DynamoDB, envio pelo Amazon SES), conforme o ADR-0037 aprovado e a decisão da PQ-232 (ver Relações).

## Atores

Visitante, pessoa na lista de espera, equipe do produto.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-LND-ESPERA-001 | Modo lista de espera no lugar dos selos das lojas | (decidido em 2026-12-08, LND-P-01) | proposto |
| RF-LND-ESPERA-002 | Inscrever o e-mail | (decidido em 2026-12-08, LND-P-01) | proposto |
| RF-LND-ESPERA-003 | Informar o uso do e-mail e registrar o consentimento | (decidido em 2026-12-08, LND-P-01); `RNF-PRIV-004` | proposto |
| RF-LND-ESPERA-004 | Confirmar o e-mail | (decidido em 2026-12-08, LND-P-01) | proposto |
| RF-LND-ESPERA-005 | Sair da lista | (decidido em 2026-12-08, LND-P-01); `RNF-PRIV-006` | proposto |
| RF-LND-ESPERA-006 | Fim do modo lista de espera e retenção da inscrição | (decidido em 2026-12-08, LND-P-01); `RNF-PRIV-007` | proposto |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: estado "lista de espera" do hero e da chamada final em `05-design/telas/2-em-revisao/landing-page/LandingInicio/` (e da chamada final de `LandingRecursos`); caminho alternativo do fluxo `05-design/fluxos/2-em-revisao/landing-page/01-visitante-ate-o-app/`.
- RNF: `RNF-PRIV-001` (inventário), `RNF-PRIV-004` (minimização), `RNF-PRIV-006` (exclusão), `RNF-PRIV-007` (retenção), `RNF-PRIV-016` (COPPA), `RNF-LANDING-PRIV-001`, `RNF-LANDING-ESCAL-001` (a landing deixa de ter uma única chamada à API).
- Arquitetura: [ADR-0037](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md) (aprovado em 2026-12-08): serviço próprio, `servico-lista-de-espera`, com DynamoDB e envio pelo Amazon SES; PQ-009 e PQ-232 decididas. Contratos propostos em [`catalogo-lista-de-espera.md`](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-lista-de-espera.md) (`CMD-JoinWaitlist`, `CMD-ConfirmWaitlistEmail`, `CMD-LeaveWaitlist`, `CMD-StartWaitlistLaunchNotice` e eventos `EVT-Waitlist*`), schemas em `codigo/contratos/waitlist/`. `CMD-StartWaitlistLaunchNotice` e os eventos `EVT-WaitlistLaunchNotice*` ficam reservados para o requisito futuro do aviso de lançamento (PQ-238) e não são implementados agora.
- Validação: `06-qualidade/validacoes/06-landing-page/lista-de-espera/`.
