---
status: ativo
data: 2027-01-01
resumo: "07-devops passa a dizer que a avaliação do assistente com o modelo real é feita à mão"
pedido: 98-prompt/2027-01-01-avaliacao-do-assistente-no-deploy.md
---

# 2027-01-01: a avaliação do assistente não roda no deploy

- `07-devops/README.md` e `07-devops/ci-cd/README.md` diziam que ela roda no `deploy-dev` e toda semana. Os workflows não têm esse passo: o `deploy-dev` roda `smoke` e `e2e-mcp`, e só o `ci-infra` é agendado.
- Os dois textos agora dizem o que roda, e que a conferência com o modelo real é feita à mão até existir a suíte C do ADR-0085.
- O ADR-0036 ainda descreve a avaliação automática. É decisão aprovada e não foi mexido aqui.
