---
id: RN-LND-ESPERA
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera]
afeta: [landing-page]
atualizado: 2026-12-08
---

# regras-de-negocio — lista-de-espera

Hipótese: todas as regras são [sugestão LND-P-01] e dependem da PQ-009 (se há lista) e da PQ-232 (como ela funciona).

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-LND-ESPERA-001 | A landing está sempre em um de dois modos: **lançamento** (selos das lojas e "Usar no navegador") ou **lista de espera** (inscrição por e-mail no lugar deles). Os modos são exclusivos e valem para todas as páginas e chamadas ao mesmo tempo. | [sugestão LND-P-01] | RF-LND-ESPERA-001, RF-LND-INICIO-003, RF-LND-INICIO-010, RF-LND-RECURSOS-006 |
| RN-LND-ESPERA-002 | A troca de modo é feita pela equipe do produto por configuração do ambiente, sem mudar textos das demais seções. Em `dev` os dois modos podem ser vistos para teste. | [sugestão LND-P-01] | RF-LND-ESPERA-001 |
| RN-LND-ESPERA-003 | Só o e-mail é obrigatório; o idioma da página é guardado junto. Nenhum outro dado é pedido (nome, idade, família, filhos). | [sugestão LND-P-01]; `RNF-PRIV-004` | RF-LND-ESPERA-002, RF-LND-ESPERA-003 |
| RN-LND-ESPERA-004 | A inscrição é voltada a adultos; a idade mínima e o texto seguem a Política de privacidade (`RNF-PRIV-016`, PQ-050 adiada). | [sugestão LND-P-01] | RF-LND-ESPERA-003 |
| RN-LND-ESPERA-005 | A inscrição só vale depois da confirmação por link enviado ao e-mail (duplo opt-in). O link vence em 7 dias; inscrição não confirmada é descartada ao vencer. | [sugestão LND-P-01] | RF-LND-ESPERA-002, RF-LND-ESPERA-004 |
| RN-LND-ESPERA-006 | O e-mail é usado só para o aviso de lançamento. Qualquer outro uso (novidades, pesquisa) exige consentimento separado, que não faz parte desta capacidade. | [sugestão LND-P-01]; `RNF-PRIV-004` | RF-LND-ESPERA-003, RF-LND-ESPERA-006 |
| RN-LND-ESPERA-007 | Todo e-mail enviado tem o link "Sair da lista", que exclui o e-mail em um toque, sem login. | [sugestão LND-P-01]; `RNF-PRIV-006` | RF-LND-ESPERA-005 |
| RN-LND-ESPERA-008 | Depois do aviso de lançamento, a lista é apagada no prazo definido na PQ-232 (sugestão: 30 dias), e o modo lista de espera não volta. | [sugestão LND-P-01]; `RNF-PRIV-007` | RF-LND-ESPERA-006 |
| RN-LND-ESPERA-009 | A resposta da inscrição é a mesma para e-mail novo e já inscrito. Há limite de tentativas por origem contra abuso, sem script de terceiros antes do consentimento (`RN-LND-COOKIES-002`). A inscrição gera, se houver consentimento, só um evento de conversão sem o e-mail. | [sugestão LND-P-01]; `RNF-LANDING-PRIV-001` | RF-LND-ESPERA-002 |

## Estados (inscrição)

| Estado | Significado | Vai para | Quando |
|---|---|---|---|
| Pendente | E-mail recebido, aguardando confirmação | Confirmada, Descartada | Link aberto no prazo; prazo vence |
| Confirmada | Vai receber o aviso | Avisada, Excluída | Aviso enviado; "Sair da lista" |
| Avisada | Recebeu o aviso | Excluída | Prazo de retenção; "Sair da lista" |
| Descartada / Excluída | E-mail apagado | (fim) | |

```mermaid
stateDiagram-v2
  [*] --> Pendente: inscrever
  Pendente --> Confirmada: abrir link no prazo
  Pendente --> Descartada: prazo vence
  Confirmada --> Avisada: aviso de lançamento
  Confirmada --> Excluida: sair da lista
  Avisada --> Excluida: retenção ou sair da lista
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
