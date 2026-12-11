---
id: CAP-INI-RESUMO
status: aprovado
aprovado_em: 2026-12-10   # revisão r02
deriva_de: [01-requisitos-funcionais/07-inicio, 05-design/_arquivo/0-prototipo-inicial/Main.dc.html]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-11
---

# resumo-do-dia

## Resumo

O resumo do dia é o conteúdo do Início: saudação, a pilha de avisos que pedem ação, a próxima refeição da família, o próximo treino de quem está usando e o atalho para o assistente. Cada cartão vem de um módulo dono e leva à tela dele; o Início não decide nada sobre cardápio, treino ou convite. Origem: protótipo inicial arquivado [`Main.dc.html`](../../../../05-design/_arquivo/0-prototipo-inicial/Main.dc.html) ("Boa tarde, Guilherme"; "O rascunho do cardápio está pronto para você revisar"; "Próxima refeição · Jantar 19:30"; "Próximo treino · Amanhã 18:00"; "Peça algo ao assistente…").

## Atores

Membro adulto.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-INI-RESUMO-001 | Saudação com o nome e a data | protótipo `Main`; saudação pelo horário local: revisão r02; avatar: (decidido em 2026-12-10, INI-P-06) | proposto |
| RF-INI-RESUMO-002 | Pilha de avisos que pedem ação | protótipo `Main` (cardápio em rascunho); revisão r01 (decidido em 2026-12-10, INI-P-02); (decidido em 2026-12-10, INI-P-07) | aprovado |
| RF-INI-RESUMO-003 | Próxima refeição da família | protótipo `Main`; `RF-ALI-CARDAPIO-011`; revisão r01 (decidido em 2026-12-10, INI-P-03); (decidido em 2026-12-10, INI-P-08) | proposto |
| RF-INI-RESUMO-004 | Próximo treino de quem está usando | protótipo `Main`; `RF-SAU-TREINO-006` | aprovado |
| RF-INI-RESUMO-005 | Atalho para o assistente | protótipo `Main`; `Composer --entry` | aprovado |
| RF-INI-RESUMO-006 | Sem módulos "em breve" no app | protótipo `Main` ("Módulos da família"); (decidido em 2026-12-10, INI-P-04) | aprovado |
| RF-INI-RESUMO-007 | Carregamento, erro e sem conexão | (decidido em 2026-12-10, INI-P-05); ADR-0042 | aprovado |
| RF-INI-RESUMO-008 | Layout por tamanho de tela | ADR-0028; padrão da InicioDependente (aprovada) | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: protótipo arquivado [`Main.dc.html`](../../../../05-design/_arquivo/0-prototipo-inicial/Main.dc.html); padrão de cartões e colunas da [InicioDependente](../../../../05-design/telas/3-aprovado/identidade-e-familia/InicioDependente/README.md); atalho do assistente no [Composer](../../../../05-design/design-system/componentes/3-aprovado/Composer/README.md) (`--entry`). Falta desenhar a tela do Início do adulto.
- Requisitos ligados: `RF-ALI-CARDAPIO-005`, `RF-ALI-CARDAPIO-011`, `RN-ALI-CARDAPIO-002` (módulo 02); `RF-SAU-TREINO-006`, `RN-SAU-TREINO-005` (módulo 03); `RF-IA-CONVERSA-*` (módulo 04); navegação em `00-compartilhado`.
- RNF: `RNF-DESEMP-001`, `RNF-USAB-007`, `RNF-USAB-010`, `RNF-USAB-011`; dados de saúde → `privacidade-e-conformidade`.
- Validação: `06-qualidade/validacoes/07-inicio/resumo-do-dia/`.
