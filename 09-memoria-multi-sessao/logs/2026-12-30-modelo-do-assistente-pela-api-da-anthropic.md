---
status: ativo
resumo: "Modelo do assistente pela API da Anthropic (ADR-0095, DEC-2530): ligado em dev pela configuração; falta provar com o modelo de verdade"
---
# 2026-12-30: Modelo do assistente pela API da Anthropic

- A AWS não libera nenhum modelo do Bedrock para a `mfp-dev` (`Error 002`). O filtro (`ApplyGuardrail`) funciona na mesma conta.
- **PR 1027 (na main):** adaptador da Messages API, filtro chamado à parte, acesso pela identidade da função (sem chave) e a infraestrutura dos dois provedores.
- **PR que liga em `dev`:** os ids da conta da Anthropic em `envs/dev.ts` e os dois achados leves da revisão do 1027. A recusa da AWS ao pedir a identidade não é mais repetida, e o texto que o filtro segurou conta no teto da família.
- **Conferido em 2026-12-30:** a regra da Anthropic recusa a identidade do administrador da conta, com o motivo `match_subject_prefix`.
- **Falta, depois do deploy em `dev`:** provar a troca com a role do chat, a resposta em streaming, o filtro e o tempo do primeiro texto, e rodar a avaliação do assistente. A conta tem US$ 5 de crédito e limite de US$ 10 por mês.
- O chamado 179807689300459, na AWS, segue sem resposta desde 2026-12-28.
