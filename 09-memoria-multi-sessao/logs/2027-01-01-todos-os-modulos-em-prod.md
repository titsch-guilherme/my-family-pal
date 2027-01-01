---
status: ativo
data: 2027-01-01
resumo: "Tarefas e Calendário saem da lista de módulos escondidos do web-app de prod, e o assistente oferece os dois destinos (DEC-2790, DIV-1266); a publicação espera o reenvio dos membros"
pedido: 98-prompt/2027-01-01-todos-os-modulos-em-prod.md
---

# 2027-01-01: todos os módulos visíveis em prod

- `envs/prod.ts`: `hiddenModules` fica vazio. O assistente e o MCP oferecem Tarefas e Calendário na ordem da navegação e nos atalhos.
- **Antes de publicar em prod:** o reenvio dos membros (`07-devops/operacao` §3.5), com o sim do responsável, e o roteiro com modelo real em dev, porque o catálogo de ferramentas mudou.
- O Android mostra a aba Assistente em prod num PR próprio. Tarefas e Calendário não têm telas no Android nem no iPhone, e o iPhone não tem a do Assistente.
- `07-devops`: a avaliação do assistente com o modelo real é feita à mão, não pelo `deploy-dev`; os dois READMEs diziam o contrário.
