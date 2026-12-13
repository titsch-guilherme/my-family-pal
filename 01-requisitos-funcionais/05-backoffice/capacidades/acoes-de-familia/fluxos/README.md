---
id: FL-BKO-ACAO
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acoes-de-familia]
afeta: [web-admin-app]
atualizado: 2026-12-13
---

# fluxos — acoes-de-familia

### FL-BKO-ACAO-01 — Ação de um clique

- Ator principal: operador de suporte.
- Requisitos: RF-BKO-ACAO-001 a -009.

**Caminho feliz**
1. Na ficha (usuário ou família), clica no botão da ação.
2. A confirmação abre junto do botão: efeito, motivo já escolhido e "Confirmar".
3. Clica em "Confirmar".
4. Vê o resultado ("Usuária bloqueada"), com "Desfazer" por 10 segundos se a ação é reversível; a ficha e a linha do tempo se atualizam.

**Alternativos**
- A1 — Ação irreversível: depois do passo 3, digita o nome ou o e-mail do alvo e usa a passkey.
- A2 — Regra do domínio impede (último administrador, convite já aceito): mensagem com o que fazer; nada é alterado.
- A3 — Falha de rede ou do serviço: "Nada foi alterado"; tentar de novo usa a mesma chave de idempotência.
