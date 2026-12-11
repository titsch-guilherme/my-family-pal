---
id: FLUXO-LND-03
status: aprovado
modulo: landing-page
telas: [landing-page/LandingInicio, landing-page/EmailListaDeEspera, landing-page/LandingListaDeEspera, landing-page/LandingPrivacidade]
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera, 01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera/fluxos, 03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md, 03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-lista-de-espera.md, 05-design/telas/landing-page.md]
afeta: [landing-page, servico-lista-de-espera]
atualizado: 2026-12-09
aprovado_em: 2026-12-09
---

# Fluxo 03. Lista de espera

A landing é o **primeiro artefato lançado**: entra no ar **antes do app**, no modo lista de espera, que é o estado de lançamento de todas as páginas (decisão do responsável na rodada r01 da landing, 2026-12-08). A inscrição confirmada **não tem data de vencimento**. O **aviso de lançamento** (FL-LND-ESPERA-03) será **definido por requisito futuro**; o trecho dele abaixo fica como referência, sinalizado.

| | |
|---|---|
| Módulo | Landing-page (`my-family-pal.com`) |
| Telas | [LandingInicio](../../../../telas/2-em-revisao/landing-page/LandingInicio/README.md) (`lista-de-espera`, padrão), [LandingRecursos](../../../../telas/2-em-revisao/landing-page/LandingRecursos/README.md) (`lista-de-espera`, chamada final), [EmailListaDeEspera](../../../../telas/3-aprovado/landing-page/EmailListaDeEspera/README.md) (`confirmacao`; `aviso-lancamento` a definir), [LandingListaDeEspera](../../../../telas/2-em-revisao/landing-page/LandingListaDeEspera/README.md) (`confirmado`, `link-expirado`, `erro`, `saiu-da-lista`, `lancado`), [LandingPrivacidade](../../../../telas/2-em-revisao/landing-page/LandingPrivacidade/README.md) (`#waitlist`) |
| Fora da landing | Caixa de e-mail da pessoa; fichas das lojas; [Login](../../../../telas/3-aprovado/identidade-e-familia/Login/README.md) do web-app |
| Contratos (propostos) | `CMD-JoinWaitlist`, `CMD-ConfirmWaitlistEmail`, `CMD-LeaveWaitlist`, `CMD-StartWaitlistLaunchNotice` e eventos `EVT-Waitlist*` ([catálogo](../../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-lista-de-espera.md), [ADR-0037](../../../../../03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md)) |
| Requisitos | FL-LND-ESPERA-01 a -03; RF-LND-ESPERA-001 a -006 |

```
Landing no ar antes do app, no modo lista de espera (sem selos nem "Usar no navegador"; "Entrar" fica)
   └─▶ [LandingInicio `lista-de-espera`] hero ou chamada final `#waitlist`         (FL-LND-ESPERA-01)
       [LandingRecursos `lista-de-espera`] chamada final `#waitlist`
       (no celular, ActionDock "Quero ser avisado" ──▶ `#waitlist`)
          e-mail + "Usaremos seu e-mail só para avisar do lançamento..." + link para a política
          ──"Quero ser avisado"──▶ CMD-JoinWaitlist
              ├─ formato inválido ──▶ "Digite um e-mail válido" no campo; nada é enviado
              ├─ serviço fora ou limite ──▶ "Não foi possível fazer a inscrição agora..."; e-mail fica no campo
              └─ aceito (novo, pendente ou já inscrito: mesma resposta) ──▶ "Confira seu e-mail"
                     │
                     ▼ EVT-WaitlistSignupRequested
             [EmailListaDeEspera `confirmacao`] no idioma da página ── "Confirmar meu e-mail" | "Sair da lista"
                     │ /waitlist/confirm#t=...
                     ├─ no prazo (7 dias) ──▶ [LandingListaDeEspera `confirmado`] "Pronto! Vamos avisar você..."
                     │                          inscrição confirmada sem data de vencimento
                     ├─ vencido ou desconhecido ──▶ [LandingListaDeEspera `link-expirado`] ── inscrever de novo
                     │                                 └─ falha ──▶ [LandingListaDeEspera `erro`]
                     └─ nunca aberto ──▶ inscrição descartada em 7 dias; nenhum aviso

Qualquer e-mail da lista ──"Sair da lista"──▶ /waitlist/leave#t=... ──▶ [LandingListaDeEspera `saiu-da-lista`]   (FL-LND-ESPERA-02)
   (de novo ou token desconhecido: mesma mensagem)
Cliente de e-mail ──"Cancelar inscrição" (List-Unsubscribe, um clique)──▶ CMD-LeaveWaitlist, sem página

A DEFINIR POR REQUISITO FUTURO (referência)                                     (FL-LND-ESPERA-03)
Lançamento do app ──▶ aviso à lista (CMD-StartWaitlistLaunchNotice)
   └─▶ [EmailListaDeEspera `aviso-lancamento`], um por inscrição confirmada, no idioma dela
          ├─ selo da loja ──▶ ficha da loja
          ├─ "Usar no navegador" ──▶ /app/ ──▶ [Login]
          └─ "Sair da lista" ──▶ [LandingListaDeEspera `saiu-da-lista`]
   Landing passa a `lojas`; o que acontece com a lista depois do aviso também será definido
   Link antigo aberto depois disso ──▶ [LandingListaDeEspera `lancado`]
```

| # | Passo | Tela e estado | Componentes | Requisito |
|---|---|---|---|---|
| 1 | Modo lista de espera (estado de lançamento da landing): inscrição no lugar dos selos e de "Usar no navegador", no hero e na chamada final; "Entrar" continua; no celular, ActionDock "Quero ser avisado" leva à chamada final | LandingInicio `lista-de-espera`; LandingRecursos `lista-de-espera` | Badge, Field, Button `--primary`, ActionDock (`compact`) | RF-LND-ESPERA-001 |
| 2 | Inscrever só o e-mail; resposta "Confira seu e-mail" igual para novo e já inscrito; erros no campo ou em Banner; funciona sem consentimento de cookies | LandingInicio `lista-de-espera` | Field (`--error`), Banner `--success` | RF-LND-ESPERA-002 |
| 3 | Texto de uso do e-mail, público adulto e link para a seção da política, junto ao campo | LandingInicio `lista-de-espera`; LandingPrivacidade `#waitlist` | Field (ajuda) | RF-LND-ESPERA-003 |
| 4 | E-mail de confirmação no idioma da página, com o botão, o endereço por extenso, o prazo de 7 dias e "Sair da lista" | EmailListaDeEspera `confirmacao` (`en-US`) | Button `--primary`, logotipo | RF-LND-ESPERA-004 |
| 5 | Confirmar pelo link no prazo: "Pronto! Vamos avisar você quando o app for lançado."; registra data, idioma e versão do texto; a inscrição não vence | LandingListaDeEspera `confirmado` (`en-US`) | Badge `--success`, ActionDock com Button `--primary`/`--outline` | RF-LND-ESPERA-003, -004 |
| 6 | Link vencido: "Este link venceu." e inscrever de novo na própria página; falha mantém o e-mail no campo | LandingListaDeEspera `link-expirado`, `erro` | Badge `--warning`, Field, ActionDock (envio), Banner `--danger`/`--success` | RF-LND-ESPERA-002, -004 |
| 7 | Sair da lista em um toque, sem login nem confirmação; repetir mostra a mesma mensagem; saída em um clique pelo cliente de e-mail | LandingListaDeEspera `saiu-da-lista`; EmailListaDeEspera (cabeçalhos `List-Unsubscribe`) | ActionDock com Button `--primary`/`--outline` | RF-LND-ESPERA-005 |
| 8 | **A definir por requisito futuro.** Referência: aviso de lançamento por inscrição confirmada, no idioma dela, com lojas, "Usar no navegador" e "Sair da lista" | EmailListaDeEspera `aviso-lancamento` | Badge `--success`, StoreBadge, Button `--primary` | RF-LND-ESPERA-006 |
| 9 | **A definir por requisito futuro.** Referência: depois do lançamento do app, a inscrição some da landing e links antigos levam à página "já foi lançado" | LandingInicio `lojas`; LandingListaDeEspera `lancado` | StoreBadge, Button `--primary` | RF-LND-ESPERA-001, -006 |

## Desvios e erros

- **E-mail já inscrito e pendente:** mesma resposta do passo 2; um novo link sai se estiver dentro do limite (um a cada 10 minutos, 3 por dia); acima disso, mesma resposta e nenhum envio.
- **Limite de tentativas por origem (`429`):** mesma mensagem de serviço indisponível (E3 do FL-LND-ESPERA-01).
- **Cliente de e-mail abre o link sozinho (pré-visualização):** o token está no fragmento e só é enviado pela página depois de carregar; nada é confirmado nem excluído sem a pessoa abrir.
- **E-mail devolvido ou marcado como spam:** a inscrição é excluída pelo serviço (`reason` `bounced`/`complained`), sem tela.
- **Visitante recusou os cookies:** todo o fluxo funciona igual; nenhum evento de medição sai sem consentimento, e com consentimento só um evento de conversão sem o e-mail.

## Telas grandes

| Tela | `compact` (< 600) | `medium` (600–839) | `expanded`+ (≥ 840) |
|---|---|---|---|
| LandingInicio, LandingRecursos (inscrição) | Campo e botão em largura total; ActionDock "Quero ser avisado" fixo depois do hero | Campo e botão na mesma linha; sem ActionDock | Igual ao `medium` |
| LandingListaDeEspera | Uma coluna; ilustração abaixo do texto; campo em largura total; ação no ActionDock em largura total | Uma coluna, margens de 24; ActionDock alinhado ao fim | Texto e ilustração em duas colunas (7/5); ActionDock alinhado ao fim |
| EmailListaDeEspera | Coluna fluida com margens de 12; selos empilhados | Coluna de 600 px centralizada | Igual (o e-mail não passa de 600 px) |

## Critério para aprovar

- A PQ-232 respondeu idade mínima e remetente; o requisito futuro do aviso de lançamento substitui o trecho de referência (passos 8 e 9).
- Todas as telas acima estão em `telas/3-aprovado/` (o script `design_status.py` confere).
- A sequência, os desvios e os estados batem com `FL-LND-ESPERA-01` a `-03` e com os requisitos citados.
