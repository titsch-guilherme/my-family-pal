---
id: FLUXO-LND-03
status: aprovado
modulo: landing-page
telas: [landing-page/LandingInicio, landing-page/EmailListaDeEspera, landing-page/LandingListaDeEspera, landing-page/LandingPrivacidade]
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera, 01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera/fluxos, 03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md, 03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-lista-de-espera.md, 05-design/telas/landing-page.md]
afeta: [landing-page, servico-lista-de-espera]
atualizado: 2026-12-08
aprovado_em: 2026-12-08
---

# Fluxo 03. Lista de espera

**Hipótese:** todo o fluxo depende da PQ-009 (há lista de espera?) e da PQ-232 (como ela funciona); é [sugestão LND-P-01].

| | |
|---|---|
| Módulo | Landing-page (`my-family-pal.com`) |
| Telas | [LandingInicio](../../../../telas/3-aprovado/landing-page/LandingInicio/README.md) (`pre-lancamento`), [EmailListaDeEspera](../../../../telas/3-aprovado/landing-page/EmailListaDeEspera/README.md) (`confirmacao`, `aviso-lancamento`), [LandingListaDeEspera](../../../../telas/3-aprovado/landing-page/LandingListaDeEspera/README.md) (`confirmado`, `link-expirado`, `erro`, `saiu-da-lista`, `lancado`), [LandingPrivacidade](../../../../telas/3-aprovado/landing-page/LandingPrivacidade/README.md) (`#lista-de-espera`) |
| Fora da landing | Caixa de e-mail da pessoa; fichas das lojas; [Login](../../../../telas/2-em-revisao/identidade-e-familia/Login/README.md) do web-app |
| Contratos (propostos) | `CMD-JoinWaitlist`, `CMD-ConfirmWaitlistEmail`, `CMD-LeaveWaitlist`, `CMD-StartWaitlistLaunchNotice` e eventos `EVT-Waitlist*` ([catálogo](../../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-lista-de-espera.md), [ADR-0037](../../../../../03-arquitetura/01-sistema/02-decisoes-adr/0037-lista-de-espera-da-landing.md)) |
| Requisitos | FL-LND-ESPERA-01 a -03; RF-LND-ESPERA-001 a -006 |

```
Landing no modo lista de espera (selos e "Usar no navegador" somem em todas as páginas; "Entrar" fica)
   └─▶ [LandingInicio `pre-lancamento`] hero ou chamada final                     (FL-LND-ESPERA-01)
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
                     ├─ vencido ou desconhecido ──▶ [LandingListaDeEspera `link-expirado`] ── inscrever de novo
                     │                                 └─ falha ──▶ [LandingListaDeEspera `erro`]
                     └─ nunca aberto ──▶ inscrição descartada em 7 dias; nenhum aviso

Qualquer e-mail da lista ──"Sair da lista"──▶ /waitlist/leave#t=... ──▶ [LandingListaDeEspera `saiu-da-lista`]   (FL-LND-ESPERA-02)
   (de novo ou token desconhecido: mesma mensagem)
Cliente de e-mail ──"Cancelar inscrição" (List-Unsubscribe, um clique)──▶ CMD-LeaveWaitlist, sem página

Equipe muda a landing para o modo lançamento ──▶ dispara o aviso (CMD-StartWaitlistLaunchNotice)  (FL-LND-ESPERA-03)
   └─▶ [EmailListaDeEspera `aviso-lancamento`], um por inscrição confirmada, no idioma dela
          ├─ selo da loja ──▶ ficha da loja
          ├─ "Usar no navegador" ──▶ /app/ ──▶ [Login]
          └─ "Sair da lista" ──▶ [LandingListaDeEspera `saiu-da-lista`]
   Lista apagada no prazo de retenção (sugestão: 30 dias); o modo lista de espera não volta
   Link antigo aberto depois disso ──▶ [LandingListaDeEspera `lancado`]
```

| # | Passo | Tela e estado | Componentes | Requisito |
|---|---|---|---|---|
| 1 | Modo lista de espera: inscrição no lugar dos selos e de "Usar no navegador", no hero e na chamada final; "Entrar" continua | LandingInicio `pre-lancamento` | Badge, Field, Button `--primary` | RF-LND-ESPERA-001 |
| 2 | Inscrever só o e-mail; resposta "Confira seu e-mail" igual para novo e já inscrito; erros no campo ou em Banner; funciona sem consentimento de cookies | LandingInicio `pre-lancamento` | Field (`--error`), Banner `--success` | RF-LND-ESPERA-002 |
| 3 | Texto de uso do e-mail, público adulto e link para a seção da política, junto ao campo | LandingInicio `pre-lancamento`; LandingPrivacidade `#lista-de-espera` | Field (ajuda) | RF-LND-ESPERA-003 |
| 4 | E-mail de confirmação no idioma da página, com o botão, o endereço por extenso, o prazo de 7 dias e "Sair da lista" | EmailListaDeEspera `confirmacao` (`en-US`) | Button `--primary`, logotipo | RF-LND-ESPERA-004 |
| 5 | Confirmar pelo link no prazo: "Pronto! Vamos avisar você quando o app for lançado."; registra data, idioma e versão do texto | LandingListaDeEspera `confirmado` (`en-US`) | Badge `--success`, Button `--primary`/`--outline` | RF-LND-ESPERA-003, -004 |
| 6 | Link vencido: "Este link venceu." e inscrever de novo na própria página; falha mantém o e-mail no campo | LandingListaDeEspera `link-expirado`, `erro` | Badge `--warning`, Field, Banner `--danger`/`--success` | RF-LND-ESPERA-002, -004 |
| 7 | Sair da lista em um toque, sem login nem confirmação; repetir mostra a mesma mensagem; saída em um clique pelo cliente de e-mail | LandingListaDeEspera `saiu-da-lista`; EmailListaDeEspera (cabeçalhos `List-Unsubscribe`) | Button `--primary`/`--outline` | RF-LND-ESPERA-005 |
| 8 | Aviso de lançamento: um único e-mail por inscrição confirmada, no idioma dela, com lojas, "Usar no navegador" e "Sair da lista"; lista apagada no prazo | EmailListaDeEspera `aviso-lancamento` | Badge `--success`, StoreBadge, Button `--primary` | RF-LND-ESPERA-006 |
| 9 | Depois do lançamento: a inscrição some da landing (modo lançamento) e links antigos levam à página "já foi lançado" | LandingInicio `padrao`; LandingListaDeEspera `lancado` | StoreBadge, Button `--primary` | RF-LND-ESPERA-001, -006 |

## Desvios e erros

- **E-mail já inscrito e pendente:** mesma resposta do passo 2; um novo link sai se estiver dentro do limite (um a cada 10 minutos, 3 por dia); acima disso, mesma resposta e nenhum envio.
- **Limite de tentativas por origem (`429`):** mesma mensagem de serviço indisponível (E3 do FL-LND-ESPERA-01).
- **Cliente de e-mail abre o link sozinho (pré-visualização):** o token está no fragmento e só é enviado pela página depois de carregar; nada é confirmado nem excluído sem a pessoa abrir.
- **E-mail devolvido ou marcado como spam:** a inscrição é excluída pelo serviço (`reason` `bounced`/`complained`), sem tela.
- **Visitante recusou os cookies:** todo o fluxo funciona igual; nenhum evento de medição sai sem consentimento, e com consentimento só um evento de conversão sem o e-mail.

## Telas grandes

| Tela | `compact` (< 600) | `medium` (600–839) | `expanded`+ (≥ 840) |
|---|---|---|---|
| LandingListaDeEspera | Uma coluna; ilustração abaixo do texto; botões e campo em largura total | Uma coluna, margens de 24 | Texto e ilustração em duas colunas (7/5) |
| EmailListaDeEspera | Coluna fluida com margens de 12; selos empilhados | Coluna de 600 px centralizada | Igual (o e-mail não passa de 600 px) |

## Critério para aprovar

- A PQ-009 decidiu que há lista de espera (senão o fluxo vai para o arquivo junto com a capacidade) e a PQ-232 respondeu prazos, idade mínima e remetente.
- Todas as telas acima estão em `telas/3-aprovado/` (o script `design_status.py` confere).
- A sequência, os desvios e os estados batem com `FL-LND-ESPERA-01` a `-03` e com os requisitos citados.
