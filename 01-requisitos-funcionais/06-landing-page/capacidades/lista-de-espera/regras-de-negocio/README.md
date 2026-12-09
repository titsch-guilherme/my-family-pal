---
id: RN-LND-ESPERA
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera]
afeta: [landing-page]
atualizado: 2026-12-08
---

# regras-de-negocio — lista-de-espera

Decidido em 2026-12-08 (LND-P-01, PQ-009 e PQ-232): a landing é lançada antes do app, no modo lista de espera; a inscrição confirmada não tem data de vencimento; o aviso de lançamento é requisito futuro (PQ-238).

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-LND-ESPERA-001 | A landing está sempre em um de dois modos: **lançamento** (selos das lojas e "Usar no navegador") ou **lista de espera** (inscrição por e-mail no lugar deles). Os modos são exclusivos e valem para todas as páginas e chamadas ao mesmo tempo. | (decidido em 2026-12-08, LND-P-01) | RF-LND-ESPERA-001, RF-LND-INICIO-003, RF-LND-INICIO-010, RF-LND-RECURSOS-006 |
| RN-LND-ESPERA-002 | A troca de modo é feita pela equipe do produto por configuração do ambiente, sem mudar textos das demais seções. Em `dev` os dois modos podem ser vistos para teste. | (decidido em 2026-12-08, LND-P-01) | RF-LND-ESPERA-001 |
| RN-LND-ESPERA-003 | Só o e-mail é obrigatório; o idioma da página é guardado junto. Nenhum outro dado é pedido (nome, idade, família, filhos). | (decidido em 2026-12-08, LND-P-01); `RNF-PRIV-004` | RF-LND-ESPERA-002, RF-LND-ESPERA-003 |
| RN-LND-ESPERA-004 | A inscrição é voltada a adultos; a idade mínima e o texto seguem a Política de privacidade (`RNF-PRIV-016`, PQ-050 adiada). | (decidido em 2026-12-08, LND-P-01) | RF-LND-ESPERA-003 |
| RN-LND-ESPERA-005 | A inscrição só vale depois da confirmação por link enviado ao e-mail (duplo opt-in). O link vence em 7 dias; inscrição não confirmada é descartada ao vencer. | (decidido em 2026-12-08, LND-P-01) | RF-LND-ESPERA-002, RF-LND-ESPERA-004 |
| RN-LND-ESPERA-006 | O e-mail é usado só para avisar do lançamento (como e quando, PQ-238). Qualquer outro uso (novidades, pesquisa) exige consentimento separado, que não faz parte desta capacidade. | (decidido em 2026-12-08, LND-P-01); `RNF-PRIV-004` | RF-LND-ESPERA-003, RF-LND-ESPERA-006 |
| RN-LND-ESPERA-007 | Todo e-mail enviado tem o link "Sair da lista", que exclui o e-mail em um toque, sem login. | (decidido em 2026-12-08, LND-P-01); `RNF-PRIV-006` | RF-LND-ESPERA-005 |
| RN-LND-ESPERA-008 | A inscrição confirmada **não tem data de vencimento**: fica guardada até a pessoa sair da lista (`RN-LND-ESPERA-007`) ou até o endereço ser recusado pelo provedor de e-mail. Trocar a landing para o modo lançamento não apaga a lista. O aviso de lançamento e o destino da lista depois dele são definidos por requisito futuro (PQ-238). | (decidido em 2026-12-08, LND-P-01); `RNF-PRIV-007` | RF-LND-ESPERA-006 |
| RN-LND-ESPERA-009 | A resposta da inscrição é a mesma para e-mail novo e já inscrito. Há limite de tentativas por origem contra abuso, sem script de terceiros antes do consentimento (`RN-LND-COOKIES-002`). A inscrição gera, se houver consentimento, só um evento de conversão sem o e-mail. | (decidido em 2026-12-08, LND-P-01); `RNF-LANDING-PRIV-001` | RF-LND-ESPERA-002 |

## Estados (inscrição)

| Estado | Significado | Vai para | Quando |
|---|---|---|---|
| Pendente | E-mail recebido, aguardando confirmação | Confirmada, Descartada | Link aberto no prazo; prazo vence |
| Confirmada | Fica na lista, sem data de vencimento | Excluída | "Sair da lista"; endereço recusado (bounce ou reclamação) |
| Descartada / Excluída | E-mail apagado | (fim) | |

```mermaid
stateDiagram-v2
  [*] --> Pendente: inscrever
  Pendente --> Confirmada: abrir link no prazo
  Pendente --> Descartada: prazo vence
  Confirmada --> Excluida: sair da lista ou endereço recusado
  Descartada --> [*]
  Excluida --> [*]
```

## Mensagens ao usuário

| Situação | Mensagem (sugerida, pt-BR) |
|---|---|
| Chamada | "Seja avisado quando o app for lançado" / botão "Quero ser avisado" |
| Inscrição enviada | "Enviamos um link de confirmação para {e-mail}." |
| Confirmada | "Pronto! Vamos avisar você quando o app for lançado." |
| Link vencido | "Este link venceu. Inscreva-se de novo para receber o aviso." |
| Saída | "Você saiu da lista e seu e-mail foi apagado." |
| Erro | "Não foi possível fazer a inscrição agora. Tente de novo em alguns minutos." |
