---
id: FL-LND-ESPERA
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/lista-de-espera]
afeta: [landing-page]
atualizado: 2026-12-08
---

# fluxos — lista-de-espera

Decidido em 2026-12-08 (LND-P-01): a landing é lançada no modo lista de espera; o aviso de lançamento é requisito futuro (PQ-238).

### FL-LND-ESPERA-01 — Inscrever e confirmar

- Ator principal: visitante.
- Requisitos: RF-LND-ESPERA-001 a RF-LND-ESPERA-004.
- Pré-condições: landing no modo lista de espera.
- Gatilho: toca em "Quero ser avisado" no hero ou na chamada final.

**Caminho feliz**
1. O visitante digita o e-mail e toca em "Quero ser avisado".
2. A landing valida o formato e envia a inscrição.
3. A landing mostra que enviou o link de confirmação.
4. O visitante abre o e-mail e toca no link de confirmação.
5. A landing mostra a confirmação; a inscrição passa a "confirmada".

**Caminhos alternativos**
- A1: no passo 2, o e-mail já está inscrito: a resposta é a mesma do passo 3, e um novo link é enviado se a inscrição ainda estiver pendente.
- A2: no passo 4, o link venceu: a landing oferece inscrever de novo.

**Erros**
- E1: no passo 2, formato inválido: mensagem no campo; nada é enviado.
- E2: no passo 2, serviço indisponível: mensagem de erro; o campo mantém o e-mail.
- E3: no passo 2, limite de tentativas atingido: mesma mensagem de E2.

**Pós-condições**
- Inscrição confirmada, com data, idioma e versão do texto.

### FL-LND-ESPERA-02 — Sair da lista

- Ator principal: pessoa na lista.
- Requisitos: RF-LND-ESPERA-005.
- Gatilho: toca em "Sair da lista" num e-mail da lista.

**Caminho feliz**
1. A landing abre a página de saída.
2. O e-mail é excluído e a página confirma.

**Caminhos alternativos**
- A1: no passo 2, o e-mail já não estava na lista: a página mostra a mesma confirmação.

**Pós-condições**
- E-mail apagado.

### FL-LND-ESPERA-03 — Lançamento

- Ator principal: equipe do produto.
- Requisitos: RF-LND-ESPERA-006, RF-LND-ESPERA-001.
- Pré-condições: app publicado nas lojas; ids das fichas conhecidos (PQ-178).
- Gatilho: decisão de lançar.

**Caminho feliz**
1. A equipe muda a landing para o modo lançamento.
2. A inscrição por e-mail deixa de aparecer; os selos das lojas e "Usar no navegador" voltam.
3. As inscrições confirmadas continuam guardadas, sem data de vencimento (`RN-LND-ESPERA-008`).

**Fora deste fluxo**
- O envio do aviso de lançamento às inscrições confirmadas e o destino da lista depois dele: requisito futuro (PQ-238).

**Pós-condições**
- Landing no modo lançamento; lista preservada.
