---
id: ADR-0088
status: aprovado
deriva_de: [98-prompt/2026-12-24-001-tarefas-e-calendario.md, 01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/agendas-externas, ADR-0086, ADR-0015, ADR-0041]
afeta: [servico-tarefas-e-calendario, app-android, app-ios, web-app, codigo/infra, 03-arquitetura/01-sistema/06-integracoes]
atualizado: 2026-12-24
aprovado_em: 2026-12-24   # revisão holística (08-tarefas-e-calendario)
---

# ADR-0088 — Agendas externas somente leitura, por conta Google e por link

## Contexto

- As famílias já têm agendas em outros lugares. `VIS-PQ-05` pergunta se elas entram. O pedido de 2026-12-24 traz como referência Google, iCloud, Outlook, link e feriados.
- O login do app já usa o Google (ADR-0015), mas com escopos de identidade. Ler agendas pede escopos **sensíveis**, com verificação própria do Google: página de privacidade no mesmo domínio, vídeo de demonstração e justificativa. O Google informa até cerca de 10 dias, e até lá há um limite de usuários e um aviso na tela.
- iCloud não tem API de agenda para terceiros além do CalDAV. O caminho com senha específica de app faria o serviço guardar uma credencial de conta Apple. Outlook tem API própria, com outro cadastro.
- Tanto iCloud quanto Outlook publicam uma agenda por link em iCalendar. O mesmo formato cobre escola, time e feriados.

## Decisão (proposta)

1. **Dois caminhos, só leitura:** conta Google por OAuth e qualquer agenda por link iCalendar. Escrever de volta fica fora.
2. **OAuth separado do login.** Um cliente OAuth próprio, com `calendar.calendarlist.readonly` e `calendar.events.readonly`, código com PKCE e `state` de uso único. A troca do código é feita no serviço; o app nunca vê os tokens. Recusar ou desconectar não afeta o login.
3. **Tokens e links cifrados** com chave KMS própria e contexto de família e conexão, no padrão do ADR-0041. Nunca saem em resposta, log ou evento (`RNF-SEG-016`).
4. **Sincronização incremental do Google:** cada agenda guarda o `syncToken`; resposta 410 apaga a cópia e refaz a carga. Um aviso do Google (canal de notificação) pede a sincronização, e uma verificação periódica cobre avisos perdidos. A validade e a renovação dos canais **serão confirmadas na implementação**.
5. **Links:** verificação a cada 60 minutos com requisição condicional (`ETag`, `Last-Modified`), espaçada quando nada muda. Uma fila com limite por provedor separa isso do tráfego dos apps.
6. **Busca segura de link:** só HTTPS, porta 443, destino público conferido depois de resolver o nome e a cada redirecionamento (até 3), 10 s, 5 MB e 5.000 eventos (`RNF-SEG-017`). A função que busca não tem permissão sobre outras tabelas.
7. **Guardar o mínimo:** de 1 mês atrás a 12 à frente. Em "Só ocupado", o serviço descarta o texto antes de gravar. Convidados e anexos nunca são gravados.
8. **Desconectar apaga:** o acesso é revogado no Google e os eventos saem em até 24 horas (`RNF-PRIV-018`). Saída da família e exclusão de conta fazem o mesmo.
9. **Uso limitado:** dados do Google servem só para mostrar a agenda à família e responder a quem pergunta ao assistente. Não vão para treino, análise nem para o MCP de membros, até TAR-P-12 ser decidida e a política conferida.

## Alternativas consideradas

| Opção | Motivo |
|---|---|
| Ler a agenda do aparelho (EventKit, Calendar Provider) | Não recomendada como base: só funciona com o celular ligado, não existe no web e traz agendas demais. Pode voltar para o iCloud |
| CalDAV do iCloud com senha específica de app | Rejeitada: guardaria uma credencial da conta Apple |
| Microsoft Graph já na primeira versão | Adiada: o link atende e evita um segundo cadastro |
| Nos dois sentidos | Adiada: pede escopo de escrita, resolve conflitos e pode estragar a agenda de trabalho de alguém |
| Acrescentar o escopo ao login | Rejeitada: todos veriam o pedido de agenda ao entrar |

## Consequências

- (+) Cobre os provedores comuns com uma API e um formato.
- (+) Risco menor: nada é alterado fora do app.
- (−) A verificação do Google é pré-requisito de `prod`; em `dev`, usuários de teste bastam.
- (−) Agenda por link pode atrasar horas, porque a origem também demora a publicar.
- (−) O link é um segredo da família: quem o tem lê a agenda.

## Relação com outros ADRs

ADR-0086 (serviço), ADR-0015 (login), ADR-0041 (cifra com KMS), ADR-0084 (MCP de membros), ADR-0087 (repetição).

## Perguntas em aberto

TAR-P-10, TAR-P-11 e TAR-P-12.

## Fontes

- [Escopos da Google Calendar API](https://developers.google.com/calendar/api/auth)
- [Sincronização incremental](https://developers.google.com/calendar/api/guides/sync)
- [Verificação de escopos sensíveis](https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification)
- [Acesso de apps de terceiros à conta Apple](https://support.apple.com/121539)
- [Publicar calendário no Outlook.com](https://support.microsoft.com/en-US/Outlook/share-your-calendar-in-outlook-com)
