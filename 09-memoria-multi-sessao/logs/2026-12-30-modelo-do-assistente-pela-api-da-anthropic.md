---
status: ativo
resumo: "Modelo do assistente pela API da Anthropic (ADR-0095, DEC-2530): adaptador, filtro à parte e infraestrutura prontos, ainda não ligados em dev"
---
# 2026-12-30: Modelo do assistente pela API da Anthropic

- A AWS não libera nenhum modelo do Bedrock para a `mfp-dev` (`Error 002`). O filtro (`ApplyGuardrail`) funciona na mesma conta.
- **Feito:** adaptador da Messages API, filtro chamado à parte, acesso pela identidade da função (sem chave) e a infraestrutura dos dois provedores. `dev` segue configurado no Bedrock: este PR não muda a resposta do assistente.
- **Falta:** o responsável criar a conta da Anthropic e fazer os passos de `07-devops/operacao` §3.3; depois, um PR troca `assistant.model` em `envs/dev.ts`, e o assistente é avaliado com o modelo de verdade.
- O chamado 179807689300459, na AWS, segue sem resposta desde 2026-12-28.
