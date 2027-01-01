# Dois ajustes do web de Tarefas e calendário (2027-01-01)

Pendência da revisão do PR 1166 (`pr-1166.md`), passada à thread "Finalizar os RFs de Tarefas":

> O `browser-device-store.ts` do calendário também guarda visão e filtro na memória ao sair da família (só identificadores); basta apagar com `onFamilyForgotten`.

E um achado da própria thread, ao escrever as jornadas E2E do módulo 08: o modelo recém-salvo abria a tarefa nova com os valores antigos.
