---
status: ativo
data: 2027-01-01
resumo: "07-devops passa a dizer que a avaliação do assistente com o modelo real é feita à mão"
pedido: 98-prompt/2027-01-01-avaliacao-do-assistente-no-deploy.md
---

# 2027-01-01: a avaliação do assistente não roda no deploy

- `07-devops/README.md` e `07-devops/ci-cd/README.md` diziam que ela roda no `deploy-dev` e toda semana. Os workflows não têm esse passo: o `deploy-dev` roda `smoke` e `e2e-mcp`, e só o `ci-infra` é agendado.
- Os dois textos agora dizem o que roda, e que a conferência com o modelo real é feita à mão até existir a suíte C do ADR-0085.
- O ADR-0036, ainda `proposto`, descreve a avaliação automática e não foi mexido aqui. O `ci-cd` diz que nesse ponto vale o ADR-0053, aprovado depois.
- A revisão do PR corrigiu o mesmo texto em `.github/workflows/README.md`.
