---
id: PROMPT-2026-12-13-004
status: registro
atualizado: 2026-12-13
---

# Prompt bruto: corrigir os bugs do teste manual do módulo 01

O responsável escreveu, no chat do projeto, antes de ficar fora:

> vou ficar AFK siga o maximo que puder sem depender de mim. se uma decisão parecer ser a correta, siga com ela e apenas documente

O coordenador abriu a thread com este pedido (resumo do coordenador, não do responsável):

> Corrigir os bugs que o teste manual do módulo 01 no web-app de dev (https://dev.my-family-pal.com) encontrou, na thread "Validar fluxos E2E do módulo 01 em dev". Bugs: B1 item Family do menu volta sempre ao Início (useDestinationMemory em AppLayout.tsx guarda /account/start); B2 link de convite dev.my-family-pal.com/invite/… abre a landing, que em dev usa dados falsos (infra/bin/env.ts:94), então todo convite aparece indisponível; /app/invite/ funciona; atalhos do perfil do dependente recarregam a página (derrubam a sessão), abrem a tela errada e não filtram; nome próprio editado não atualiza na tela; textos pt-BR na interface em inglês. Verifique se Android/iOS têm os mesmos defeitos. Abra um PR com testes.

Relatório do teste (fora do git, tem dados pessoais): `.claude/worktrees/heuristic-kilby-b1d626/99-temp/testes-manuais/2026-12-13-modulo-01-web-dev.html`.

## Segundo pedido (mesma thread)

Corrigir, no PR 62 ou num PR seguinte, verificando Android e iOS: B8, o primeiro clique em "Aceitar e criar conta" salva a conta, mas a tela fica nos termos; B9, depois de promover ou rebaixar, a tela da pessoa mantém o papel antigo; B10, o dependente com conta vinculada não tem Sair nem Excluir conta. Orientação da coordenação: não mexer nas permissões de dependente do serviço identidade-familia, que outra thread vai rever.
